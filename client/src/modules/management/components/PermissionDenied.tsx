import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import SafeScreen from "@/components/common/SafeScreen";
import { fontSize } from "@/constants/tokens";
import { mStyles } from "../styles/management.styles";

export default function PermissionDenied() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <SafeScreen style={[mStyles.loadingContainer, { backgroundColor: theme.bg }]}>
      <Text style={{ color: theme.error, fontSize: fontSize.h3, fontWeight: "bold" }}>
        Permission Denied
      </Text>
      <Text style={{ color: theme.textSecondary, marginTop: 8 }}>
        Aapko is page ko access karne ki permission nahi hai.
      </Text>
      <TouchableOpacity
        onPress={() => router.back()}
        style={[mStyles.backBtn, { backgroundColor: theme.primary, marginTop: 20 }]}
      >
        <Text style={{ color: "#FFF", fontWeight: "bold" }}>Back</Text>
      </TouchableOpacity>
    </SafeScreen>
  );
}
