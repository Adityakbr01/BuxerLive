import { useEffect } from "react";
import { useRouter } from "expo-router";
import LaunchScreen from "@/components/common/LaunchScreen";
import { useAuthStore } from "@/store/authStore";

export default function Index() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);

  useEffect(() => {
    if (isLoading) return;

    router.replace("/(tabs)" as any);
  }, [isAuthenticated, isLoading, router]);

  return <LaunchScreen />;
}
