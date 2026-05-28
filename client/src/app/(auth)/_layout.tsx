import { useEffect } from "react";
import { Stack, useRouter } from "expo-router";
import LaunchScreen from "@/components/common/LaunchScreen";
import { useAuthStore } from "@/store/authStore";

export default function AuthLayout() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);

  useEffect(() => {
    if (isLoading || !isAuthenticated) return;

    router.replace("/(tabs)" as any);
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || isAuthenticated) {
    return <LaunchScreen />;
  }

  return (
    <Stack screenOptions={{ headerShown: false, gestureEnabled: false }}>
      <Stack.Screen name="login" />
    </Stack>
  );
}
