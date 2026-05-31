import { StyleSheet } from "react-native";
import { fontSize, spacing, radius } from "@/constants/tokens";

export const pStyles = StyleSheet.create({
  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    borderBottomWidth: 1,
  },
  backButton: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: fontSize.h4, fontWeight: "bold" },
  scrollContent: { padding: spacing[4] },
  formCard: { padding: spacing[4], borderRadius: radius.lg, borderWidth: 1, marginBottom: 20 },
  inputField: { marginBottom: spacing[4] },
  label: { fontSize: fontSize.caption, fontWeight: "600", marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: radius.md, height: 40, paddingHorizontal: spacing[3], fontSize: fontSize.body },
  inputRow: { flexDirection: "row", gap: spacing[3], marginBottom: spacing[4] },
  halfField: { flex: 1 },
  toggleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing[4], paddingVertical: spacing[2], borderTopWidth: 1, borderBottomWidth: 1 },
  optionsHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: spacing[2], marginBottom: spacing[4] },
  addBtn: { flexDirection: "row", alignItems: "center", paddingVertical: 4, paddingHorizontal: 8, borderRadius: radius.sm },
  optionContainer: { borderWidth: 1, borderRadius: radius.md, padding: spacing[3], marginBottom: spacing[4] },
  optionHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  createBtn: { height: 48, borderRadius: radius.md, alignItems: "center", justifyContent: "center", marginTop: spacing[4] },
  createBtnText: { color: "#FFFFFF", fontSize: fontSize.body, fontWeight: "bold" },
});
