import { Alert } from "react-native";
import { useGoogleLoginMutation } from "../api/auth";
import { GoogleSignin, statusCodes, isSuccessResponse, isExpoGo } from "./oauth-utils";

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

      await GoogleSignin.signOut();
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
