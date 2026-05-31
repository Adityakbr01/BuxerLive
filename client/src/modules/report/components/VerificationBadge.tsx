import React from "react";
import { View, Text } from "react-native";
import { useTheme } from "@/lib/theme";
import { Ionicons } from "@expo/vector-icons";
import { rStyles } from "../styles/report.styles";
import type { VerificationLevel } from "../api/types";

const levels: Record<string, { label: string; color: string; icon: keyof typeof Ionicons.glyphMap }> = {
  citizen_reported: { label: "Citizen Reported", color: "#9E9E9E", icon: "person-outline" },
  community_verified: { label: "Community Verified", color: "#4CAF50", icon: "people-outline" },
  moderator_verified: { label: "Mod Verified", color: "#2196F3", icon: "shield-checkmark-outline" },
  officially_verified: { label: "Official", color: "#FF9800", icon: "ribbon-outline" },
};

export default function VerificationBadge({ level }: { level: VerificationLevel }) {
  const theme = useTheme();
  const info = levels[level] || levels.citizen_reported;
  return (
    <View style={[rStyles.verificationBadge, { backgroundColor: info.color + "20" }]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
        <Ionicons name={info.icon} size={10} color={info.color} />
        <Text style={[rStyles.verificationBadgeText, { color: info.color }]}>{info.label}</Text>
      </View>
    </View>
  );
}
