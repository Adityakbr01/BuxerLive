import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import { nStyles } from "../styles/notifications.styles";
import type { NotificationItem } from "../api/notifications.api";

interface NotificationCardProps {
  item: NotificationItem;
}

function getMeta(type: string, theme: any) {
  switch (type) {
    case "coin":
      return { icon: "logo-bitcoin" as const, color: "#FFD700", bg: "#FFD7001A" };
    case "badge":
      return { icon: "star" as const, color: theme.primary, bg: theme.primary + "1A" };
    case "streak":
      return { icon: "flame" as const, color: "#FF5722", bg: "#FF57221A" };
    default:
      return { icon: "megaphone" as const, color: theme.error, bg: theme.error + "1A" };
  }
}

export default function NotificationCard({ item }: NotificationCardProps) {
  const theme = useTheme();
  const meta = getMeta(item.type, theme);

  return (
    <View
      style={[
        nStyles.notiCard,
        { backgroundColor: theme.bgCard, borderColor: theme.border },
        item.unread && { borderLeftWidth: 4, borderLeftColor: theme.primary },
      ]}
    >
      <View style={[nStyles.iconContainer, { backgroundColor: meta.bg }]}>
        <Ionicons name={meta.icon} color={meta.color} size={20} />
      </View>
      <View style={nStyles.notiContent}>
        <View style={nStyles.notiHeader}>
          <Text
            style={[
              nStyles.notiTitle,
              { color: theme.text, fontWeight: item.unread ? "bold" : "600" },
            ]}
          >
            {item.title}
          </Text>
          <Text style={[nStyles.notiTime, { color: theme.neutral500 }]}>{item.time}</Text>
        </View>
        <Text style={[nStyles.notiBody, { color: theme.textSecondary }]}>{item.body}</Text>
      </View>
    </View>
  );
}
