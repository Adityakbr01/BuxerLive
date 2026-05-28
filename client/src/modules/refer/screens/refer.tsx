import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import { Ionicons } from "@expo/vector-icons";
import SafeScreen from "@/components/common/SafeScreen";
import { rStyles } from "../styles/refer.styles";
import { useReferralStats, useReferralHistory, useReferralLeaderboard } from "../hooks/refer.hooks";
import ReferBanner from "../components/ReferBanner";
import ShareButton from "../components/ShareButton";
import StatsSummary from "../components/StatsSummary";
import MilestoneProgress from "../components/MilestoneProgress";
import InvitedFriends from "../components/InvitedFriends";
import ReferralLeaderboard from "../components/ReferralLeaderboard";

export default function ReferScreen() {
  const theme = useTheme();
  const router = useRouter();

  const { data: stats, isLoading: isStatsLoading } = useReferralStats();
  const { data: history, isLoading: isHistoryLoading } = useReferralHistory();
  const { data: leaderboard, isLoading: isLeaderboardLoading } = useReferralLeaderboard();

  const myCode = stats?.code || "BUXARLIVE";
  const totalReferred = stats?.totalReferrals || 0;
  const totalEarned = stats?.totalEarned || 0;

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={[rStyles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={rStyles.backButton}>
          <Ionicons name="arrow-back" color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={[rStyles.headerTitle, { color: theme.text }]}>Refer & Earn</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={rStyles.scrollContent} showsVerticalScrollIndicator={false}>
        <ReferBanner code={myCode} />
        <ShareButton code={myCode} />
        <StatsSummary totalReferred={totalReferred} totalEarned={totalEarned} isLoading={isStatsLoading} />
        <MilestoneProgress totalReferred={totalReferred} />
        <InvitedFriends history={history} isLoading={isHistoryLoading} />
        <ReferralLeaderboard leaderboard={leaderboard} isLoading={isLeaderboardLoading} />
      </ScrollView>
    </SafeScreen>
  );
}
