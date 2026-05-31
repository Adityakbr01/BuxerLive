import React, { useState } from "react";
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import { mStyles } from "../styles/management.styles";
import { usePolls, useDeletePoll, useTogglePollActive } from "../hooks/management.hooks";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import EmptyList from "./EmptyList";

function formatDate(dateStr: string) {
  if (!dateStr) return "N/A";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function PollsPanel() {
  const theme = useTheme();
  const router = useRouter();
  const { data: pollsList, isLoading } = usePolls();
  const deletePoll = useDeletePoll();
  const toggleActive = useTogglePollActive();

  const [confirmState, setConfirmState] = useState<{
    type: "delete" | "deactivate" | "activate";
    id: string;
  } | null>(null);

  const confirmAction = () => {
    if (!confirmState) return;
    const { type, id } = confirmState;
    if (type === "delete") {
      deletePoll.mutate(id);
    } else {
      toggleActive.mutate({ id, isActive: type === "activate" });
    }
    setConfirmState(null);
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={[mStyles.card, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <View style={[mStyles.cardHeaderRow, { marginBottom: 4 }]}>
        <Text style={[mStyles.cardTitle, { color: theme.text, flex: 1 }]} numberOfLines={2}>
          {item.questionHindi || item.question}
        </Text>
        <View
          style={[
            mStyles.statusBadge,
            { backgroundColor: item.isActive ? "#22c55e20" : "#ef444420" },
          ]}
        >
          <Text
            style={[
              mStyles.statusText,
              { color: item.isActive ? "#22c55e" : "#ef4444" },
            ]}
          >
            {item.isActive ? "Active" : "Inactive"}
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 6 }}>
        <Text style={{ fontSize: 12, color: theme.textSecondary }}>
          🗳️ {item.totalVotes} votes
        </Text>
        <Text style={{ fontSize: 12, color: theme.textSecondary }}>
          🪙 {item.coinsReward ?? 1} coin/vote
        </Text>
        {item.expiresAt && (
          <Text style={{ fontSize: 12, color: theme.textSecondary }}>
            ⏳ Expires: {formatDate(item.expiresAt)}
          </Text>
        )}
      </View>

      <View style={[mStyles.actionsRow, { justifyContent: "flex-end", marginTop: 8 }]}>
        <TouchableOpacity
          onPress={() => setConfirmState({ id: item._id, type: item.isActive ? "deactivate" : "activate" })}
          style={[mStyles.actionBtnIcon, { backgroundColor: (item.isActive ? theme.error : "#22c55e") + "1A", marginRight: 8 }]}
        >
          <Ionicons name={item.isActive ? "close-circle" : "checkmark-circle"} color={item.isActive ? theme.error : "#22c55e"} size={16} />
          <Text style={{ color: item.isActive ? theme.error : "#22c55e", fontWeight: "600", fontSize: 12, marginLeft: 4 }}>
            {item.isActive ? "Deactivate" : "Activate"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push(`/manage-poll?id=${item._id}` as any)}
          style={[mStyles.actionBtnIcon, { backgroundColor: theme.primary + "1A", marginRight: 8 }]}
        >
          <Ionicons name="create" color={theme.primary} size={16} />
          <Text style={{ color: theme.primary, fontWeight: "600", fontSize: 12, marginLeft: 4 }}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setConfirmState({ id: item._id, type: "delete" })}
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
    <>
      <FlatList
        data={pollsList}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={mStyles.listContent}
        ListEmptyComponent={<EmptyList text="No opinion polls found." theme={theme} />}
      />

      <ConfirmDialog
        visible={confirmState?.type === "delete"}
        title="Delete Poll"
        message="Are you sure you want to permanently delete this poll? This action cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={confirmAction}
        onCancel={() => setConfirmState(null)}
      />

      <ConfirmDialog
        visible={confirmState?.type === "deactivate"}
        title="Deactivate Poll"
        message="Are you sure you want to deactivate this poll? Users will no longer be able to vote on it."
        confirmLabel="Deactivate"
        destructive
        onConfirm={confirmAction}
        onCancel={() => setConfirmState(null)}
      />

      <ConfirmDialog
        visible={confirmState?.type === "activate"}
        title="Activate Poll"
        message="Are you sure you want to activate this poll? Users will be able to vote on it again."
        confirmLabel="Activate"
        onConfirm={confirmAction}
        onCancel={() => setConfirmState(null)}
      />
    </>
  );
}
