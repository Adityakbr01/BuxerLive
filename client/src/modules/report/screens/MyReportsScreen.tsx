import React, { useState } from "react";
import { View, Text, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import SafeScreen from "@/components/common/SafeScreen";
import { spacing } from "@/constants/tokens";
import { rStyles } from "../styles/report.styles";
import { useMyReports, useFollowingReports } from "../hooks/report.hooks";
import ReportCard from "../components/ReportCard";
import type { ReportListItem } from "../api/types";

type Tab = "mine" | "following";

export default function MyReportsScreen() {
  const theme = useTheme();
  const [tab, setTab] = useState<Tab>("mine");
  const { data: myData, isLoading: myLoading, refetch: refetchMy } = useMyReports();
  const { data: followingData, isLoading: followingLoading, refetch: refetchFollowing } = useFollowingReports();

  const myReports: ReportListItem[] = myData?.data || [];
  const following: ReportListItem[] = followingData || [];

  const data = tab === "mine" ? myReports : following;
  const loading = tab === "mine" ? myLoading : followingLoading;
  const refetch = tab === "mine" ? refetchMy : refetchFollowing;

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={[rStyles.header, { backgroundColor: theme.bg }]}>
        <Text style={[rStyles.title, { color: theme.text }]}>My Reports</Text>
      </View>

      <View style={[rStyles.row, { paddingHorizontal: spacing[4], gap: spacing[2], marginBottom: spacing[3] }]}>
        <TouchableOpacity
          style={{
            flex: 1, paddingVertical: spacing[2], borderRadius: 999, alignItems: "center",
            backgroundColor: tab === "mine" ? theme.primary : theme.bgSurface,
            borderWidth: 1, borderColor: tab === "mine" ? theme.primary : theme.border,
          }}
          onPress={() => setTab("mine")}
        >
          <Text style={{ fontSize: 13, fontWeight: "600", color: tab === "mine" ? "#fff" : theme.text }}>My Reports</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            flex: 1, paddingVertical: spacing[2], borderRadius: 999, alignItems: "center",
            backgroundColor: tab === "following" ? theme.primary : theme.bgSurface,
            borderWidth: 1, borderColor: tab === "following" ? theme.primary : theme.border,
          }}
          onPress={() => setTab("following")}
        >
          <Text style={{ fontSize: 13, fontWeight: "600", color: tab === "following" ? "#fff" : theme.text }}>Following</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => <ReportCard item={item} />}
        contentContainerStyle={rStyles.list}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} tintColor={theme.primary} />}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator style={{ padding: spacing[12] }} size="large" color={theme.primary} />
          ) : (
            <View style={rStyles.emptyState}>
              <Ionicons name="document-text-outline" size={48} color={theme.neutral300} />
              <Text style={[rStyles.emptyStateText, { color: theme.textSecondary }]}>
                {tab === "mine" ? "You haven't created any reports yet" : "You aren't following any reports"}
              </Text>
            </View>
          )
        }
      />
    </SafeScreen>
  );
}
