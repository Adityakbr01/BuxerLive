import { StyleSheet } from "react-native";
import { fontSize, spacing, radius } from "@/constants/tokens";

export const wStyles = StyleSheet.create({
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
  balanceCardPlaceholder: {
    height: 150,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing[4],
  },
  balanceCard: {
    padding: spacing[4],
    borderRadius: radius.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    marginBottom: spacing[4],
  },
  balanceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  balanceLabel: {
    color: "rgba(255,255,255,0.8)",
    fontSize: fontSize.caption,
    fontWeight: "600",
  },
  coinsAmount: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "bold",
    marginVertical: 8,
  },
  inrAmount: {
    color: "#FFFFFFEE",
    fontSize: fontSize.bodyLg,
    fontWeight: "600",
  },
  ratesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.2)",
    paddingTop: 8,
    marginTop: 12,
  },
  ratesText: {
    color: "rgba(255,255,255,0.9)",
    fontSize: fontSize.caption,
    fontWeight: "500",
  },
  withdrawBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 48,
    borderRadius: radius.md,
    marginBottom: spacing[4],
  },
  withdrawBtnText: {
    color: "#FFFFFF",
    fontSize: fontSize.body,
    fontWeight: "bold",
    marginLeft: 8,
  },
  withdrawForm: {
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing[4],
  },
  formHeading: {
    fontSize: fontSize.bodyLg,
    fontWeight: "bold",
  },
  formSubtitle: {
    fontSize: fontSize.tiny,
    marginVertical: 4,
  },
  inputField: {
    marginTop: spacing[3],
  },
  inputLabel: {
    fontSize: fontSize.caption,
    fontWeight: "600",
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing[3],
    height: 40,
    fontSize: fontSize.body,
  },
  formActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: spacing[4],
  },
  formBtn: {
    height: 40,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    width: 90,
  },
  cancelBtn: {
    borderWidth: 1,
    marginRight: 10,
  },
  cancelBtnText: {
    fontWeight: "600",
    fontSize: fontSize.body,
  },
  submitBtn: {},
  submitBtnText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: fontSize.body,
  },
  sectionTitle: {
    fontSize: fontSize.bodyLg,
    fontWeight: "bold",
    marginTop: spacing[4],
    marginBottom: spacing[2],
  },
  txItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
  },
  txLeft: {
    flex: 1,
    paddingRight: 12,
  },
  txDesc: {
    fontSize: fontSize.body,
    fontWeight: "500",
  },
  txTime: {
    fontSize: fontSize.tiny,
    marginTop: 2,
  },
  txAmount: {
    fontSize: fontSize.bodyLg,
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
