import React, { useEffect, useMemo, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import SafeScreen from "@/components/common/SafeScreen";
import { spacing, fontSize, radius } from "@/constants/tokens";
import { rStyles } from "../styles/report.styles";
import { useReports } from "../hooks/report.hooks";
import ReportCard from "../components/ReportCard";
import LeafletMap from "../components/LeafletMap";
import StatusBadge from "../components/StatusBadge";
import VerificationBadge from "../components/VerificationBadge";
import { CATEGORY_LABELS, type ReportListItem } from "../api/types";

type ViewMode = "list" | "map";
const FILTERS = [
  { key: "all" as const, label: "All" },
  { key: "open" as const, label: "Open" },
  { key: "resolved" as const, label: "Resolved" },
];
const MAP_REPORT_LIMIT = 50;

type CountData = { pages?: { data?: unknown[]; meta?: { total?: number } }[] }

function readReportTotal(data: CountData | undefined, fallback = 0) {
  const firstPage = data?.pages?.[0];
  return firstPage?.meta?.total ?? firstPage?.data?.length ?? fallback;
}

export default function ReportFeedScreen() {
  const theme = useTheme();
  const router = useRouter();
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [filter, setFilter] = useState<"all" | "open" | "resolved">("all");
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, refetch, isLoading } = useReports({
    status: filter !== "all" ? filter : undefined,
    limit: MAP_REPORT_LIMIT,
  });
  const allCountQuery = useReports({ limit: 1 });
  const openCountQuery = useReports({ status: "open", limit: 1 });
  const resolvedCountQuery = useReports({ status: "resolved", limit: 1 });

  const allReports: ReportListItem[] = useMemo(
    () => data?.pages.flatMap((p) => p.data) || [],
    [data],
  );
  const selectedReport = useMemo(
    () => allReports.find((report) => report._id === selectedReportId) || null,
    [allReports, selectedReportId],
  );
  const mapMarkers = allReports
    .filter((r) => r.location?.coordinates)
    .map((r) => ({
      id: r._id,
      lat: r.location.coordinates[1],
      lng: r.location.coordinates[0],
      title: r.title,
      subtitle: r.isAnonymous ? "Anonymous" : r.author?.name || "Citizen report",
      color: r.status === "resolved" ? "#9C27B0" : r.status === "open" ? "#4CAF50" : "#2196F3",
    }));
  const selectedLocation = selectedReport?.location?.placeName
    || selectedReport?.location?.address
    || selectedReport?.location?.district
    || (selectedReport?.location?.coordinates ? selectedReport.location.coordinates.join(", ") : "");
  const selectedAuthorName = selectedReport?.isAnonymous ? "Anonymous" : selectedReport?.author?.name || "Citizen";
  const reportCounts = {
    all: readReportTotal(allCountQuery.data, allReports.length),
    open: readReportTotal(openCountQuery.data),
    resolved: readReportTotal(resolvedCountQuery.data),
  };
  const currentTotal = reportCounts[filter];

  useEffect(() => {
    if (viewMode !== "map" || !hasNextPage || isFetchingNextPage) return;
    fetchNextPage();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, viewMode]);

  useEffect(() => {
    if (!__DEV__) return;

    console.log("[ReportFeedScreen] reports loaded", {
      filter,
      loaded: allReports.length,
      total: currentTotal,
      markerCount: mapMarkers.length,
      firstIds: allReports.slice(0, 5).map((report) => ({
        id: report._id,
        title: report.title,
        status: report.status,
        hasLocation: !!report.location?.coordinates,
      })),
    });
  }, [allReports, currentTotal, filter, mapMarkers.length]);

  const openReportDiscussion = (id: string) => {
    router.push(`/citizen/reports/${id}` as any);
  };

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={[styles.headerSection, { backgroundColor: theme.primary }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Community Reports</Text>
            <Text style={styles.headerSubtitle}>
              {isLoading ? "Loading..." : `${currentTotal} reports`}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.headerAddBtn}
            onPress={() => router.push("/citizen/reports/create" as any)}
          >
            <Ionicons name="add" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
        <View style={styles.filterRow}>
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                style={[
                  styles.filterChip,
                  { backgroundColor: active ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.1)" },
                ]}
                onPress={() => { setSelectedReportId(null); setFilter(f.key); }}
              >
                <Text style={[styles.filterChipText, { color: "#fff", opacity: active ? 1 : 0.8 }]}>
                  {f.label}
                </Text>
                <View style={[styles.filterCountBadge, { backgroundColor: active ? "#fff" : "rgba(255,255,255,0.18)" }]}>
                  <Text style={[styles.filterCountText, { color: active ? theme.primary : "#fff" }]}>
                    {reportCounts[f.key]}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {viewMode === "map" ? (
        <View style={{ flex: 1 }}>
          {mapMarkers.length > 0 ? (
            <LeafletMap
              markers={mapMarkers}
              height={undefined as any}
              onMarkerPress={setSelectedReportId}
            />
          ) : isLoading ? (
            <View style={rStyles.emptyState}>
              <ActivityIndicator size="large" color={theme.primary} />
              <Text style={[rStyles.emptyStateText, { color: theme.textSecondary }]}>Loading map reports</Text>
            </View>
          ) : (
            <View style={rStyles.emptyState}>
              <Ionicons name="map-outline" size={48} color={theme.neutral300} />
              <Text style={[rStyles.emptyStateText, { color: theme.textSecondary }]}>No reports with location</Text>
            </View>
          )}

          {mapMarkers.length > 0 && (
            <View pointerEvents="none" style={[styles.mapHint, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
              <Ionicons name="information-circle-outline" size={14} color={theme.textSecondary} />
              <Text style={[styles.mapHintText, { color: theme.textSecondary }]}>
                Tap a marker to preview
              </Text>
            </View>
          )}

          {isFetchingNextPage && (
            <View style={[styles.mapLoadingBadge, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
              <ActivityIndicator size="small" color={theme.primary} />
              <Text style={[styles.mapLoadingText, { color: theme.text }]}>Loading more reports</Text>
            </View>
          )}

          {selectedReport && (
            <View style={[styles.mapPreviewCard, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
              <View style={styles.previewTopRow}>
                <View style={{ flex: 1 }}>
                  <View style={styles.previewMetaRow}>
                    <Text style={[styles.previewCategory, { color: theme.primary }]} numberOfLines={1}>
                      {CATEGORY_LABELS[selectedReport.category] || selectedReport.category}
                    </Text>
                    <Text style={[styles.previewDot, { color: theme.textSecondary }]}>-</Text>
                    <Text style={[styles.previewAuthor, { color: theme.textSecondary }]} numberOfLines={1}>
                      {selectedAuthorName}
                    </Text>
                  </View>
                  <Text style={[styles.previewTitle, { color: theme.text }]} numberOfLines={2}>
                    {selectedReport.title}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.previewClose, { backgroundColor: theme.bgSurface }]}
                  onPress={() => setSelectedReportId(null)}
                >
                  <Ionicons name="close" size={18} color={theme.textSecondary} />
                </TouchableOpacity>
              </View>

              {selectedReport.description ? (
                <Text style={[styles.previewDescription, { color: theme.textSecondary }]} numberOfLines={2}>
                  {selectedReport.description}
                </Text>
              ) : null}

              <View style={styles.previewBadgeRow}>
                <StatusBadge status={selectedReport.status} />
                <VerificationBadge level={selectedReport.verificationLevel} />
              </View>

              <View style={styles.previewFooter}>
                <View style={{ flex: 1 }}>
                  {selectedLocation ? (
                    <View style={styles.previewLocationRow}>
                      <Ionicons name="location-outline" size={14} color={theme.textSecondary} />
                      <Text style={[styles.previewLocation, { color: theme.textSecondary }]} numberOfLines={1}>
                        {selectedLocation}
                      </Text>
                    </View>
                  ) : null}
                  <View style={styles.previewStatsRow}>
                    <Ionicons name="arrow-up" size={14} color={theme.textSecondary} />
                    <Text style={[styles.previewStat, { color: theme.textSecondary }]}>{selectedReport.upvoteCount || 0}</Text>
                    <Ionicons name="chatbubble-outline" size={14} color={theme.textSecondary} />
                    <Text style={[styles.previewStat, { color: theme.textSecondary }]}>{selectedReport.commentCount || 0}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={[styles.previewButton, { backgroundColor: theme.primary }]}
                  onPress={() => openReportDiscussion(selectedReport._id)}
                >
                  <Ionicons name="chatbubbles-outline" size={16} color="#fff" />
                  <Text style={styles.previewButtonText}>Discussion</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      ) : (
        <FlatList
          data={allReports}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => <ReportCard item={item} />}
          contentContainerStyle={[rStyles.list, { paddingTop: spacing[3] }]}
          refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={theme.primary} />}
          onEndReached={() => { if (hasNextPage) fetchNextPage(); }}
          onEndReachedThreshold={0.3}
          ListFooterComponent={isFetchingNextPage ? <ActivityIndicator style={{ padding: spacing[4] }} /> : null}
          ListEmptyComponent={
            isLoading ? (
              <ActivityIndicator style={{ padding: spacing[12] }} size="large" color={theme.primary} />
            ) : (
              <View style={rStyles.emptyState}>
                <View style={[styles.emptyIconWrap, { backgroundColor: theme.primary + "12" }]}>
                  <Ionicons name="document-text-outline" size={40} color={theme.primary} />
                </View>
                <Text style={[styles.emptyTitle, { color: theme.text }]}>No reports yet</Text>
                <Text style={[styles.emptyDesc, { color: theme.textSecondary }]}>
                  Be the first to report an issue in your community
                </Text>
                <TouchableOpacity
                  style={[styles.emptyBtn, { backgroundColor: theme.primary }]}
                  onPress={() => router.push("/citizen/reports/create" as any)}
                >
                  <Ionicons name="add-circle" size={18} color="#fff" />
                  <Text style={styles.emptyBtnText}>Create Report</Text>
                </TouchableOpacity>
              </View>
            )
          }
        />
      )}

      <TouchableOpacity
        style={[
          styles.mapToggleFab,
          {
            backgroundColor: theme.bgCard,
            borderColor: theme.border,
            bottom: viewMode === "map" && selectedReport ? 188 : spacing[6],
          },
        ]}
        onPress={() => { setSelectedReportId(null); setViewMode(viewMode === "list" ? "map" : "list"); }}
      >
        <Ionicons name={viewMode === "list" ? "map-outline" : "list-outline"} size={18} color={theme.primary} />
        <Text style={[styles.mapToggleText, { color: theme.text }]}>
          {viewMode === "list" ? "Map" : "List"}
        </Text>
      </TouchableOpacity>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  headerSection: {
    paddingHorizontal: spacing[5],
    paddingTop: spacing[6],
    paddingBottom: spacing[5],
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: { fontSize: fontSize.h2, fontWeight: "800", color: "#fff" },
  headerSubtitle: { fontSize: fontSize.bodySm, color: "rgba(255,255,255,0.75)", marginTop: 2 },
  headerAddBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center", justifyContent: "center",
  },
  filterRow: {
    flexDirection: "row",
    gap: spacing[2],
    marginTop: spacing[4],
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: spacing[4],
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  filterChipText: { fontSize: fontSize.bodySm, fontWeight: "600" },
  filterCountBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  filterCountText: { fontSize: fontSize.caption, fontWeight: "800" },
  mapToggleFab: {
    position: "absolute",
    bottom: spacing[6],
    right: spacing[5],
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: spacing[4],
    paddingVertical: 10,
    borderRadius: radius.full,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  mapToggleText: { fontSize: fontSize.bodySm, fontWeight: "600" },
  mapHint: {
    position: "absolute",
    top: spacing[3],
    left: spacing[4],
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: spacing[3],
    paddingVertical: 7,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  mapHintText: { fontSize: fontSize.caption, fontWeight: "600" },
  mapLoadingBadge: {
    position: "absolute",
    top: spacing[3],
    right: spacing[4],
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    paddingHorizontal: spacing[3],
    paddingVertical: 7,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  mapLoadingText: { fontSize: fontSize.caption, fontWeight: "600" },
  mapPreviewCard: {
    position: "absolute",
    left: spacing[4],
    right: spacing[4],
    bottom: spacing[5],
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing[3],
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 8,
  },
  previewTopRow: { flexDirection: "row", alignItems: "flex-start", gap: spacing[2] },
  previewMetaRow: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 3 },
  previewCategory: { fontSize: fontSize.caption, fontWeight: "800" },
  previewDot: { fontSize: fontSize.caption },
  previewAuthor: { flex: 1, fontSize: fontSize.caption, fontWeight: "600" },
  previewTitle: { fontSize: fontSize.bodyLg, fontWeight: "800", lineHeight: 21 },
  previewClose: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  previewDescription: { fontSize: fontSize.bodySm, lineHeight: 18, marginTop: spacing[2] },
  previewBadgeRow: { flexDirection: "row", alignItems: "center", gap: spacing[2], marginTop: spacing[2], flexWrap: "wrap" },
  previewFooter: { flexDirection: "row", alignItems: "flex-end", gap: spacing[3], marginTop: spacing[3] },
  previewLocationRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  previewLocation: { flex: 1, fontSize: fontSize.caption, fontWeight: "600" },
  previewStatsRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 5 },
  previewStat: { fontSize: fontSize.caption, fontWeight: "700", marginRight: spacing[1] },
  previewButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: spacing[3],
    paddingVertical: 10,
    borderRadius: radius.full,
  },
  previewButtonText: { color: "#fff", fontSize: fontSize.caption, fontWeight: "800" },
  emptyIconWrap: {
    width: 72, height: 72, borderRadius: 36,
    alignItems: "center", justifyContent: "center",
    marginBottom: spacing[3],
  },
  emptyTitle: { fontSize: fontSize.h4, fontWeight: "700" },
  emptyDesc: { fontSize: fontSize.body, marginTop: spacing[1], textAlign: "center", paddingHorizontal: spacing[8] },
  emptyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    paddingHorizontal: spacing[5],
    paddingVertical: 10,
    borderRadius: radius.full,
    marginTop: spacing[4],
  },
  emptyBtnText: { color: "#fff", fontSize: fontSize.bodySm, fontWeight: "700" },
});
