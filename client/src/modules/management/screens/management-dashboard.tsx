import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import { Ionicons } from "@expo/vector-icons";
import SafeScreen from "@/components/common/SafeScreen";
import { useAuthStore } from "@/store/authStore";
import { mStyles } from "../styles/management.styles";
import PermissionDenied from "../components/PermissionDenied";
import TabBar from "../components/TabBar";
import NewsPanel from "../components/NewsPanel";
import CitizenPanel from "../components/CitizenPanel";
import UsersPanel from "../components/UsersPanel";
import PollsPanel from "../components/PollsPanel";
import PayoutsPanel from "../components/PayoutsPanel";

type TabType = "news" | "citizen" | "users" | "polls" | "payouts";

const ALL_TABS: { key: TabType; label: string }[] = [
  { key: "news", label: "News" },
  { key: "citizen", label: "Citizen Tips" },
  { key: "users", label: "Users" },
];

const SUPER_TABS: { key: TabType; label: string }[] = [
  { key: "polls", label: "Polls" },
  { key: "payouts", label: "Payouts" },
];

const TAB_TITLES: Record<TabType, string> = {
  news: "News Articles (ख़बरें)",
  citizen: "Citizen Submissions (सिटीज़न ख़बरें)",
  users: "User Management (यूज़र्स)",
  polls: "Active Polls (ओपिनियन पोल्स)",
  payouts: "UPI Payouts (पेंडिंग पेआउट्स)",
};

export default function ManagementDashboard() {
  const theme = useTheme();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const isAdmin = user?.role === "admin" || user?.role === "superadmin";
  const isSuperAdmin = user?.role === "superadmin";

  if (!isAdmin) {
    return <PermissionDenied />;
  }

  const [activeTab, setActiveTab] = useState<TabType>("news");
  const [newsSearch, setNewsSearch] = useState("");
  const [usersSearch, setUsersSearch] = useState("");

  const tabs = isSuperAdmin ? [...ALL_TABS, ...SUPER_TABS] : ALL_TABS;

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={[mStyles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={mStyles.backButton}>
          <Ionicons name="arrow-back" color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={[mStyles.headerTitle, { color: theme.text }]}>Management (प्रबंधन)</Text>
        <View style={{ width: 40 }} />
      </View>

      <TabBar tabs={tabs} activeTab={activeTab} onTabChange={(k) => setActiveTab(k as TabType)} theme={theme} />

      <View style={mStyles.contentHeader}>
        <Text style={[mStyles.contentTitle, { color: theme.text }]}>
          {TAB_TITLES[activeTab]}
        </Text>

        {activeTab === "news" && (
          <TouchableOpacity
            style={[mStyles.floatingActionBtn, { backgroundColor: theme.primary }]}
            onPress={() => router.push("/manage-news" as any)}
          >
            <Ionicons name="add" color="#FFF" size={16} />
            <Text style={mStyles.floatingActionText}>Add News</Text>
          </TouchableOpacity>
        )}

        {activeTab === "polls" && isSuperAdmin && (
          <TouchableOpacity
            style={[mStyles.floatingActionBtn, { backgroundColor: theme.primary }]}
            onPress={() => router.push("/manage-poll" as any)}
          >
            <Ionicons name="add" color="#FFF" size={16} />
            <Text style={mStyles.floatingActionText}>Create Poll</Text>
          </TouchableOpacity>
        )}
      </View>

      {activeTab === "news" && (
        <View style={[mStyles.searchBarContainer, { borderColor: theme.border, backgroundColor: theme.bgCard }]}>
          <Ionicons name="search" color={theme.neutral500} size={18} />
          <TextInput
            placeholder="Search news..."
            placeholderTextColor={theme.neutral500}
            value={newsSearch}
            onChangeText={setNewsSearch}
            style={[mStyles.searchInput, { color: theme.text }]}
          />
        </View>
      )}

      {activeTab === "users" && (
        <View style={[mStyles.searchBarContainer, { borderColor: theme.border, backgroundColor: theme.bgCard }]}>
          <Ionicons name="search" color={theme.neutral500} size={18} />
          <TextInput
            placeholder="Search users by name/email..."
            placeholderTextColor={theme.neutral500}
            value={usersSearch}
            onChangeText={setUsersSearch}
            style={[mStyles.searchInput, { color: theme.text }]}
          />
        </View>
      )}

      {activeTab === "news" && <NewsPanel search={newsSearch} onSearchChange={setNewsSearch} />}
      {activeTab === "citizen" && <CitizenPanel />}
      {activeTab === "users" && <UsersPanel search={usersSearch} onSearchChange={setUsersSearch} />}
      {activeTab === "polls" && isSuperAdmin && <PollsPanel />}
      {activeTab === "payouts" && isSuperAdmin && <PayoutsPanel />}
    </SafeScreen>
  );
}
