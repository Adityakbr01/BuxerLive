import React from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import { wStyles } from "../styles/wallet.styles";

interface BalanceCardProps {
  balance: any;
  isLoading: boolean;
  rateVal: number;
}

export default function BalanceCard({ balance, isLoading, rateVal }: BalanceCardProps) {
  const theme = useTheme();

  if (isLoading) {
    return (
      <View style={[wStyles.balanceCardPlaceholder, { backgroundColor: theme.bgCard }]}>
        <ActivityIndicator color={theme.primary} />
      </View>
    );
  }

  const coinBalance = balance?.coins || 0;
  const inrBalance = (coinBalance / rateVal).toFixed(2);

  return (
    <View style={[wStyles.balanceCard, { backgroundColor: theme.primary }]}>
      <View style={wStyles.balanceHeader}>
        <Text style={wStyles.balanceLabel}>Total Coins Balance</Text>
        <Ionicons name="logo-bitcoin" color="#FFD700" size={24} />
      </View>
      <Text style={wStyles.coinsAmount}>🪙 {coinBalance.toLocaleString("en-IN")}</Text>
      <Text style={wStyles.inrAmount}>≈ ₹{inrBalance} INR</Text>

      <View style={wStyles.ratesRow}>
        <Text style={wStyles.ratesText}>Pending: 🪙 {balance?.pending || 0}</Text>
        <Text style={wStyles.ratesText}>Withdrawn: ₹{balance?.withdrawn || 0}</Text>
      </View>
    </View>
  );
}
