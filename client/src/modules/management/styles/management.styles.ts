import { StyleSheet } from "react-native";
import { fontSize, spacing, radius } from "@/constants/tokens";

export const mStyles = StyleSheet.create({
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
  },
  card: {
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing[4],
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
  },
  switchLabel: {
    fontSize: 10,
    fontWeight: "600",
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing[4],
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
