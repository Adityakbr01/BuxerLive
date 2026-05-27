import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
  Share,
} from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import * as Clipboard from "expo-clipboard";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft01Icon,
  Copy01Icon,
  Share01Icon,
} from "@hugeicons/core-free-icons";
import SafeScreen from "@/components/common/SafeScreen";
import { fontSize, spacing, radius } from "@/constants/tokens";

export default function ReferScreen() {
  const theme = useTheme();
  const router = useRouter();

  // Fetch referral stats
  const { data: stats, isLoading: isStatsLoading } = useQuery({
    queryKey: ["referral-stats"],
    queryFn: async () => {
      const res = await api.get("/referral/stats");
      return res.data.data;
    },
  });

  // Fetch referral history
  const { data: history, isLoading: isHistoryLoading } = useQuery({
    queryKey: ["referral-history"],
    queryFn: async () => {
      const res = await api.get("/referral/history");
      return res.data.data || [];
    },
  });

  // Fetch leaderboard
  const { data: leaderboard, isLoading: isLeaderboardLoading } = useQuery({
    queryKey: ["referral-leaderboard"],
    queryFn: async () => {
      const res = await api.get("/referral/leaderboard");
      return res.data.data || [];
    },
  });

  const myCode = stats?.code || "BUXARLIVE";

  const handleCopyCode = async () => {
    await Clipboard.setStringAsync(myCode);
    Alert.alert("Copied!", "Referral code copied to clipboard.");
  };

  const handleShareInvite = async () => {
    const inviteMessage = `🔴 *BuxarLive* — Buxar ki Dhadkan! 

Buxar zile ka pehla AI local news platform download karo aur reward kamao. 
Join karte hi paayein *20 Buxar Coins* bilkul free! 

👉 Download link: https://buxarlive.in/news
👉 Mera Referral Code enter karein: *${myCode}*

Khabar padhein aur reward kamaayein! 🪙`;

    try {
      await Share.share({
        message: inviteMessage,
      });
    } catch (err: any) {
      console.error("Failed to share referral:", err);
    }
  };

  const totalReferred = stats?.totalReferrals || 0;
  const totalEarned = stats?.totalEarned || 0;

  // Milestone Progress
  const getNextMilestone = (refs = 0) => {
    if (refs < 1) return 1;
    if (refs < 5) return 5;
    if (refs < 25) return 25;
    if (refs < 100) return 100;
    return 200;
  };

  const nextMilestone = getNextMilestone(totalReferred);
  const milestoneProgress = Math.min(100, Math.round((totalReferred / nextMilestone) * 100));

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <HugeiconsIcon icon={ArrowLeft01Icon} color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Refer & Earn</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Banner Card */}
        <View style={[styles.bannerCard, { backgroundColor: theme.primary }]}>
          <Text style={styles.bannerHeading}>Dosto ko bulao, coins kamao! 👥</Text>
          <Text style={styles.bannerSubtext}>
            Invites se joined har dost par paayein 50 coins (₹5)। Aur unhe milenge 20 coins (₹2) signup par.
          </Text>

          {/* Code Row */}
          <View style={styles.codeContainer}>
            <Text style={styles.codeLabel}>Aapka Referral Code:</Text>
            <View style={[styles.codeRow, { backgroundColor: theme.bgCard }]}>
              <Text style={[styles.codeText, { color: theme.text }]}>{myCode}</Text>
              <TouchableOpacity onPress={handleCopyCode} style={styles.copyBtn}>
                <HugeiconsIcon icon={Copy01Icon} color={theme.primary} size={20} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Share Button */}
        <TouchableOpacity
          style={[styles.shareBtn, { backgroundColor: theme.success }]}
          onPress={handleShareInvite}
        >
          <HugeiconsIcon icon={Share01Icon} color="#FFF" size={20} />
          <Text style={styles.shareBtnText}>WhatsApp par invite bhejein</Text>
        </TouchableOpacity>

        {/* Stats Summary */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
            <Text style={[styles.statNum, { color: theme.primary }]}>
              {isStatsLoading ? "..." : totalReferred}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Referred Friends</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
            <Text style={[styles.statNum, { color: theme.primary }]}>
              {isStatsLoading ? "..." : `🪙 ${totalEarned}`}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Coins Earned</Text>
          </View>
        </View>

        {/* Milestone Progress bar */}
        <View style={[styles.milestoneSection, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
          <View style={styles.milestoneHeader}>
            <Text style={[styles.milestoneTitle, { color: theme.text }]}>Milestone Progress</Text>
            <Text style={[styles.milestoneText, { color: theme.primary }]}>
              {totalReferred} / {nextMilestone} Refers
            </Text>
          </View>
          <View style={[styles.progressBarBg, { backgroundColor: theme.bgSurface }]}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${milestoneProgress}%`, backgroundColor: theme.primary },
              ]}
            />
          </View>
          <Text style={[styles.milestoneHelp, { color: theme.textSecondary }]}>
            {nextMilestone - totalReferred} more invites to unlock next milestone reward!
          </Text>
        </View>

        {/* Referred list */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Invited Friends</Text>
        {isHistoryLoading ? (
          <ActivityIndicator color={theme.primary} />
        ) : history?.length > 0 ? (
          history.map((tx: any) => {
            const friend = tx.referred;
            if (!friend) return null;
            return (
              <View
                key={tx._id}
                style={[styles.friendItem, { borderBottomColor: theme.border }]}
              >
                <View>
                  <Text style={[styles.friendName, { color: theme.text }]}>{friend.name}</Text>
                  <Text style={[styles.friendEmail, { color: theme.textSecondary }]}>
                    Joined: {new Date(tx.createdAt).toLocaleDateString("en-IN")}
                  </Text>
                </View>
                <Text style={[styles.friendCoins, { color: theme.success }]}>+50 Coins</Text>
              </View>
            );
          })
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              Abhi aapne kisi ko invite nahi kiya hai. Apne referral code se dosto ko join karayein!
            </Text>
          </View>
        )}

        {/* Referral Leaderboard */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>🏆 Top Referrers</Text>
        {isLeaderboardLoading ? (
          <ActivityIndicator color={theme.primary} />
        ) : leaderboard?.length > 0 ? (
          leaderboard.map((userObj: any, idx: number) => (
            <View
              key={userObj._id}
              style={[styles.leaderboardItem, { borderBottomColor: theme.border }]}
            >
              <View style={styles.leaderboardLeft}>
                <Text style={[styles.leaderboardRank, { color: theme.text }]}>
                  {idx + 1}.
                </Text>
                <Text style={[styles.leaderboardName, { color: theme.text }]}>
                  {userObj.name}
                </Text>
              </View>
              <Text style={[styles.leaderboardCount, { color: theme.primary }]}>
                {userObj.referral?.totalReferrals || 0} Invites
              </Text>
            </View>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              Koi data available nahi hai.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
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
  scrollContent: {
    padding: spacing[4],
  },
  bannerCard: {
    padding: spacing[4],
    borderRadius: radius.lg,
    marginBottom: spacing[4],
  },
  bannerHeading: {
    color: "#FFFFFF",
    fontSize: fontSize.h4,
    fontWeight: "bold",
  },
  bannerSubtext: {
    color: "rgba(255,255,255,0.9)",
    fontSize: fontSize.bodySm,
    marginTop: 8,
    lineHeight: 18,
  },
  codeContainer: {
    marginTop: spacing[4],
  },
  codeLabel: {
    color: "#FFFFFFCC",
    fontSize: fontSize.caption,
    fontWeight: "600",
    marginBottom: 6,
  },
  codeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    height: 48,
    borderRadius: radius.md,
  },
  codeText: {
    fontSize: fontSize.h4,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  copyBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  shareBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 48,
    borderRadius: radius.md,
    marginBottom: spacing[4],
  },
  shareBtnText: {
    color: "#FFFFFF",
    fontSize: fontSize.body,
    fontWeight: "bold",
    marginLeft: 8,
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing[4],
  },
  statCard: {
    width: "48%",
    padding: spacing[3],
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: "center",
  },
  statNum: {
    fontSize: fontSize.h4,
    fontWeight: "bold",
  },
  statLabel: {
    fontSize: fontSize.tiny,
    marginTop: 4,
  },
  milestoneSection: {
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing[4],
  },
  milestoneHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  milestoneTitle: {
    fontSize: fontSize.body,
    fontWeight: "bold",
  },
  milestoneText: {
    fontSize: fontSize.caption,
    fontWeight: "600",
  },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    marginVertical: spacing[2],
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  milestoneHelp: {
    fontSize: fontSize.tiny,
  },
  sectionTitle: {
    fontSize: fontSize.bodyLg,
    fontWeight: "bold",
    marginTop: spacing[4],
    marginBottom: spacing[2],
  },
  friendItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
  },
  friendName: {
    fontSize: fontSize.body,
    fontWeight: "600",
  },
  friendEmail: {
    fontSize: fontSize.tiny,
    marginTop: 1,
  },
  friendCoins: {
    fontSize: fontSize.body,
    fontWeight: "bold",
  },
  leaderboardItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
  },
  leaderboardLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  leaderboardRank: {
    fontSize: fontSize.body,
    fontWeight: "bold",
    marginRight: 6,
    width: 20,
  },
  leaderboardName: {
    fontSize: fontSize.body,
    fontWeight: "500",
  },
  leaderboardCount: {
    fontSize: fontSize.body,
    fontWeight: "bold",
  },
  emptyContainer: {
    padding: spacing[5],
    alignItems: "center",
  },
  emptyText: {
    fontSize: fontSize.bodySm,
    textAlign: "center",
  },
});
