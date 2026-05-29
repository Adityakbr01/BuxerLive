import { useEffect, useRef, type ReactNode } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { ThemeProvider, useTheme } from "@/lib/theme";
import { useAuthStore } from "@/store/authStore";
import { useAuthNavigation } from "@/modules/auth/hooks/useAuth";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { initializeMobileAds } from "@/lib/mobileAds";

SplashScreen.preventAutoHideAsync().catch(() => {});

function AuthGuard({ children }: { children: ReactNode }) {
  const hasStartedHydration = useRef(false);
  const hydrate = useAuthStore((s) => s.hydrate);
  const isLoading = useAuthStore((s) => s.isLoading);
  const { redirect } = useAuthNavigation();

  useEffect(() => {
    if (hasStartedHydration.current) return;
    hasStartedHydration.current = true;
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (isLoading) return;
    const frame = requestAnimationFrame(() => {
      SplashScreen.hideAsync().catch(() => {});
    });

    return () => cancelAnimationFrame(frame);
  }, [isLoading]);

  useEffect(() => {
    redirect();
  }, [redirect]);

  return <>{children}</>;
}

function ThemedStatusBar() {
  const theme = useTheme();
  return <StatusBar style={theme.mode === "light" ? "dark" : "light"} />;
}

export default function RootLayout() {
  useEffect(() => {
    initializeMobileAds().catch((error) => {
      console.warn("Mobile Ads failed to initialize:", error);
    });
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <AuthGuard>
              <ThemedStatusBar />
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(auth)" />
                <Stack.Screen name="(tabs)" />
              </Stack>
            </AuthGuard>
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
