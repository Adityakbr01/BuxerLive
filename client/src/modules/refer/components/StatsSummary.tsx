import React from "react";
import { View, Text } from "react-native";
import { useTheme } from "@/lib/theme";
import { rStyles } from "../styles/refer.styles";

interface StatsSummaryProps {
  totalReferred: number;
  totalEarned: number;
  isLoading: boolean;
}

export default function StatsSummary({ totalReferred, totalEarned, isLoading }: StatsSummaryProps) {
  const theme = useTheme();

  return (
    <View style={rStyles.statsGrid}>
      <View style={[rStyles.statCard, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
        <Text style={[rStyles.statNum, { color: theme.primary }]}>
          {isLoading ? "..." : totalReferred}
        </Text>
        <Text style={[rStyles.statLabel, { color: theme.textSecondary }]}>Referred Friends</Text>
      </View>
      <View style={[rStyles.statCard, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
        <Text style={[rStyles.statNum, { color: theme.primary }]}>
          {isLoading ? "..." : `🪙 ${totalEarned}`}
        </Text>
        <Text style={[rStyles.statLabel, { color: theme.textSecondary }]}>Coins Earned</Text>
      </View>
    </View>
  );
}
