import React from "react";
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import { Alert } from "react-native";
import { mStyles } from "../styles/management.styles";
import { usePayouts, useHandlePayout } from "../hooks/management.hooks";
import EmptyList from "./EmptyList";

export default function PayoutsPanel() {
  const theme = useTheme();
  const { data: payoutsList, isLoading } = usePayouts();
  const handlePayout = useHandlePayout();

  const renderItem = ({ item }: { item: any }) => (
    <View style={[mStyles.card, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <View style={mStyles.cardHeader}>
        <Text style={[mStyles.cardTitle, { color: theme.text }]}>{item.name}</Text>
        <Text style={{ fontSize: 16, color: theme.primary, fontWeight: "bold" }}>
          ₹{item.amount} INR
        </Text>
      </View>
      <Text style={{ fontSize: 12, color: theme.textSecondary, marginTop: 2 }}>
        🔑 UPI: {item.upi}
      </Text>
      <Text style={{ fontSize: 12, color: theme.neutral500, marginTop: 4 }}>
        🪙 Coins Deducted: {item.coins} | Status: {item.status?.toUpperCase()}
      </Text>
      <View style={[mStyles.actionsRow, { marginTop: 12, gap: 12 }]}>
        <TouchableOpacity
          onPress={() => handlePayout.mutate({ id: item._id, action: "approve" })}
          style={[mStyles.actionBtnIcon, { backgroundColor: theme.success + "1A" }]}
        >
          <Ionicons name="checkmark-circle" color={theme.success} size={18} />
          <Text style={{ color: theme.success, fontWeight: "600", fontSize: 12, marginLeft: 4 }}>
            Approve Payout
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            Alert.prompt("Reject Payout", "Enter reason:", (text) => {
              if (text) {
                handlePayout.mutate({ id: item._id, action: "reject" });
              }
            });
          }}
          style={[mStyles.actionBtnIcon, { backgroundColor: theme.error + "1A" }]}
        >
          <Ionicons name="close-circle" color={theme.error} size={18} />
          <Text style={{ color: theme.error, fontWeight: "600", fontSize: 12, marginLeft: 4 }}>
            Reject Payout
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (isLoading) {
    return <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />;
  }

  return (
    <FlatList
      data={payoutsList}
      renderItem={renderItem}
      keyExtractor={(item) => item._id}
      contentContainerStyle={mStyles.listContent}
      ListEmptyComponent={<EmptyList text="No pending payouts requests." theme={theme} />}
    />
  );
}
