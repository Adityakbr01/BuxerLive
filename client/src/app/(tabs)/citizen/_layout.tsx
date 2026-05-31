import { Redirect, Stack } from "expo-router";
import { useAuthStore } from "@/store/authStore";

export default function CitizenLayout() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);

  if (isLoading) return null;
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="submit" />
      <Stack.Screen name="reports/index" />
      <Stack.Screen name="reports/create" />
      <Stack.Screen name="reports/[id]" />
      <Stack.Screen name="reports/my-reports" />
    </Stack>
  );
}
