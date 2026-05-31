import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { mStyles } from "../styles/management.styles";
import { useAdminUsers, useToggleBan } from "../hooks/management.hooks";
import EmptyList from "./EmptyList";

interface UsersPanelProps {
  search: string;
  onSearchChange: (v: string) => void;
}

export default function UsersPanel({ search, onSearchChange }: UsersPanelProps) {
  const theme = useTheme();
  const { data: usersList, isLoading } = useAdminUsers(search);
  const toggleBan = useToggleBan();

  const [confirmId, setConfirmId] = useState<string | null>(null);
  const confirmItem = confirmId ? usersList?.find((u: any) => u._id === confirmId) : null;
  const isBanned = confirmItem?.isBanned;

  const renderItem = ({ item }: { item: any }) => (
    <View style={[mStyles.card, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <View style={mStyles.cardHeader}>
        <Text style={[mStyles.cardTitle, { color: theme.text }]}>{item.name}</Text>
        <Text style={{ fontSize: 11, color: theme.textSecondary }}>{item.role?.toUpperCase()}</Text>
      </View>
      <Text style={{ fontSize: 12, color: theme.textSecondary, marginTop: 2 }}>{item.email}</Text>
      <Text style={{ fontSize: 12, color: theme.neutral500, marginTop: 4 }}>
        🪙 Coins: {item.wallet?.coins || 0} | 🏆 XP: {item.points || 0}
      </Text>
      <View style={[mStyles.actionsRow, { justifyContent: "flex-end" }]}>
        <TouchableOpacity
          onPress={() => setConfirmId(item._id)}
          style={[
            mStyles.actionBtnIcon,
            { backgroundColor: item.isBanned ? theme.success + "1A" : theme.error + "1A" },
          ]}
        >
          <Ionicons name="person-remove" color={item.isBanned ? theme.success : theme.error} size={16} />
          <Text
            style={{
              color: item.isBanned ? theme.success : theme.error,
              fontWeight: "600",
              fontSize: 12,
              marginLeft: 4,
            }}
          >
            {item.isBanned ? "Unban User" : "Ban User"}
          </Text>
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
        data={usersList}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={mStyles.listContent}
        ListEmptyComponent={<EmptyList text="No users found." theme={theme} />}
      />

      <ConfirmDialog
        visible={!!confirmId}
        title={isBanned ? "Unban User" : "Ban User"}
        message={
          isBanned
            ? `Are you sure you want to unban ${confirmItem?.name}? They will regain access to the app.`
            : `Are you sure you want to ban ${confirmItem?.name}? They will lose access to the app.`
        }
        confirmLabel={isBanned ? "Unban" : "Ban"}
        destructive={!isBanned}
        onConfirm={() => {
          if (confirmId) toggleBan.mutate(confirmId);
          setConfirmId(null);
        }}
        onCancel={() => setConfirmId(null)}
      />
    </>
  );
}
