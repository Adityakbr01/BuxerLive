import { Platform } from "react-native";
import { TestIds } from "react-native-google-mobile-ads";

export const ADMOB_APP_ID = "ca-app-pub-5658309334053238~5894239944";

export const NATIVE_ADVANCED_AD_UNIT_ID = "ca-app-pub-5658309334053238/2306348723";

const PROD_BANNER_ID = process.env.EXPO_PUBLIC_ADMOB_BANNER_ID || "";

const TEST_BANNER_ID =
  TestIds.BANNER ||
  (Platform.select({
    android: "ca-app-pub-3940256099942544/6300978111",
    ios: "ca-app-pub-3940256099942544/2934735716",
  }) as string);

export const BANNER_AD_UNIT_ID = __DEV__ ? TEST_BANNER_ID : PROD_BANNER_ID;
export const HAS_BANNER_AD_UNIT_ID = BANNER_AD_UNIT_ID.length > 0;
export const IS_USING_TEST_BANNER_AD_UNIT_ID = __DEV__;
