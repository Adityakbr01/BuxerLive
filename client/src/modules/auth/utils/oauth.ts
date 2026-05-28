import Constants, { ExecutionEnvironment } from "expo-constants";
import { Alert } from "react-native";
import { useGoogleLoginMutation } from "../api/auth";

const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

let GoogleSignin: any = {
  configure: () => {},
  hasPlayServices: async () => false,
  signIn: async () => {
    throw new Error(
      "Google Sign-In is not supported in Expo Go. Please use a development build.",
    );
  },
  signOut: async () => {},
};
let statusCodes: any = {};
let isSuccessResponse: any = () => false;

export async function signOutGoogle() {
  if (!isExpoGo) {
    try {
      await GoogleSignin.signOut()
    } catch {}
  }
}

if (!isExpoGo) {
  const gSignin = require("@react-native-google-signin/google-signin");
  GoogleSignin = gSignin.GoogleSignin;
  statusCodes = gSignin.statusCodes;
  isSuccessResponse = gSignin.isSuccessResponse;

  GoogleSignin.configure({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    offlineAccess: false,
  });
}

export function useGoogleSignIn() {
  const loginMutation = useGoogleLoginMutation();

  async function signIn() {
    if (isExpoGo) {
      Alert.alert(
        "Unsupported in Expo Go",
        "Google Sign-In requires a custom development build. It cannot run in the Expo Go app. Bypassing auth via development mode or use 'bun run android'.",
      );
      return;
    }

    try {
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });

      await GoogleSignin.signOut()
      const response = await GoogleSignin.signIn();

      if (!isSuccessResponse(response)) {
        throw new Error("Google Sign-In failed");
      }

      const idToken = response.data.idToken;

      if (!idToken) {
        throw new Error("No idToken returned");
      }

      await loginMutation.mutateAsync(idToken);
    } catch (err: any) {
      if (err.code === statusCodes.SIGN_IN_CANCELLED) {
        return;
      }

      if (err.code === statusCodes.IN_PROGRESS) {
        return;
      }

      if (err.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        console.error("Google Play Services not available");
        return;
      }

      console.error("Google sign in error:", err);
    }
  }

  return {
    signIn,
    isLoading: loginMutation.isPending,
  };
}
