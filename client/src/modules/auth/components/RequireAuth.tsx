import { type ReactNode } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import { useAuthStore } from "@/store/authStore";
import GoogleSignInButton from "./GoogleSignInButton";
import { spacing, fontSize, radius } from "@/constants/tokens";

interface RequireAuthProps {
  children: ReactNode;
}

export default function RequireAuth({ children }: RequireAuthProps) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const theme = useTheme();
  const router = useRouter();

  if (isAuthenticated && user) {
    return <>{children}</>;
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={styles.content}>
        <View style={styles.iconWrap}>
          <Text style={styles.lockIcon}>🔒</Text>
        </View>
        <Text style={[styles.title, { color: theme.text }]}>
          Login Required
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Please login to access this feature
        </Text>

        <View style={styles.buttonWrapper}>
          <GoogleSignInButton />
        </View>

        <TouchableOpacity
          onPress={() => router.back()}
          style={{ marginTop: spacing[4] }}
        >
          <Text style={[styles.goBack, { color: theme.primary }]}>
            Go Back
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    alignItems: "center",
    paddingHorizontal: spacing[8],
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(0,0,0,0.05)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing[4],
  },
  lockIcon: {
    fontSize: 32,
  },
  title: {
    fontSize: fontSize.h3,
    fontWeight: "bold",
    marginBottom: spacing[2],
  },
  subtitle: {
    fontSize: fontSize.body,
    textAlign: "center",
    marginBottom: spacing[6],
    lineHeight: 20,
  },
  buttonWrapper: {
    width: "100%",
  },
  goBack: {
    fontSize: fontSize.body,
    fontWeight: "600",
    textAlign: "center",
  },
});
