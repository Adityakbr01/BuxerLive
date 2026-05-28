import { StyleSheet, Dimensions } from "react-native";
import { fontSize, spacing, radius } from "@/constants/tokens";

const { width } = Dimensions.get("window");
export const CARD_WIDTH = (width - spacing[4] * 3) / 2;

export const screenStyles = StyleSheet.create({
  header: {
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing[4],
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: fontSize.h3,
    fontWeight: "bold",
  },
  scrollContent: {
    padding: spacing[4],
    paddingBottom: 40,
  },
  subtitle: {
    fontSize: fontSize.bodySm,
    textAlign: "center",
    marginBottom: spacing[4],
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: spacing[4],
  },
});
