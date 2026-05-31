import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";

const levelColors: Record<number, string> = {
  1: "#9E9E9E",
  2: "#4CAF50",
  3: "#2196F3",
  4: "#9C27B0",
  5: "#FF9800",
};

export default function UserLevelBadge({ level, xp }: { level: number; xp?: number }) {
  const theme = useTheme();
  const color = levelColors[level] || "#9E9E9E";
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
      <Ionicons name="shield" size={14} color={color} />
      <Text style={{ fontSize: 11, fontWeight: "700", color }}>Lv.{level}</Text>
      {xp != null && <Text style={{ fontSize: 10, color: theme.textSecondary }}>({xp}xp)</Text>}
    </View>
  );
}
