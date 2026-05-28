import React from "react";
import {
  View,
  Text,
  ActivityIndicator,
} from "react-native";
import { useTheme } from "@/lib/theme";
import { submissionListStyles as s } from "../styles/citizenSubmissionList.styles";

interface CitizenSubmissionListProps {
  submissions: any[];
  isLoading: boolean;
}

function getStatusStyle(status: string, theme: any) {
  switch (status) {
    case "approved":
    case "published":
      return { color: theme.success, bg: theme.success + "20" };
    case "rejected":
      return { color: theme.error, bg: theme.error + "20" };
    default:
      return { color: theme.warning, bg: theme.warning + "20" };
  }
}

export default function CitizenSubmissionList({
  submissions,
  isLoading,
}: CitizenSubmissionListProps) {
  const theme = useTheme();

  return (
    <>
      <Text style={[s.sectionTitle, { color: theme.text }]}>
        Aapki Bheji Gayi Khabarein
      </Text>

      {isLoading ? (
        <ActivityIndicator color={theme.primary} />
      ) : submissions?.length > 0 ? (
        submissions.map((sub: any) => {
          const stStyle = getStatusStyle(sub.status, theme);
          return (
            <View
              key={sub._id}
              style={[s.subItem, { backgroundColor: theme.bgCard, borderColor: theme.border }]}
            >
              <View style={s.subItemHeader}>
                <Text style={[s.subTitle, { color: theme.text }]} numberOfLines={1}>
                  {sub.title}
                </Text>
                <View style={[s.statusBadge, { backgroundColor: stStyle.bg }]}>
                  <Text style={[s.statusText, { color: stStyle.color }]}>
                    {sub.status.toUpperCase()}
                  </Text>
                </View>
              </View>
              <Text style={[s.subDesc, { color: theme.textSecondary }]} numberOfLines={2}>
                {sub.description}
              </Text>
              <Text style={[s.subDate, { color: theme.neutral500 }]}>
                Submitted: {new Date(sub.createdAt).toLocaleDateString("en-IN")}
              </Text>
              {sub.reviewNote && (
                <View style={[s.noteContainer, { backgroundColor: theme.bgSurface }]}>
                  <Text style={[s.noteText, { color: theme.textSecondary }]}>
                    Feedback: {sub.reviewNote}
                  </Text>
                </View>
              )}
            </View>
          );
        })
      ) : (
        <View style={s.emptyContainer}>
          <Text style={[s.emptyText, { color: theme.textSecondary }]}>
            Aapne abhi koi news tip submit nahi ki hai.
          </Text>
        </View>
      )}
    </>
  );
}
