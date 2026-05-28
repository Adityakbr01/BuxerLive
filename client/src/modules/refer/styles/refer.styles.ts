import { StyleSheet } from "react-native";
import { fontSize, spacing, radius } from "@/constants/tokens";

export const rStyles = StyleSheet.create({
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
