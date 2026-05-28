import { StyleSheet } from "react-native";
import { fontSize, spacing, radius } from "@/constants/tokens";

export const screenStyles = StyleSheet.create({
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
    flex: 1,
    textAlign: "center",
  },
  scrollContent: {
    padding: spacing[4],
  },
  infoBanner: {
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing[4],
  },
  infoTitle: {
    fontSize: fontSize.bodyLg,
    fontWeight: "bold",
  },
  infoText: {
    fontSize: fontSize.bodySm,
    marginTop: 6,
    lineHeight: 18,
  },
});
