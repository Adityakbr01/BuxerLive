const IS_DEV = process.env.EAS_BUILD_PROFILE === "development";

module.exports = {
  expo: {
    name: "BuxarLive",
    slug: "buxarlive",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icons/icon.png",
    scheme: "buxarlive",
    userInterfaceStyle: "automatic",

    ios: {
      supportsTablet: false,
      bundleIdentifier: "com.buxarlive.app",
      bitcode: false,
    },

    android: {
      icon: "./assets/icons/icon.png",
      adaptiveIcon: {
        backgroundColor: "#E6F4FE",
        foregroundImage: "./assets/images/android-adaptive-foreground.png",
      },
      predictiveBackGestureEnabled: false,
      package: "com.buxarlive.app",
      enableProguardInReleaseBuilds: true,
      enableShrinkResourcesInReleaseBuilds: true,
    },

    web: {
      output: "static",
      favicon: "./assets/images/favicon.png",
      bundler: "metro",
    },

    plugins: [
      "expo-router",
      [
        "expo-splash-screen",
        {
          backgroundColor: "#FFFFFF",
          image: "./assets/images/splash-logo.png",
          imageWidth: 200,
        },
      ],
      [
        "expo-build-properties",
        {
          android: {
            usesClearTextTraffic: !IS_DEV,
            minSdkVersion: 24,
            targetSdkVersion: 35,
            compileSdkVersion: 36,
            enableProguardInReleaseBuilds: true,
            enableShrinkResourcesInReleaseBuilds: true,
            extraProguardRules: `# Keep React Native
-keep class com.facebook.hermes.unicode.** { *; }
-keep class com.facebook.jni.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }

# Keep Expo modules
-keep class expo.modules.** { *; }

# Strip debug symbols
-dontwarn com.google.android.gms.**
-keep class com.google.android.gms.** { *; }
`,
          },
          ios: {
            useFrameworks: "static",
            deployTarget: "15.1",
          },
        },
      ],
      [
        "expo-notifications",
        {
          icon: "./assets/icons/icon.png",
          color: "#208AEF",
        },
      ],
      "expo-secure-store",
      "expo-location",
      "@react-native-google-signin/google-signin",
      [
        "react-native-google-mobile-ads",
        {
          "androidAppId": "ca-app-pub-5658309334053238~5894239944",
          "iosAppId": "ca-app-pub-5658309334053238~5894239944",
        },
      ],
    ],

    experiments: {
      typedRoutes: true,
      reactCompiler: true,
    },

    extra: {
      eas: {
        projectId: "5b36ace9-2cb4-4d08-b29f-174e4ad46a74",
      },
    },
  },
};
