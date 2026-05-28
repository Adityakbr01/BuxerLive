import React from "react";
import { View, Text } from "react-native";
import { useTheme } from "@/lib/theme";
import { rStyles } from "../styles/refer.styles";

interface MilestoneProgressProps {
  totalReferred: number;
}

function getNextMilestone(refs: number) {
  if (refs < 1) return 1;
  if (refs < 5) return 5;
  if (refs < 25) return 25;
  if (refs < 100) return 100;
  return 200;
}

export default function MilestoneProgress({ totalReferred }: MilestoneProgressProps) {
  const theme = useTheme();
  const nextMilestone = getNextMilestone(totalReferred);
  const milestoneProgress = Math.min(100, Math.round((totalReferred / nextMilestone) * 100));

  return (
    <View style={[rStyles.milestoneSection, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <View style={rStyles.milestoneHeader}>
        <Text style={[rStyles.milestoneTitle, { color: theme.text }]}>Milestone Progress</Text>
        <Text style={[rStyles.milestoneText, { color: theme.primary }]}>
          {totalReferred} / {nextMilestone} Refers
        </Text>
      </View>
      <View style={[rStyles.progressBarBg, { backgroundColor: theme.bgSurface }]}>
        <View
          style={[
            rStyles.progressBarFill,
            { width: `${milestoneProgress}%`, backgroundColor: theme.primary },
          ]}
        />
      </View>
      <Text style={[rStyles.milestoneHelp, { color: theme.textSecondary }]}>
        {nextMilestone - totalReferred} more invites to unlock next milestone reward!
      </Text>
    </View>
  );
}
