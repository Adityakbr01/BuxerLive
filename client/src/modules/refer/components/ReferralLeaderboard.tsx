import React from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { useTheme } from "@/lib/theme";
import { rStyles } from "../styles/refer.styles";

interface ReferralLeaderboardProps {
  leaderboard: any[];
  isLoading: boolean;
}

export default function ReferralLeaderboard({ leaderboard, isLoading }: ReferralLeaderboardProps) {
  const theme = useTheme();

  return (
    <>
      <Text style={[rStyles.sectionTitle, { color: theme.text }]}>🏆 Top Referrers</Text>
      {isLoading ? (
        <ActivityIndicator color={theme.primary} />
      ) : leaderboard?.length > 0 ? (
        leaderboard.map((userObj: any, idx: number) => (
          <View key={userObj._id} style={[rStyles.leaderboardItem, { borderBottomColor: theme.border }]}>
            <View style={rStyles.leaderboardLeft}>
              <Text style={[rStyles.leaderboardRank, { color: theme.text }]}>{idx + 1}.</Text>
              <Text style={[rStyles.leaderboardName, { color: theme.text }]}>{userObj.name}</Text>
            </View>
            <Text style={[rStyles.leaderboardCount, { color: theme.primary }]}>
              {userObj.referral?.totalReferrals || 0} Invites
            </Text>
          </View>
        ))
      ) : (
        <View style={rStyles.emptyContainer}>
          <Text style={[rStyles.emptyText, { color: theme.textSecondary }]}>
            Koi data available nahi hai.
          </Text>
        </View>
      )}
    </>
  );
}
