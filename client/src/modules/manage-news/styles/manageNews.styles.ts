import { StyleSheet } from "react-native";
import { fontSize, spacing, radius } from "@/constants/tokens";

export const mStyles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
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
  scrollContent: {
    padding: spacing[4],
  },
  formCard: {
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: 20,
  },
  inputField: {
    marginBottom: spacing[4],
  },
  label: {
    fontSize: fontSize.caption,
    fontWeight: "600",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    height: 40,
    paddingHorizontal: spacing[3],
    fontSize: fontSize.body,
  },
  textArea: {
    height: 120,
    paddingTop: 8,
  },
  categoryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 4,
  },
  catChip: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing[3],
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  catChipText: {
    fontSize: fontSize.caption,
    fontWeight: "600",
  },
  switchesBlock: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(0,0,0,0.15)",
    paddingTop: spacing[4],
    marginBottom: spacing[4],
  },
  switchItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing[4],
  },
  switchLabel: {
    fontSize: fontSize.body,
    fontWeight: "bold",
  },
  saveBtn: {
    height: 48,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing[4],
  },
  saveBtnText: {
    color: "#FFFFFF",
    fontSize: fontSize.body,
    fontWeight: "bold",
  },
  imagePreviewWrapper: {
    position: "relative",
    marginBottom: spacing[2],
  },
  imagePreview: {
    width: "100%",
    height: 180,
    borderRadius: radius.md,
    resizeMode: "cover",
  },
  imageRemoveBtn: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 12,
  },
  imageUploadBtn: {
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[6],
    borderStyle: "dashed",
  },
  imageUploadText: {
    fontSize: fontSize.body,
    fontWeight: "600",
  },
});
