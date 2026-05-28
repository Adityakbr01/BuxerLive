import React from "react";
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import { Alert } from "react-native";
import { mStyles } from "../styles/management.styles";
import { usePolls, useDeletePoll } from "../hooks/management.hooks";
import EmptyList from "./EmptyList";

export default function PollsPanel() {
  const theme = useTheme();
  const { data: pollsList, isLoading } = usePolls();
  const deletePoll = useDeletePoll();

  const renderItem = ({ item }: { item: any }) => (
    <View style={[mStyles.card, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <Text style={[mStyles.cardTitle, { color: theme.text }]}>
        {item.questionHindi || item.question}
      </Text>
      <Text style={{ fontSize: 12, color: theme.textSecondary, marginTop: 4 }}>
        🗳️ Total Votes: {item.totalVotes} | Active: {item.isActive ? "Yes" : "No"}
      </Text>
      <View style={[mStyles.actionsRow, { justifyContent: "flex-end" }]}>
        <TouchableOpacity
          onPress={() => {
            Alert.alert("Delete Poll", "Are you sure you want to delete this poll?", [
              { text: "Cancel", style: "cancel" },
              { text: "Delete", style: "destructive", onPress: () => deletePoll.mutate(item._id) },
            ]);
          }}
          style={[mStyles.actionBtnIcon, { backgroundColor: theme.error + "1A" }]}
        >
          <Ionicons name="trash" color={theme.error} size={16} />
          <Text style={{ color: theme.error, fontWeight: "600", fontSize: 12, marginLeft: 4 }}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (isLoading) {
    return <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />;
  }

  return (
    <FlatList
      data={pollsList}
      renderItem={renderItem}
      keyExtractor={(item) => item._id}
      contentContainerStyle={mStyles.listContent}
      ListEmptyComponent={<EmptyList text="No opinion polls found." theme={theme} />}
    />
  );
}
