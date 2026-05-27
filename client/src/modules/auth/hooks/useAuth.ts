import { useCallback } from "react";
import { useRouter, usePathname } from "expo-router";
import { useAuthStore } from "@/store/authStore";

// Set this to true to bypass authentication during development
const DEV_AUTH_BYPASS = false;

export function useAuthNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated: storeIsAuthenticated, isLoading } = useAuthStore();

  const isAuthenticated = DEV_AUTH_BYPASS || storeIsAuthenticated;

  const redirect = useCallback(() => {
    if (isLoading) return;

    const inAuthGroup = pathname.startsWith("/(auth)") || pathname === "/login";

    if (!isAuthenticated && !inAuthGroup) {
      router.replace("/(auth)/login" as any);
    } else if (isAuthenticated && inAuthGroup) {
      router.replace("/(tabs)" as any);
    }
  }, [isAuthenticated, isLoading, pathname, router]);

  return { isAuthenticated, isLoading, redirect };
}
