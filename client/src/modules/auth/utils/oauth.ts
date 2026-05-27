import { useState } from "react";

import {
  GoogleSignin,
  statusCodes,
  isSuccessResponse,
} from "@react-native-google-signin/google-signin";

import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

GoogleSignin.configure({
  webClientId:
    "434314904979-e0ov06827ffru4cmvidt4ni78q5fd7mo.apps.googleusercontent.com",
  offlineAccess: false,
});

export function useGoogleSignIn() {
  const login = useAuthStore((s) => s.login);

  const [isLoggingIn, setIsLoggingIn] = useState(false);

  async function signIn() {
    setIsLoggingIn(true);

    try {
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });

      const response = await GoogleSignin.signIn();

      console.log("Google Sign-In response:", response);

      // FIXED
      if (!isSuccessResponse(response)) {
        throw new Error("Google Sign-In failed");
      }

      const idToken = response.data.idToken;

      if (!idToken) {
        throw new Error("No idToken returned");
      }

      const { data: res } = await api.post("/auth/google/mobile", { idToken });

      const { user, token, refreshToken } = res.data ?? res;

      await login(token, refreshToken, user);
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
    } finally {
      setIsLoggingIn(false);
    }
  }

  return {
    signIn,
    isLoading: isLoggingIn,
  };
}
