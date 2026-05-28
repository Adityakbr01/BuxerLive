import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import { Ionicons } from "@expo/vector-icons";
import SafeScreen from "@/components/common/SafeScreen";
import { wStyles } from "../styles/wallet.styles";
import { useWalletBalance, useWalletTransactions, useWalletRates, useWithdraw } from "../hooks/wallet.hooks";
import BalanceCard from "../components/BalanceCard";
import WithdrawForm from "../components/WithdrawForm";
import TransactionList from "../components/TransactionList";

export default function WalletScreen() {
  const theme = useTheme();
  const router = useRouter();

  const [withdrawMode, setWithdrawMode] = useState(false);
  const [upi, setUpi] = useState("");
  const [name, setName] = useState("");
  const [coinsStr, setCoinsStr] = useState("");

  const { data: balance, isLoading: isBalanceLoading } = useWalletBalance();
  const { data: txData, isLoading: isTxLoading } = useWalletTransactions();
  const { data: rates } = useWalletRates();

  const rateVal = rates?.coinsToInrRate || 10;
  const minCoins = rates?.minWithdrawalCoins || 500;
  const coinBalance = balance?.coins || 0;

  const withdrawMutation = useWithdraw(() => {
    setWithdrawMode(false);
    setUpi("");
    setName("");
    setCoinsStr("");
  });

  const handleWithdrawSubmit = () => {
    const coinsAmt = parseInt(coinsStr, 10);
    if (!upi.includes("@")) {
      Alert.alert("Error", "Please enter a valid UPI ID (e.g. name@upi)");
      return;
    }
    if (!name.trim()) {
      Alert.alert("Error", "Please enter your full name");
      return;
    }
    if (isNaN(coinsAmt) || coinsAmt < minCoins) {
      Alert.alert("Error", `Minimum withdrawal is ${minCoins} coins`);
      return;
    }
    if (coinBalance < coinsAmt) {
      Alert.alert("Error", "Insufficient coins in wallet");
      return;
    }

    withdrawMutation.mutate({ upi, name, coins: coinsAmt });
  };

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={[wStyles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={wStyles.backButton}>
          <Ionicons name="arrow-back" color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={[wStyles.headerTitle, { color: theme.text }]}>Sikke & Wallet</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={wStyles.scrollContent} showsVerticalScrollIndicator={false}>
          <BalanceCard balance={balance} isLoading={isBalanceLoading} rateVal={rateVal} />

          {!withdrawMode ? (
            <TouchableOpacity
              style={[
                wStyles.withdrawBtn,
                { backgroundColor: coinBalance >= minCoins ? theme.primary : theme.neutral300 },
              ]}
              disabled={coinBalance < minCoins}
              onPress={() => setWithdrawMode(true)}
            >
              <Ionicons name="card" color="#FFF" size={20} />
              <Text style={wStyles.withdrawBtnText}>UPI Payout (Deduct Coins)</Text>
            </TouchableOpacity>
          ) : (
            <WithdrawForm
              upi={upi} setUpi={setUpi}
              name={name} setName={setName}
              coinsStr={coinsStr} setCoinsStr={setCoinsStr}
              minCoins={minCoins} rateVal={rateVal}
              isPending={withdrawMutation.isPending}
              onSubmit={handleWithdrawSubmit}
              onCancel={() => { setWithdrawMode(false); setUpi(""); setName(""); setCoinsStr(""); }}
            />
          )}

          <TransactionList transactions={txData} isLoading={isTxLoading} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}
