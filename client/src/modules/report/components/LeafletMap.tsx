import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { WebView, type WebViewMessageEvent } from "react-native-webview";
import { radius } from "@/constants/tokens";
import { useTheme } from "@/lib/theme";

interface MarkerData {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  color?: string;
}

interface LeafletMapProps {
  markers?: MarkerData[];
  onMarkerPress?: (id: string) => void;
  onLocationSelect?: (lat: number, lng: number) => void;
  onInteractionStart?: () => void;
  onInteractionEnd?: () => void;
  center?: { lat: number; lng: number };
  zoom?: number;
  height?: number;
  scrollEnabled?: boolean;
}

const DEFAULT_CENTER = { lat: 25.5647, lng: 83.9777 };
const MIN_ZOOM = 1;
const MAX_ZOOM = 22;
const MAX_NATIVE_ZOOM = 19;

type MapLogLevel = "log" | "warn" | "error";

function logMapEvent(level: MapLogLevel, message: string, details?: unknown) {
  const text = `[ReportLeafletMap] ${message}`;

  if (level === "error") {
    console.error(text, details ?? "");
    return;
  }

  if (level === "warn") {
    console.warn(text, details ?? "");
    return;
  }

  if (__DEV__) console.log(text, details ?? "");
}

function clampZoom(zoom: number) {
  return Math.min(Math.max(zoom, MIN_ZOOM), MAX_ZOOM);
}

function createLeafletHtml(initialCenter: { lat: number; lng: number }, initialZoom: number) {
  const initialState = JSON.stringify({
    center: initialCenter,
    zoom: clampZoom(initialZoom),
    minZoom: MIN_ZOOM,
    maxZoom: MAX_ZOOM,
    maxNativeZoom: MAX_NATIVE_ZOOM,
  });

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { box-sizing: border-box; }
    html, body, #map { width: 100%; height: 100%; margin: 0; padding: 0; overflow: hidden; }
    body { background: #d9dedf; }
    #map { background: #d9dedf; }
    .leaflet-container {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: #d9dedf;
    }
    .leaflet-control-zoom {
      border: 1px solid rgba(0, 0, 0, 0.18) !important;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18) !important;
    }
    .leaflet-control-zoom a {
      width: 34px !important;
      height: 34px !important;
      line-height: 32px !important;
      font-size: 22px !important;
      color: #111 !important;
    }
    .report-marker {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: var(--marker-color, #e53935);
      border: 3px solid #fff;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
    }
    .status-pill {
      position: absolute;
      left: 12px;
      right: 12px;
      bottom: 12px;
      z-index: 900;
      display: none;
      padding: 8px 10px;
      border-radius: 8px;
      color: #fff;
      background: rgba(17, 24, 39, 0.88);
      font-size: 12px;
      font-weight: 700;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <div id="status" class="status-pill"></div>
  <script>
    var initialState = ${initialState};
    var map = null;
    var activeTileLayer = null;
    var activeTileProviderIndex = 0;
    var markerLayer = null;
    var buildingLayer = null;
    var pickerMarker = null;
    var pickerEnabled = false;
    var ready = false;
    var tileErrorCount = 0;
    var interactionEndTimer = null;
    var buildingRequestController = null;
    var buildingFetchTimer = null;
    var lastBuildingBoundsKey = '';

    var tileProviders = [
      {
        name: 'OpenStreetMap',
        url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        options: {
          subdomains: 'abc',
          minZoom: initialState.minZoom,
          maxZoom: initialState.maxZoom,
          maxNativeZoom: initialState.maxNativeZoom,
          detectRetina: true,
          attribution: '&copy; OpenStreetMap contributors'
        }
      },
      {
        name: 'CARTO Voyager Backup',
        url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
        options: {
          subdomains: 'abcd',
          minZoom: initialState.minZoom,
          maxZoom: initialState.maxZoom,
          maxNativeZoom: 20,
          detectRetina: true,
          attribution: '&copy; OpenStreetMap &copy; CARTO'
        }
      }
    ];

    function postToNative(payload) {
      if (!window.ReactNativeWebView) return;
      window.ReactNativeWebView.postMessage(JSON.stringify(payload));
    }

    function log(level, message, details) {
      postToNative({ type: 'log', level: level, message: message, details: details || null });
    }

    function showStatus(message) {
      var el = document.getElementById('status');
      el.textContent = message;
      el.style.display = 'block';
    }

    function hideStatus() {
      document.getElementById('status').style.display = 'none';
    }

    function postInteractionStart(reason) {
      if (interactionEndTimer) clearTimeout(interactionEndTimer);
      postToNative({ type: 'interactionStart', reason: reason });
    }

    function postInteractionEnd(reason) {
      if (interactionEndTimer) clearTimeout(interactionEndTimer);
      interactionEndTimer = setTimeout(function() {
        postToNative({ type: 'interactionEnd', reason: reason });
      }, 220);
    }

    window.onerror = function(message, source, line, column, error) {
      log('error', 'windowError', {
        message: String(message),
        source: source,
        line: line,
        column: column,
        error: error ? String(error.stack || error.message || error) : null
      });
    };

    window.onunhandledrejection = function(event) {
      log('error', 'unhandledRejection', { reason: event && event.reason ? String(event.reason) : null });
    };

    function markerElement(color) {
      var el = document.createElement('div');
      el.className = 'report-marker';
      el.style.setProperty('--marker-color', color || '#e53935');
      return el;
    }

    function addTileLayer(providerIndex) {
      var provider = tileProviders[providerIndex];
      activeTileProviderIndex = providerIndex;
      tileErrorCount = 0;

      if (activeTileLayer) map.removeLayer(activeTileLayer);

      log('log', 'tileProviderStart', { provider: provider.name, url: provider.url });
      activeTileLayer = L.tileLayer(provider.url, provider.options);

      activeTileLayer.on('load', function() {
        ready = true;
        hideStatus();
        postToNative({ type: 'mapLoaded', provider: provider.name });
        log('log', 'tileLayerLoaded', { provider: provider.name, zoom: map.getZoom(), center: map.getCenter() });
        scheduleBuildingFetch();
      });

      activeTileLayer.on('tileerror', function(event) {
        tileErrorCount += 1;
        var details = {
          provider: provider.name,
          count: tileErrorCount,
          url: event && event.tile ? event.tile.src : null
        };

        if (tileErrorCount <= 5) log('warn', 'tileError', details);

        if (tileErrorCount === 3 && activeTileProviderIndex < tileProviders.length - 1) {
          log('warn', 'tileProviderFallback', {
            from: provider.name,
            to: tileProviders[activeTileProviderIndex + 1].name
          });
          addTileLayer(activeTileProviderIndex + 1);
        }

        if (tileErrorCount === 5 && activeTileProviderIndex === tileProviders.length - 1) {
          showStatus('Map tiles are blocked or unreachable. Check [ReportLeafletMap] logs.');
          postToNative({ type: 'mapError', message: 'Map tiles are blocked or unreachable.' });
        }
      });

      activeTileLayer.addTo(map);
    }

    function wayToFeature(element) {
      if (!element.geometry || element.geometry.length < 3) return null;

      var coordinates = element.geometry.map(function(point) {
        return [point.lon, point.lat];
      });

      var first = coordinates[0];
      var last = coordinates[coordinates.length - 1];
      if (first[0] !== last[0] || first[1] !== last[1]) coordinates.push(first);

      return {
        type: 'Feature',
        properties: element.tags || {},
        geometry: { type: 'Polygon', coordinates: [coordinates] }
      };
    }

    function buildingPopup(properties) {
      var name = properties.name || properties['addr:housename'] || properties['addr:housenumber'] || properties.building || 'Building';
      var rows = ['<strong>' + String(name).replace(/[<>&]/g, '') + '</strong>'];
      if (properties.building && properties.building !== name) rows.push('Type: ' + String(properties.building).replace(/[<>&]/g, ''));
      if (properties['building:levels']) rows.push('Levels: ' + String(properties['building:levels']).replace(/[<>&]/g, ''));
      if (properties.height) rows.push('Height: ' + String(properties.height).replace(/[<>&]/g, ''));
      return rows.join('<br />');
    }

    function renderBuildings(features) {
      if (buildingLayer) buildingLayer.remove();

      buildingLayer = L.geoJSON({ type: 'FeatureCollection', features: features }, {
        style: function() {
          return {
            color: '#8d8179',
            weight: 1,
            opacity: 0.65,
            fillColor: '#c9beb7',
            fillOpacity: 0.55
          };
        },
        onEachFeature: function(feature, layer) {
          layer.bindPopup(buildingPopup(feature.properties || {}));
        }
      }).addTo(map);

      log(features.length > 0 ? 'log' : 'warn', 'buildingOverlayRendered', {
        count: features.length,
        zoom: map.getZoom(),
        center: map.getCenter()
      });
    }

    function scheduleBuildingFetch() {
      if (!ready || !map) return;
      if (buildingFetchTimer) clearTimeout(buildingFetchTimer);
      buildingFetchTimer = setTimeout(fetchBuildingsForView, 500);
    }

    function fetchBuildingsForView() {
      if (!map || map.getZoom() < 15.5) {
        if (buildingLayer) buildingLayer.remove();
        log('log', 'buildingOverlaySkipped', { reason: 'zoom too low', zoom: map ? map.getZoom() : null });
        return;
      }

      var bounds = map.getBounds();
      var south = bounds.getSouth();
      var west = bounds.getWest();
      var north = bounds.getNorth();
      var east = bounds.getEast();
      var span = Math.abs(north - south) * Math.abs(east - west);

      if (span > 0.015) {
        log('warn', 'buildingOverlaySkipped', { reason: 'viewport too large', span: span, zoom: map.getZoom() });
        return;
      }

      var boundsKey = [south, west, north, east].map(function(value) { return value.toFixed(3); }).join(',');
      if (boundsKey === lastBuildingBoundsKey) return;
      lastBuildingBoundsKey = boundsKey;

      if (buildingRequestController) buildingRequestController.abort();
      buildingRequestController = new AbortController();

      var query = '[out:json][timeout:8];way["building"](' + south + ',' + west + ',' + north + ',' + east + ');out geom 250;';
      var url = 'https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(query);

      log('log', 'buildingOverlayRequest', { bounds: boundsKey, zoom: map.getZoom() });

      fetch(url, { signal: buildingRequestController.signal })
        .then(function(response) {
          if (!response.ok) throw new Error('Overpass HTTP ' + response.status);
          return response.json();
        })
        .then(function(data) {
          var features = (data.elements || []).map(wayToFeature).filter(Boolean);
          renderBuildings(features);
        })
        .catch(function(error) {
          if (String(error && error.name) === 'AbortError') return;
          log('warn', 'buildingOverlayFailed', { error: String(error) });
        });
    }

    function setMarkers(data) {
      markerLayer.clearLayers();

      (data || []).forEach(function(item) {
        var marker = L.marker([item.lat, item.lng], {
          icon: L.divIcon({
            className: '',
            html: markerElement(item.color).outerHTML,
            iconSize: [18, 18],
            iconAnchor: [9, 9]
          })
        }).addTo(markerLayer);

        marker.bindPopup('<strong>' + (item.title || 'Selected') + '</strong>' + (item.subtitle ? '<br />' + item.subtitle : ''));
        marker.on('click', function() { postToNative({ type: 'markerPress', id: item.id }); });
      });

      if (data && data.length > 1) {
        var group = L.featureGroup(markerLayer.getLayers());
        map.fitBounds(group.getBounds().pad(0.15), { maxZoom: 18 });
      } else if (data && data.length === 1) {
        map.setView([data[0].lat, data[0].lng], Math.max(map.getZoom(), 17));
      }

      log('log', 'markersUpdated', { count: data ? data.length : 0 });
    }

    function setCenter(center, zoom) {
      if (!center || typeof center.lat !== 'number' || typeof center.lng !== 'number') {
        log('warn', 'setCenterSkipped', { center: center });
        return;
      }

      map.setView([center.lat, center.lng], Math.min(Math.max(zoom || 17, initialState.minZoom), initialState.maxZoom));
      scheduleBuildingFetch();
      log('log', 'centerUpdated', { center: center, zoom: map.getZoom() });
    }

    function setPickerMarker(latlng) {
      if (pickerMarker) pickerMarker.remove();

      pickerMarker = L.circleMarker(latlng, {
        radius: 9,
        color: '#fff',
        weight: 3,
        fillColor: '#e53935',
        fillOpacity: 0.95
      }).addTo(map);
    }

    function onMapClick(event) {
      if (!pickerEnabled) return;
      setPickerMarker(event.latlng);
      postToNative({ type: 'locationSelect', lat: event.latlng.lat, lng: event.latlng.lng });
    }

    function enablePicker() {
      pickerEnabled = true;
      map.getContainer().style.cursor = 'crosshair';
      log('log', 'pickerEnabled');
    }

    function disablePicker() {
      pickerEnabled = false;
      map.getContainer().style.cursor = '';
      if (pickerMarker) {
        pickerMarker.remove();
        pickerMarker = null;
      }
      log('log', 'pickerDisabled');
    }

    function handleNativeMessage(event) {
      try {
        var msg = JSON.parse(event.data);
        if (!map) return;

        if (msg.type === 'setMarkers') setMarkers(msg.payload);
        if (msg.type === 'setCenter') setCenter(msg.center, msg.zoom);
        if (msg.type === 'enablePicker') enablePicker();
        if (msg.type === 'disablePicker') disablePicker();
        if (msg.type === 'invalidate') {
          map.invalidateSize();
          scheduleBuildingFetch();
          log('log', 'sizeInvalidated', { width: msg.width, height: msg.height });
        }
      } catch (error) {
        log('error', 'nativeMessageFailed', { data: event && event.data, error: String(error) });
      }
    }

    function createMap() {
      if (!window.L) {
        showStatus('Leaflet did not load. Check access to unpkg.com.');
        postToNative({ type: 'mapError', message: 'Leaflet failed to load. Check WebView network access to unpkg.com.' });
        throw new Error('Leaflet failed to load');
      }

      showStatus('Loading map...');
      map = L.map('map', {
        zoomControl: true,
        attributionControl: false,
        minZoom: initialState.minZoom,
        maxZoom: initialState.maxZoom,
        zoomSnap: 0.25,
        zoomDelta: 0.5,
        wheelPxPerZoomLevel: 48,
        inertia: true
      }).setView([initialState.center.lat, initialState.center.lng], initialState.zoom);

      markerLayer = L.layerGroup().addTo(map);
      addTileLayer(0);

      map.on('click', onMapClick);
      map.on('movestart zoomstart dragstart', function(event) { postInteractionStart(event.type); });
      map.on('moveend zoomend dragend', function(event) {
        postInteractionEnd(event.type);
        scheduleBuildingFetch();
      });

      var container = map.getContainer();
      ['touchstart', 'pointerdown', 'mousedown', 'wheel'].forEach(function(eventName) {
        container.addEventListener(eventName, function() { postInteractionStart(eventName); }, { passive: true });
      });
      ['touchend', 'touchcancel', 'pointerup', 'pointercancel', 'mouseup', 'mouseleave'].forEach(function(eventName) {
        container.addEventListener(eventName, function() { postInteractionEnd(eventName); }, { passive: true });
      });

      setTimeout(function() { map.invalidateSize(true); }, 100);
      log('log', 'ready', initialState);
      postToNative({ type: 'ready', center: initialState.center, zoom: initialState.zoom });
    }

    window.addEventListener('message', handleNativeMessage);
    document.addEventListener('message', handleNativeMessage);
    createMap();
  </script>
</body>
</html>
`;
}

export default function LeafletMap({
  markers = [],
  onMarkerPress,
  onLocationSelect,
  onInteractionStart,
  onInteractionEnd,
  center,
  zoom = 17,
  height = 350,
  scrollEnabled = true,
}: LeafletMapProps) {
  const theme = useTheme();
  const webRef = useRef<WebView>(null);
  const interactionEndTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [html] = useState(() => createLeafletHtml(center ?? DEFAULT_CENTER, clampZoom(zoom)));
  const [ready, setReady] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  const sendMessage = useCallback((data: unknown) => {
    webRef.current?.postMessage(JSON.stringify(data));
  }, []);

  const notifyInteractionStart = useCallback(() => {
    if (interactionEndTimer.current) {
      clearTimeout(interactionEndTimer.current);
      interactionEndTimer.current = null;
    }
    onInteractionStart?.();
  }, [onInteractionStart]);

  const notifyInteractionEnd = useCallback(() => {
    if (interactionEndTimer.current) clearTimeout(interactionEndTimer.current);
    interactionEndTimer.current = setTimeout(() => {
      onInteractionEnd?.();
      interactionEndTimer.current = null;
    }, 260);
  }, [onInteractionEnd]);

  const handleLayout = useCallback((event: { nativeEvent: { layout: { width: number; height: number } } }) => {
    if (!ready) return;

    const { width, height } = event.nativeEvent.layout;
    sendMessage({ type: "invalidate", width, height });
  }, [ready, sendMessage]);

  const handleMessage = useCallback((event: WebViewMessageEvent) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);

      if (msg.type === "ready") {
        setReady(true);
        logMapEvent("log", "ready", { center: msg.center, zoom: msg.zoom });
      }

      if (msg.type === "log") {
        logMapEvent(msg.level || "log", msg.message || "webviewLog", msg.details);
      }

      if (msg.type === "mapLoaded") {
        setMapLoaded(true);
        setMapError(null);
        logMapEvent("log", "mapLoaded", { provider: msg.provider });
      }

      if (msg.type === "mapError") {
        setMapError(msg.message || "Map failed to load");
        logMapEvent("error", "mapError", msg.message);
      }

      if (msg.type === "interactionStart") notifyInteractionStart();
      if (msg.type === "interactionEnd") notifyInteractionEnd();
      if (msg.type === "markerPress" && onMarkerPress) onMarkerPress(msg.id);
      if (msg.type === "locationSelect" && onLocationSelect) onLocationSelect(msg.lat, msg.lng);
    } catch (error) {
      logMapEvent("warn", "invalidWebViewMessage", { data: event.nativeEvent.data, error: String(error) });
    }
  }, [notifyInteractionEnd, notifyInteractionStart, onMarkerPress, onLocationSelect]);

  useEffect(() => {
    if (!ready || !center) return;
    sendMessage({ type: "setCenter", center, zoom: clampZoom(zoom) });
  }, [ready, center, zoom, sendMessage]);

  useEffect(() => {
    if (!ready) return;
    sendMessage({ type: "setMarkers", payload: markers });
  }, [ready, markers, sendMessage]);

  useEffect(() => {
    if (!ready) return;
    sendMessage({ type: onLocationSelect ? "enablePicker" : "disablePicker" });
  }, [ready, onLocationSelect, sendMessage]);

  useEffect(() => () => {
    if (interactionEndTimer.current) clearTimeout(interactionEndTimer.current);
  }, []);

  return (
    <View
      style={[styles.wrapper, { height, borderColor: theme.border }]}
      onLayout={handleLayout}
      onTouchStart={notifyInteractionStart}
      onTouchEnd={notifyInteractionEnd}
      onTouchCancel={notifyInteractionEnd}
    >
      <WebView
        ref={webRef}
        source={{ html }}
        onMessage={handleMessage}
        onLoadStart={() => {
          setReady(false);
          setMapLoaded(false);
          setMapError(null);
          logMapEvent("log", "webviewLoadStart");
        }}
        onLoadEnd={() => logMapEvent("log", "webviewLoadEnd")}
        onError={(event) => {
          const details = event.nativeEvent;
          setMapError(details.description || "Map WebView failed to load");
          logMapEvent("error", "webviewError", details);
        }}
        onHttpError={(event) => {
          logMapEvent("warn", "webviewHttpError", event.nativeEvent);
        }}
        scrollEnabled={scrollEnabled}
        javaScriptEnabled
        domStorageEnabled
        applicationNameForUserAgent="BuxarLive/1.0 LeafletMap"
        originWhitelist={["*"]}
        mixedContentMode="always"
        style={styles.webview}
      />

      {!mapLoaded && !mapError && (
        <View style={[styles.loading, { backgroundColor: theme.bg }]}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={[styles.loadingText, { color: theme.textSecondary }]}>Loading map...</Text>
        </View>
      )}

      {mapError && (
        <View pointerEvents="none" style={styles.errorBanner}>
          <Text style={styles.errorText} numberOfLines={2}>{mapError}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { borderRadius: radius.lg, overflow: "hidden", borderWidth: 1 },
  webview: { flex: 1, backgroundColor: "transparent" },
  loading: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center", gap: 10 },
  loadingText: { fontSize: 12, fontWeight: "700" },
  errorBanner: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 12,
    borderRadius: radius.md,
    backgroundColor: "rgba(17, 24, 39, 0.88)",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  errorText: { color: "#fff", fontSize: 12, fontWeight: "600" },
});
