import { useEffect, useState } from "react";
import { BannerAd, BannerAdSize } from "react-native-google-mobile-ads";
import { Platform, StyleSheet, Text, View } from "react-native";
import {
  BANNER_AD_UNIT_ID,
  HAS_BANNER_AD_UNIT_ID,
  IS_USING_TEST_BANNER_AD_UNIT_ID,
} from "@/config/ads";
import { radius, spacing } from "@/constants/tokens";
import { useTheme } from "@/lib/theme";
import { initializeMobileAds, normalizeAdError } from "@/lib/mobileAds";

let bannerInstanceCount = 0;

export default function NewsBannerAd() {
  const theme = useTheme();
  const [isMobileAdsReady, setIsMobileAdsReady] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [instanceId] = useState(() => {
    bannerInstanceCount += 1;
    return bannerInstanceCount;
  });

  useEffect(() => {
    let isMounted = true;

    // console.log("[AdMob:banner] mount", {
    //   instanceId,
    //   platform: Platform.OS,
    //   isDev: __DEV__,
    //   isUsingTestUnit: IS_USING_TEST_BANNER_AD_UNIT_ID,
    //   unitId: BANNER_AD_UNIT_ID,
    //   hasUnitId: HAS_BANNER_AD_UNIT_ID,
    //   size: BannerAdSize.BANNER,
    // });

    initializeMobileAds()
      .then(() => {
        // console.log("[AdMob:banner] mobile ads ready", { instanceId });
        if (isMounted) {
          setIsMobileAdsReady(true);
        }
      })
      .catch((error) => {
        // console.warn("[AdMob:banner] skipped: Mobile Ads failed to initialize", {
        //   instanceId,
        //   error: normalizeAdError(error),
        // });
      });

    return () => {
      isMounted = false;
      // console.log("[AdMob:banner] unmount", { instanceId });
    };
  }, [instanceId]);

  useEffect(() => {
    if (!isMobileAdsReady || hasLoaded || hasFailed) return;

    // console.log("[AdMob:banner] load requested", {
    //   instanceId,
    //   unitId: BANNER_AD_UNIT_ID,
    //   size: BannerAdSize.BANNER,
    // });

    const timeout = setTimeout(() => {
      setHasFailed(true);
      // console.warn("[AdMob:banner] skipped: did not load within timeout", {
      //   instanceId,
      //   timeoutMs: 8000,
      // });
    }, 8000);

    return () => clearTimeout(timeout);
  }, [hasFailed, hasLoaded, instanceId, isMobileAdsReady]);

  if (Platform.OS === "web" || !HAS_BANNER_AD_UNIT_ID) {
    // console.warn("[AdMob:banner] skipped before render", {
    //   instanceId,
    //   platform: Platform.OS,
    //   hasUnitId: HAS_BANNER_AD_UNIT_ID,
    //   reason: Platform.OS === "web" ? "web-platform" : "missing-unit-id",
    // });
    return null;
  }

  if (!isMobileAdsReady) {
    return null;
  }

  if (hasFailed) {
    return null;
  }

  return (
    <View
      collapsable={false}
      style={[
        styles.container,
        {
          backgroundColor: theme.bgCard,
          borderColor: theme.border,
          shadowOpacity: theme.mode === "dark" ? 0.22 : 0.06,
        },
      ]}
    >
      <View style={styles.labelRow}>
        <View style={[styles.labelPill, { backgroundColor: `${theme.primary}18` }]}>
          <Text style={[styles.labelText, { color: theme.primary }]}>Sponsored</Text>
        </View>
      </View>
      {!hasLoaded && (
        <View style={[styles.loadingSlot, { backgroundColor: theme.bgSurface }]}>
          <View style={[styles.loadingLine, { backgroundColor: theme.neutral200 }]} />
          <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
            Loading ad
          </Text>
        </View>
      )}
      <BannerAd
        unitId={BANNER_AD_UNIT_ID}
        size={BannerAdSize.BANNER}
        requestOptions={{
          requestNonPersonalizedAdsOnly: true,
        }}
        onAdLoaded={(event) => {
          setHasLoaded(true);
          // console.log("[AdMob:banner] loaded", {
          //   instanceId,
          //   unitId: BANNER_AD_UNIT_ID,
          //   size: BannerAdSize.BANNER,
          //   event,
          // });
        }}
        onAdFailedToLoad={(error) => {
          setHasFailed(true);
          // console.warn("[AdMob:banner] failed to load", {
          //   instanceId,
          //   unitId: BANNER_AD_UNIT_ID,
          //   size: BannerAdSize.BANNER,
          //   isUsingTestUnit: IS_USING_TEST_BANNER_AD_UNIT_ID,
          //   error: normalizeAdError(error),
          // });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginHorizontal: spacing[4],
    marginBottom: spacing[4],
    paddingTop: spacing[2],
    paddingBottom: spacing[3],
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },
  labelRow: {
    width: "100%",
    paddingHorizontal: spacing[2],
    marginBottom: spacing[2],
    alignItems: "flex-start",
  },
  labelPill: {
    paddingHorizontal: spacing[2],
    paddingVertical: 2,
    borderRadius: radius.full,
    overflow: "hidden",
  },
  labelText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  loadingSlot: {
    width: 320,
    height: 50,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingLine: {
    width: 68,
    height: 5,
    borderRadius: radius.full,
    marginBottom: spacing[2],
    opacity: 0.75,
  },
  loadingText: {
    fontSize: 10,
    fontWeight: "700",
  },
});
