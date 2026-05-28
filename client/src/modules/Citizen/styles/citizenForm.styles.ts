import { StyleSheet } from "react-native";
import { fontSize, spacing, radius } from "@/constants/tokens";

export const citizenFormStyles = StyleSheet.create({
  formCard: {
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing[4],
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
    height: 100,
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
  mediaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  cameraBtn: {
    width: 80,
    height: 80,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  cameraText: {
    fontSize: 10,
    fontWeight: "600",
    marginTop: 4,
  },
  attachedImageContainer: {
    width: 80,
    height: 80,
    position: "relative",
  },
  attachedImage: {
    width: 80,
    height: 80,
    borderRadius: radius.md,
  },
  removeImageBtn: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: "rgba(0,0,0,0.6)",
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtn: {
    height: 48,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing[2],
  },
  submitBtnText: {
    color: "#FFFFFF",
    fontSize: fontSize.body,
    fontWeight: "bold",
  },
});
