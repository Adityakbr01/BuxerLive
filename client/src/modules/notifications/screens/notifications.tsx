import React from "react";
import { View, Text, FlatList } from "react-native";
import { useTheme } from "@/lib/theme";
import { Ionicons } from "@expo/vector-icons";
import SafeScreen from "@/components/common/SafeScreen";
import { nStyles } from "../styles/notifications.styles";
import { useNotifications } from "../hooks/notifications.hooks";
import NotificationCard from "../components/NotificationCard";

export default function NotificationsTab() {
  const theme = useTheme();
  const { data: notifications } = useNotifications();

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={[nStyles.header, { borderBottomColor: theme.border }]}>
        <Text style={[nStyles.headerTitle, { color: theme.text }]}>Notifications (सूचनाएं)</Text>
      </View>

      <FlatList
        data={notifications}
        renderItem={({ item }) => <NotificationCard item={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={nStyles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={nStyles.emptyContainer}>
            <Ionicons name="notifications" color={theme.neutral500} size={48} />
            <Text style={[nStyles.emptyText, { color: theme.textSecondary }]}>
              Abhi koi notifications nahi hain.
            </Text>
          </View>
        }
      />
    </SafeScreen>
  );
}
