import { Platform } from "react-native";
import mobileAds from "react-native-google-mobile-ads";

let initializationPromise: Promise<void> | null = null;

export function initializeMobileAds() {
  if (Platform.OS === "web") {
    // console.log("[AdMob:init] skipped on web");
    return Promise.resolve();
  }

  if (!initializationPromise) {
    // console.log("[AdMob:init] starting", {
    //   platform: Platform.OS,
    //   isDev: __DEV__,
    // });

    const configureRequest = __DEV__
      ? mobileAds().setRequestConfiguration({
          testDeviceIdentifiers: ["EMULATOR"],
        })
      : Promise.resolve();

    initializationPromise = configureRequest
      .then(() => {
        // console.log("[AdMob:init] request configuration set", {
        //   testDeviceIdentifiers: __DEV__ ? ["EMULATOR"] : [],
        // });
        return mobileAds().initialize();
      })
      .then((adapterStatuses) => {
        // console.log("[AdMob:init] initialized", {
        //   adapterCount: adapterStatuses.length,
        //   adapters: adapterStatuses,
        // });
      })
      .catch((error) => {
        initializationPromise = null;
        // console.warn("[AdMob:init] failed", normalizeAdError(error));
        throw error;
      });
  } else {
    // console.log("[AdMob:init] using existing initialization promise");
  }

  return initializationPromise;
}

export function openMobileAdsDebugMenu(adUnitId: string) {
  if (Platform.OS === "web") {
    // console.log("[AdMob:debug] skipped on web");
    return;
  }

  // console.log("[AdMob:debug] opening debug menu", { adUnitId });
  mobileAds().openDebugMenu(adUnitId);
}

export function normalizeAdError(error: unknown) {
  if (!error || typeof error !== "object") {
    return { message: String(error) };
  }

  const record = error as Record<string, unknown>;

  return {
    code: record.code,
    message: record.message,
    name: record.name,
    domain: record.domain,
    nativeErrorCode: record.nativeErrorCode,
    nativeErrorMessage: record.nativeErrorMessage,
    stack: __DEV__ ? record.stack : undefined,
  };
}
