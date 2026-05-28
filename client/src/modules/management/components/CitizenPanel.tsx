import React from "react";
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import { Alert } from "react-native";
import { mStyles } from "../styles/management.styles";
import { useCitizenPending, useReviewCitizenSubmission } from "../hooks/management.hooks";
import EmptyList from "./EmptyList";

export default function CitizenPanel() {
  const theme = useTheme();
  const { data: citizenPending, isLoading } = useCitizenPending();
  const reviewCitizen = useReviewCitizenSubmission();

  const renderItem = ({ item }: { item: any }) => (
    <View style={[mStyles.card, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <Text style={[mStyles.cardTitle, { color: theme.text }]}>{item.title}</Text>
      <Text style={[mStyles.cardDesc, { color: theme.textSecondary }]}>{item.description}</Text>
      <Text style={{ fontSize: 11, color: theme.neutral500, marginTop: 4 }}>
        📍 Area: {item.location?.area || "Local"} | By: {item.submittedBy?.name || "Anonymous"}
      </Text>
      <View style={[mStyles.actionsRow, { marginTop: 12, gap: 12 }]}>
        <TouchableOpacity
          onPress={() => {
            Alert.alert("Publish Submission", "Do you want to verify and publish this citizen tip?", [
              { text: "Cancel", style: "cancel" },
              {
                text: "Publish & Reward 75 Coins",
                onPress: () => reviewCitizen.mutate({ id: item._id, status: "approved" }),
              },
            ]);
          }}
          style={[mStyles.actionBtnIcon, { backgroundColor: theme.success + "1A" }]}
        >
          <Ionicons name="checkmark-circle" color={theme.success} size={18} />
          <Text style={{ color: theme.success, fontWeight: "600", fontSize: 12, marginLeft: 4 }}>Approve</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            Alert.prompt("Reject Tip", "Enter rejection note:", (text) => {
              if (text) {
                reviewCitizen.mutate({ id: item._id, status: "rejected", note: text });
              }
            });
          }}
          style={[mStyles.actionBtnIcon, { backgroundColor: theme.error + "1A" }]}
        >
          <Ionicons name="close-circle" color={theme.error} size={18} />
          <Text style={{ color: theme.error, fontWeight: "600", fontSize: 12, marginLeft: 4 }}>Reject</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (isLoading) {
    return <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />;
  }

  return (
    <FlatList
      data={citizenPending}
      renderItem={renderItem}
      keyExtractor={(item) => item._id}
      contentContainerStyle={mStyles.listContent}
      ListEmptyComponent={<EmptyList text="No pending citizen submissions." theme={theme} />}
    />
  );
}
