import React from "react";
import { View, Text } from "react-native";
import { useTheme } from "@/lib/theme";
import { rStyles } from "../styles/report.styles";
import type { ReportStatus } from "../api/types";

const statusColors: Record<string, string> = {
  open: "#4CAF50",
  under_review: "#FF9800",
  in_progress: "#2196F3",
  resolved: "#9C27B0",
  closed: "#757575",
  rejected: "#E53935",
};

export default function StatusBadge({ status }: { status: ReportStatus }) {
  const theme = useTheme();
  const bg = statusColors[status] || "#757575";
  return (
    <View style={[rStyles.statusBadge, { backgroundColor: bg + "20" }]}>
      <Text style={[rStyles.statusBadgeText, { color: bg }]}>{status.replace(/_/g, " ")}</Text>
    </View>
  );
}
