import React from "react";
import { View, Text } from "react-native";
import { useTheme } from "@/lib/theme";
import { rStyles } from "../styles/report.styles";
import type { TimelineEntry } from "../api/types";

const statusColors: Record<string, string> = {
  open: "#4CAF50",
  under_review: "#FF9800",
  in_progress: "#2196F3",
  resolved: "#9C27B0",
  closed: "#757575",
  rejected: "#E53935",
};

export default function TimelineItem({ entry, isLast }: { entry: TimelineEntry; isLast?: boolean }) {
  const theme = useTheme();
  const color = statusColors[entry.status] || "#757575";
  return (
    <View style={rStyles.timelineItem}>
      <View style={[rStyles.timelineDot, { backgroundColor: color }]} />
      {!isLast && <View style={[rStyles.timelineLine, { backgroundColor: theme.border }]} />}
      <View style={rStyles.timelineContent}>
        <Text style={[rStyles.timelineStatus, { color }]}>{entry.status.replace(/_/g, " ")}</Text>
        {entry.note && <Text style={[rStyles.timelineNote, { color: theme.textSecondary }]}>{entry.note}</Text>}
        <Text style={[rStyles.timelineTime, { color: theme.textSecondary }]}>
          {new Date(entry.timestamp).toLocaleDateString()} · {new Date(entry.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </Text>
      </View>
    </View>
  );
}
