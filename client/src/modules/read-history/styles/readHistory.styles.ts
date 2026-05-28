import { StyleSheet } from "react-native";
import { fontSize, spacing } from "@/constants/tokens";

export const hStyles = StyleSheet.create({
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
  clearBtn: {
    paddingHorizontal: spacing[2],
  },
  scrollContent: {
    padding: spacing[4],
  },
  readAtText: {
    fontSize: fontSize.tiny,
    fontWeight: "600",
    marginBottom: 4,
    marginTop: spacing[2],
  },
  emptyContainer: {
    padding: spacing[5],
    alignItems: "center",
    marginTop: 40,
  },
  emptyText: {
    fontSize: fontSize.bodySm,
    textAlign: "center",
  },
});
