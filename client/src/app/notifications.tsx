import React from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useTheme } from "@/lib/theme";
import SafeScreen from "@/components/common/SafeScreen";
import { fontSize, spacing, radius } from "@/constants/tokens";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  Notification01Icon,
  BitcoinIcon,
  StarAwardIcon,
  FireIcon,
  MegaphoneIcon,
} from "@hugeicons/core-free-icons";

interface NotificationItem {
  id: string;
  type: "coin" | "badge" | "streak" | "alert";
  title: string;
  body: string;
  time: string;
  unread: boolean;
}

const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "1",
    type: "streak",
    title: "🔥 Streak Badhne ki badhai!",
    body: "Aapne lagatar 3 din tak khabarein padhi hain. Apna streak barkarar rakhein!",
    time: "2 hours ago",
    unread: true,
  },
  {
    id: "2",
    type: "coin",
    title: "🪙 Coin Credit Hua!",
    body: "Naye dost ko refer karne par aapko mile 50 Coins. Apne dosto ko aur invite karein!",
    time: "5 hours ago",
    unread: true,
  },
  {
    id: "3",
    type: "badge",
    title: "🏆 Naya Badge Unlock!",
    body: "Aapne 'Khabar Guru' badge unlock kar liya hai. Aise hi lokpriya banein!",
    time: "1 day ago",
    unread: false,
  },
  {
    id: "4",
    type: "alert",
    title: "🔴 Breaking: Buxar Me Mahotsav!",
    body: "Buxar Kila maidaan me shuru hone ja raha hai lok sanskritik mahotsav. Pura program padhein.",
    time: "2 days ago",
    unread: false,
  },
  {
    id: "5",
    type: "coin",
    title: "🪙 Poll me hissa lene ka reward",
    body: "Aapne poll vote submit kiya aur paaya 1 Coin. Live results dekhein.",
    time: "3 days ago",
    unread: false,
  },
];

export default function NotificationsTab() {
  const theme = useTheme();

  const getIcon = (type: string) => {
    switch (type) {
      case "coin":
        return { icon: BitcoinIcon, color: "#FFD700", bg: "#FFD7001A" };
      case "badge":
        return { icon: StarAwardIcon, color: theme.primary, bg: theme.primary + "1A" };
      case "streak":
        return { icon: FireIcon, color: "#FF5722", bg: "#FF57221A" };
      default:
        return { icon: MegaphoneIcon, color: theme.error, bg: theme.error + "1A" };
    }
  };

  const renderItem = ({ item }: { item: NotificationItem }) => {
    const meta = getIcon(item.type);
    return (
      <View
        style={[
          styles.notiCard,
          {
            backgroundColor: theme.bgCard,
            borderColor: theme.border,
          },
          item.unread && { borderLeftWidth: 4, borderLeftColor: theme.primary },
        ]}
      >
        <View style={[styles.iconContainer, { backgroundColor: meta.bg }]}>
          <HugeiconsIcon icon={meta.icon} color={meta.color} size={20} />
        </View>
        <View style={styles.notiContent}>
          <View style={styles.notiHeader}>
            <Text style={[styles.notiTitle, { color: theme.text, fontWeight: item.unread ? "bold" : "600" }]}>
              {item.title}
            </Text>
            <Text style={[styles.notiTime, { color: theme.neutral500 }]}>{item.time}</Text>
          </View>
          <Text style={[styles.notiBody, { color: theme.textSecondary }]}>
            {item.body}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Notifications (सूचनाएं)</Text>
      </View>

      <FlatList
        data={MOCK_NOTIFICATIONS}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <HugeiconsIcon icon={Notification01Icon} color={theme.neutral500} size={48} />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              Abhi koi notifications nahi hain.
            </Text>
          </View>
        }
      />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing[4],
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: fontSize.h3,
    fontWeight: "bold",
  },
  listContent: {
    padding: spacing[4],
    paddingBottom: 40,
    gap: spacing[3],
  },
  notiCard: {
    flexDirection: "row",
    padding: spacing[3],
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing[3],
  },
  notiContent: {
    flex: 1,
  },
  notiHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  notiTitle: {
    fontSize: fontSize.body,
    flex: 1,
    marginRight: spacing[2],
  },
  notiTime: {
    fontSize: 10,
  },
  notiBody: {
    fontSize: fontSize.bodySm,
    lineHeight: 18,
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 80,
    gap: 12,
  },
  emptyText: {
    fontSize: fontSize.body,
  },
});
