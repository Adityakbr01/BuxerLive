import { StyleSheet } from "react-native";
import { fontSize, spacing, radius } from "@/constants/tokens";

export const submissionListStyles = StyleSheet.create({
  sectionTitle: {
    fontSize: fontSize.bodyLg,
    fontWeight: "bold",
    marginTop: spacing[4],
    marginBottom: spacing[2],
  },
  subItem: {
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing[3],
  },
  subItemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  subTitle: {
    fontSize: fontSize.body,
    fontWeight: "bold",
    flex: 1,
    marginRight: 10,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.sm,
  },
  statusText: {
    fontSize: 8,
    fontWeight: "bold",
  },
  subDesc: {
    fontSize: fontSize.bodySm,
    marginVertical: 6,
    lineHeight: 18,
  },
  subDate: {
    fontSize: fontSize.tiny,
  },
  noteContainer: {
    padding: spacing[2],
    borderRadius: radius.sm,
    marginTop: 8,
  },
  noteText: {
    fontSize: fontSize.tiny,
    fontStyle: "italic",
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
