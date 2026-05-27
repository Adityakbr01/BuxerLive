import {
  GoogleSignin,
  statusCodes,
  isSuccessResponse,
} from "@react-native-google-signin/google-signin";
import { useGoogleLoginMutation } from "../api/auth";

GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  offlineAccess: false,
});

export function useGoogleSignIn() {
  const loginMutation = useGoogleLoginMutation();

  async function signIn() {
    try {
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });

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
