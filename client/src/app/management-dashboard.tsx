import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  TextInput,
  ActivityIndicator,
  StyleSheet,
  Alert,
  Switch,
} from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import SafeScreen from "@/components/common/SafeScreen";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft01Icon,
  PlusSignIcon,
  Delete01Icon,
  CheckmarkCircle02Icon,
  CancelCircleIcon,
  Search01Icon,
  UserBlock01Icon,
} from "@hugeicons/core-free-icons";
import { fontSize, spacing, radius } from "@/constants/tokens";

type TabType = "news" | "citizen" | "users" | "polls" | "payouts";

export default function ManagementDashboard() {
  const theme = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  const isAdmin = user?.role === "admin" || user?.role === "superadmin";
  const isSuperAdmin = user?.role === "superadmin";

  if (!isAdmin) {
    return (
      <SafeScreen style={[styles.loadingContainer, { backgroundColor: theme.bg }]}>
        <Text style={{ color: theme.error, fontSize: fontSize.h3, fontWeight: "bold" }}>
          Permission Denied
        </Text>
        <Text style={{ color: theme.textSecondary, marginTop: 8 }}>
          Aapko is page ko access karne ki permission nahi hai.
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: theme.primary, marginTop: 20 }]}
        >
          <Text style={{ color: "#FFF", fontWeight: "bold" }}>Back</Text>
        </TouchableOpacity>
      </SafeScreen>
    );
  }

  const [activeTab, setActiveTab] = useState<TabType>("news");
  const [newsSearch, setNewsSearch] = useState("");
  const [usersSearch, setUsersSearch] = useState("");

  // Queries
  const { data: newsList, isLoading: isNewsLoading } = useQuery({
    queryKey: ["admin-news", newsSearch],
    queryFn: async () => {
      const res = await api.get("/admin/news/all-news", {
        params: { search: newsSearch || undefined },
      });
      return res.data.data || [];
    },
    enabled: activeTab === "news",
  });

  const { data: citizenPending, isLoading: isCitizenLoading } = useQuery({
    queryKey: ["admin-citizen-pending"],
    queryFn: async () => {
      const res = await api.get("/admin/citizen/pending");
      return res.data.data || [];
    },
    enabled: activeTab === "citizen",
  });

  const { data: usersList, isLoading: isUsersLoading } = useQuery({
    queryKey: ["admin-users", usersSearch],
    queryFn: async () => {
      const res = await api.get("/admin/users", {
        params: { search: usersSearch || undefined },
      });
      return res.data.data || [];
    },
    enabled: activeTab === "users",
  });

  const { data: pollsList, isLoading: isPollsLoading } = useQuery({
    queryKey: ["admin-polls"],
    queryFn: async () => {
      const res = await api.get("/admin/polls/all-polls");
      return res.data.data || [];
    },
    enabled: activeTab === "polls" && isSuperAdmin,
  });

  const { data: payoutsList, isLoading: isPayoutsLoading } = useQuery({
    queryKey: ["admin-payouts"],
    queryFn: async () => {
      const res = await api.get("/admin/wallet/pending");
      return res.data.data || [];
    },
    enabled: activeTab === "payouts" && isSuperAdmin,
  });

  // Mutations
  const togglePublishMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.put(`/admin/news/${id}/publish`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-news"] });
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });

  const toggleBreakingMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.put(`/admin/news/${id}/breaking`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-news"] });
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });

  const toggleFeaturedMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.put(`/admin/news/${id}/featured`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-news"] });
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });

  const deleteNewsMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/admin/news/${id}`);
    },
    onSuccess: () => {
      Alert.alert("Success", "News article deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-news"] });
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });

  const reviewCitizenMutation = useMutation({
    mutationFn: async ({ id, status, note }: { id: string; status: "approved" | "rejected"; note?: string }) => {
      await api.put(`/admin/citizen/submission/${id}/review`, { status, reviewNote: note });
    },
    onSuccess: () => {
      Alert.alert("Success", "Submission reviewed successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-citizen-pending"] });
      queryClient.invalidateQueries({ queryKey: ["my-submissions"] });
    },
  });

  const toggleBanMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.put(`/admin/users/${id}/ban`);
    },
    onSuccess: (res: any) => {
      Alert.alert("Success", res.data?.message || "User ban toggled successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });

  const deletePollMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/admin/polls/${id}`);
    },
    onSuccess: () => {
      Alert.alert("Success", "Poll deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-polls"] });
    },
  });

  const handlePayoutMutation = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: "approve" | "reject" }) => {
      await api.post(`/admin/wallet/${id}/${action}`);
    },
    onSuccess: (_, variables) => {
      Alert.alert("Success", `Payout withdrawal request successfully ${variables.action}d`);
      queryClient.invalidateQueries({ queryKey: ["admin-payouts"] });
    },
    onError: (err: any) => {
      Alert.alert("Error", err.response?.data?.message || "Payout review failed");
    },
  });

  const renderNewsItem = ({ item }: { item: any }) => (
    <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <View style={styles.cardHeader}>
        <Text style={[styles.cardTitle, { color: theme.text }]} numberOfLines={2}>
          {item.titleHindi || item.title}
        </Text>
        <Text style={{ fontSize: 11, color: theme.primary, fontWeight: "600" }}>
          {item.category?.toUpperCase()}
        </Text>
      </View>
      <Text style={{ fontSize: 12, color: theme.textSecondary, marginTop: 4 }}>
        👁️ Views: {item.views} | 📅 Created: {new Date(item.createdAt).toLocaleDateString()}
      </Text>

      <View style={styles.switchRowContainer}>
        <View style={styles.switchItem}>
          <Text style={[styles.switchLabel, { color: theme.text }]}>Publish</Text>
          <Switch
            value={item.isPublished}
            onValueChange={() => togglePublishMutation.mutate(item._id)}
          />
        </View>
        <View style={styles.switchItem}>
          <Text style={[styles.switchLabel, { color: theme.text }]}>Breaking</Text>
          <Switch
            value={item.isBreaking}
            onValueChange={() => toggleBreakingMutation.mutate(item._id)}
          />
        </View>
        <View style={styles.switchItem}>
          <Text style={[styles.switchLabel, { color: theme.text }]}>Featured</Text>
          <Switch
            value={item.isFeatured}
            onValueChange={() => toggleFeaturedMutation.mutate(item._id)}
          />
        </View>
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity
          onPress={() => router.push(`/manage-news?id=${item._id}` as any)}
          style={[styles.actionBtnText, { borderColor: theme.border }]}
        >
          <Text style={{ color: theme.primary, fontWeight: "600", fontSize: 12 }}>Edit (बदलें)</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            Alert.alert("Delete", "Are you sure you want to delete this news article?", [
              { text: "Cancel", style: "cancel" },
              { text: "Delete", style: "destructive", onPress: () => deleteNewsMutation.mutate(item._id) },
            ]);
          }}
          style={[styles.actionBtnText, { borderColor: theme.border }]}
        >
          <HugeiconsIcon icon={Delete01Icon} color={theme.error} size={16} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderCitizenItem = ({ item }: { item: any }) => (
    <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <Text style={[styles.cardTitle, { color: theme.text }]}>{item.title}</Text>
      <Text style={[styles.cardDesc, { color: theme.textSecondary }]}>{item.description}</Text>
      <Text style={{ fontSize: 11, color: theme.neutral500, marginTop: 4 }}>
        📍 Area: {item.location?.area || "Local"} | By: {item.submittedBy?.name || "Anonymous"}
      </Text>
      <View style={[styles.actionsRow, { marginTop: 12 }]}>
        <TouchableOpacity
          onPress={() => {
            Alert.alert("Publish Submissions", "Do you want to verify and publish this citizen tip?", [
              { text: "Cancel", style: "cancel" },
              { text: "Publish & Reward 75 Coins", onPress: () => reviewCitizenMutation.mutate({ id: item._id, status: "approved" }) },
            ]);
          }}
          style={[styles.actionBtnIcon, { backgroundColor: theme.success + "1A" }]}
        >
          <HugeiconsIcon icon={CheckmarkCircle02Icon} color={theme.success} size={18} />
          <Text style={{ color: theme.success, fontWeight: "600", fontSize: 12, marginLeft: 4 }}>Approve</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            Alert.prompt("Reject Tip", "Enter rejection note:", (text) => {
              if (text) {
                reviewCitizenMutation.mutate({ id: item._id, status: "rejected", note: text });
              }
            });
          }}
          style={[styles.actionBtnIcon, { backgroundColor: theme.error + "1A" }]}
        >
          <HugeiconsIcon icon={CancelCircleIcon} color={theme.error} size={18} />
          <Text style={{ color: theme.error, fontWeight: "600", fontSize: 12, marginLeft: 4 }}>Reject</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderUserItem = ({ item }: { item: any }) => (
    <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <View style={styles.cardHeader}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>{item.name}</Text>
        <Text style={{ fontSize: 11, color: theme.textSecondary }}>{item.role?.toUpperCase()}</Text>
      </View>
      <Text style={{ fontSize: 12, color: theme.textSecondary, marginTop: 2 }}>{item.email}</Text>
      <Text style={{ fontSize: 12, color: theme.neutral500, marginTop: 4 }}>
        🪙 Coins: {item.wallet?.coins || 0} | 🏆 XP: {item.points || 0}
      </Text>
      <View style={[styles.actionsRow, { justifyContent: "flex-end" }]}>
        <TouchableOpacity
          onPress={() => {
            const act = item.isBanned ? "unban" : "ban";
            Alert.alert(`${act.toUpperCase()} User`, `Are you sure you want to ${act} this user?`, [
              { text: "Cancel", style: "cancel" },
              { text: act.toUpperCase(), style: "destructive", onPress: () => toggleBanMutation.mutate(item._id) },
            ]);
          }}
          style={[
            styles.actionBtnIcon,
            { backgroundColor: item.isBanned ? theme.success + "1A" : theme.error + "1A" },
          ]}
        >
          <HugeiconsIcon icon={UserBlock01Icon} color={item.isBanned ? theme.success : theme.error} size={16} />
          <Text style={{ color: item.isBanned ? theme.success : theme.error, fontWeight: "600", fontSize: 12, marginLeft: 4 }}>
            {item.isBanned ? "Unban User" : "Ban User"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderPollItem = ({ item }: { item: any }) => (
    <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <Text style={[styles.cardTitle, { color: theme.text }]}>{item.questionHindi || item.question}</Text>
      <Text style={{ fontSize: 12, color: theme.textSecondary, marginTop: 4 }}>
        🗳️ Total Votes: {item.totalVotes} | Active: {item.isActive ? "Yes" : "No"}
      </Text>
      <View style={[styles.actionsRow, { justifyContent: "flex-end" }]}>
        <TouchableOpacity
          onPress={() => {
            Alert.alert("Delete Poll", "Are you sure you want to delete this poll?", [
              { text: "Cancel", style: "cancel" },
              { text: "Delete", style: "destructive", onPress: () => deletePollMutation.mutate(item._id) },
            ]);
          }}
          style={[styles.actionBtnIcon, { backgroundColor: theme.error + "1A" }]}
        >
          <HugeiconsIcon icon={Delete01Icon} color={theme.error} size={16} />
          <Text style={{ color: theme.error, fontWeight: "600", fontSize: 12, marginLeft: 4 }}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderPayoutItem = ({ item }: { item: any }) => (
    <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <View style={styles.cardHeader}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>{item.name}</Text>
        <Text style={{ fontSize: 16, color: theme.primary, fontWeight: "bold" }}>
          ₹{item.amount} INR
        </Text>
      </View>
      <Text style={{ fontSize: 12, color: theme.textSecondary, marginTop: 2 }}>
        🔑 UPI: {item.upi}
      </Text>
      <Text style={{ fontSize: 12, color: theme.neutral500, marginTop: 4 }}>
        🪙 Coins Deducted: {item.coins} | Status: {item.status?.toUpperCase()}
      </Text>
      <View style={[styles.actionsRow, { marginTop: 12 }]}>
        <TouchableOpacity
          onPress={() => handlePayoutMutation.mutate({ id: item._id, action: "approve" })}
          style={[styles.actionBtnIcon, { backgroundColor: theme.success + "1A" }]}
        >
          <HugeiconsIcon icon={CheckmarkCircle02Icon} color={theme.success} size={18} />
          <Text style={{ color: theme.success, fontWeight: "600", fontSize: 12, marginLeft: 4 }}>Approve Payout</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            Alert.prompt("Reject Payout", "Enter reason:", (text) => {
              if (text) {
                handlePayoutMutation.mutate({ id: item._id, action: "reject" });
              }
            });
          }}
          style={[styles.actionBtnIcon, { backgroundColor: theme.error + "1A" }]}
        >
          <HugeiconsIcon icon={CancelCircleIcon} color={theme.error} size={18} />
          <Text style={{ color: theme.error, fontWeight: "600", fontSize: 12, marginLeft: 4 }}>Reject Payout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const getActiveTabTitle = () => {
    switch (activeTab) {
      case "news":
        return "News Articles (ख़बरें)";
      case "citizen":
        return "Citizen Submissions (सिटीज़न ख़बरें)";
      case "users":
        return "User Management (यूज़र्स)";
      case "polls":
        return "Active Polls (ओपिनियन पोल्स)";
      case "payouts":
        return "UPI Payouts (पेंडिंग पेआउट्स)";
    }
  };

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <HugeiconsIcon icon={ArrowLeft01Icon} color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Management (प्रबंधन)</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Tabs list (Horizontal scroll if needed) */}
      <View style={[styles.tabBar, { borderBottomColor: theme.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TabButton name="news" label="News" active={activeTab === "news"} onPress={() => setActiveTab("news")} theme={theme} />
          <TabButton name="citizen" label="Citizen Tips" active={activeTab === "citizen"} onPress={() => setActiveTab("citizen")} theme={theme} />
          <TabButton name="users" label="Users" active={activeTab === "users"} onPress={() => setActiveTab("users")} theme={theme} />
          {isSuperAdmin && (
            <>
              <TabButton name="polls" label="Polls" active={activeTab === "polls"} onPress={() => setActiveTab("polls")} theme={theme} />
              <TabButton name="payouts" label="Payouts" active={activeTab === "payouts"} onPress={() => setActiveTab("payouts")} theme={theme} />
            </>
          )}
        </ScrollView>
      </View>

      {/* Content Header & Action Button */}
      <View style={styles.contentHeader}>
        <Text style={[styles.contentTitle, { color: theme.text }]}>
          {getActiveTabTitle()}
        </Text>

        {activeTab === "news" && (
          <TouchableOpacity
            style={[styles.floatingActionBtn, { backgroundColor: theme.primary }]}
            onPress={() => router.push("/manage-news" as any)}
          >
            <HugeiconsIcon icon={PlusSignIcon} color="#FFF" size={16} />
            <Text style={styles.floatingActionText}>Add News</Text>
          </TouchableOpacity>
        )}

        {activeTab === "polls" && isSuperAdmin && (
          <TouchableOpacity
            style={[styles.floatingActionBtn, { backgroundColor: theme.primary }]}
            onPress={() => router.push("/manage-poll" as any)}
          >
            <HugeiconsIcon icon={PlusSignIcon} color="#FFF" size={16} />
            <Text style={styles.floatingActionText}>Create Poll</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Search Bars */}
      {activeTab === "news" && (
        <View style={[styles.searchBarContainer, { borderColor: theme.border, backgroundColor: theme.bgCard }]}>
          <HugeiconsIcon icon={Search01Icon} color={theme.neutral500} size={18} />
          <TextInput
            placeholder="Search news..."
            placeholderTextColor={theme.neutral500}
            value={newsSearch}
            onChangeText={setNewsSearch}
            style={[styles.searchInput, { color: theme.text }]}
          />
        </View>
      )}

      {activeTab === "users" && (
        <View style={[styles.searchBarContainer, { borderColor: theme.border, backgroundColor: theme.bgCard }]}>
          <HugeiconsIcon icon={Search01Icon} color={theme.neutral500} size={18} />
          <TextInput
            placeholder="Search users by name/email..."
            placeholderTextColor={theme.neutral500}
            value={usersSearch}
            onChangeText={setUsersSearch}
            style={[styles.searchInput, { color: theme.text }]}
          />
        </View>
      )}

      {/* Data lists */}
      {activeTab === "news" && (
        isNewsLoading ? (
          <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            data={newsList}
            renderItem={renderNewsItem}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={<EmptyList text="No news articles found." theme={theme} />}
          />
        )
      )}

      {activeTab === "citizen" && (
        isCitizenLoading ? (
          <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            data={citizenPending}
            renderItem={renderCitizenItem}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={<EmptyList text="No pending citizen submissions." theme={theme} />}
          />
        )
      )}

      {activeTab === "users" && (
        isUsersLoading ? (
          <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            data={usersList}
            renderItem={renderUserItem}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={<EmptyList text="No users found." theme={theme} />}
          />
        )
      )}

      {activeTab === "polls" && isSuperAdmin && (
        isPollsLoading ? (
          <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            data={pollsList}
            renderItem={renderPollItem}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={<EmptyList text="No opinion polls found." theme={theme} />}
          />
        )
      )}

      {activeTab === "payouts" && isSuperAdmin && (
        isPayoutsLoading ? (
          <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            data={payoutsList}
            renderItem={renderPayoutItem}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={<EmptyList text="No pending payouts requests." theme={theme} />}
          />
        )
      )}
    </SafeScreen>
  );
}

// Helpers
interface TabButtonProps {
  name: TabType;
  label: string;
  active: boolean;
  onPress: () => void;
  theme: any;
}

function TabButton({ label, active, onPress, theme }: TabButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.tabBtn,
        active && { borderBottomColor: theme.primary, borderBottomWidth: 3 },
      ]}
    >
      <Text
        style={[
          styles.tabText,
          { color: active ? theme.primary : theme.textSecondary },
          active && { fontWeight: "bold" },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function EmptyList({ text, theme }: { text: string; theme: any }) {
  return (
    <View style={styles.emptyContainer}>
      <Text style={{ color: theme.textSecondary, fontSize: fontSize.body, fontStyle: "italic" }}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  backBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: radius.md,
  },
  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: fontSize.h4,
    fontWeight: "bold",
  },
  tabBar: {
    flexDirection: "row",
    borderBottomWidth: 1,
    paddingHorizontal: spacing[2],
  },
  tabBtn: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  tabText: {
    fontSize: fontSize.body,
  },
  contentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing[4],
    marginTop: spacing[4],
    marginBottom: spacing[2],
  },
  contentTitle: {
    fontSize: fontSize.bodyLg,
    fontWeight: "bold",
    flex: 1,
    marginRight: 8,
  },
  floatingActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radius.full,
  },
  floatingActionText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "bold",
    marginLeft: 4,
  },
  searchBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    marginHorizontal: spacing[4],
    marginVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: radius.md,
    height: 40,
  },
  searchInput: {
    flex: 1,
    marginLeft: spacing[2],
    fontSize: fontSize.body,
    paddingVertical: 4,
  },
  listContent: {
    padding: spacing[4],
    paddingBottom: 40,
    gap: spacing[4],
  },
  card: {
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  cardTitle: {
    fontSize: fontSize.body,
    fontWeight: "bold",
    flex: 1,
    marginRight: 8,
  },
  cardDesc: {
    fontSize: fontSize.bodySm,
    marginTop: 6,
    lineHeight: 18,
  },
  switchRowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing[3],
    paddingTop: spacing[2],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(0,0,0,0.1)",
  },
  switchItem: {
    alignItems: "center",
    gap: 4,
  },
  switchLabel: {
    fontSize: 10,
    fontWeight: "600",
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing[4],
    gap: 12,
  },
  actionBtnText: {
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  actionBtnIcon: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    flex: 1,
  },
  emptyContainer: {
    padding: spacing[5],
    alignItems: "center",
    marginTop: 20,
  },
});
