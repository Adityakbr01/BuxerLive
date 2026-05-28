import { StyleSheet } from "react-native";
import { fontSize, spacing, radius } from "@/constants/tokens";

export const nStyles = StyleSheet.create({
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
  listContent: {
    padding: spacing[4],
    paddingBottom: 40,
  },
  notiCard: {
    flexDirection: "row",
    padding: spacing[3],
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
    marginBottom: spacing[3],
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing[3],
  },
  notiContent: {
    flex: 1,
  },
  notiHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  notiTitle: {
    fontSize: fontSize.body,
    flex: 1,
    marginRight: spacing[2],
  },
  notiTime: {
    fontSize: 10,
  },
  notiBody: {
    fontSize: fontSize.bodySm,
    lineHeight: 18,
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 80,
  },
  emptyText: {
    fontSize: fontSize.body,
  },
});
