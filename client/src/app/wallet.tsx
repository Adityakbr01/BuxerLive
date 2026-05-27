import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft01Icon,
  CreditCardIcon,
  BitcoinIcon, // used as coin icon fallback
} from "@hugeicons/core-free-icons";
import SafeScreen from "@/components/common/SafeScreen";
import { fontSize, spacing, radius } from "@/constants/tokens";

export default function WalletScreen() {
  const theme = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [withdrawMode, setWithdrawMode] = useState(false);
  const [upi, setUpi] = useState("");
  const [name, setName] = useState("");
  const [coinsStr, setCoinsStr] = useState("");

  // Fetch balances
  const { data: balance, isLoading: isBalanceLoading } = useQuery({
    queryKey: ["wallet-balance"],
    queryFn: async () => {
      const res = await api.get("/wallet/balance");
      return res.data.data;
    },
  });

  // Fetch transactions
  const { data: txData, isLoading: isTxLoading } = useQuery({
    queryKey: ["wallet-transactions"],
    queryFn: async () => {
      const res = await api.get("/wallet/transactions");
      return res.data.data || [];
    },
  });

  // Fetch rates
  const { data: rates } = useQuery({
    queryKey: ["wallet-rates"],
    queryFn: async () => {
      const res = await api.get("/wallet/rates");
      return res.data.data;
    },
  });

  const rateVal = rates?.coinsToInrRate || 10;
  const minCoins = rates?.minWithdrawalCoins || 500;

  // Withdrawal mutation
  const withdrawMutation = useMutation({
    mutationFn: async (data: { upi: string; name: string; coins: number }) => {
      const res = await api.post("/wallet/withdraw", data);
      return res.data;
    },
    onSuccess: (res) => {
      Alert.alert("Success", res.message || "Withdrawal request submitted successfully!");
      setWithdrawMode(false);
      setUpi("");
      setName("");
      setCoinsStr("");
      // Invalidate queries to refresh state
      queryClient.invalidateQueries({ queryKey: ["wallet-balance"] });
      queryClient.invalidateQueries({ queryKey: ["wallet-transactions"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || err.message || "Withdrawal failed";
      Alert.alert("Error", msg);
    },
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
    if (balance && balance.coins < coinsAmt) {
      Alert.alert("Error", "Insufficient coins in wallet");
      return;
    }

    withdrawMutation.mutate({
      upi,
      name,
      coins: coinsAmt,
    });
  };

  const coinBalance = balance?.coins || 0;
  const inrBalance = (coinBalance / rateVal).toFixed(2);

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <HugeiconsIcon icon={ArrowLeft01Icon} color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Sikke & Wallet</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Balance card */}
          {isBalanceLoading ? (
            <View style={[styles.balanceCardPlaceholder, { backgroundColor: theme.bgCard }]}>
              <ActivityIndicator color={theme.primary} />
            </View>
          ) : (
            <View style={[styles.balanceCard, { backgroundColor: theme.primary }]}>
              <View style={styles.balanceHeader}>
                <Text style={styles.balanceLabel}>Total Coins Balance</Text>
                <HugeiconsIcon icon={BitcoinIcon} color="#FFD700" size={24} />
              </View>
              <Text style={styles.coinsAmount}>🪙 {coinBalance.toLocaleString("en-IN")}</Text>
              <Text style={styles.inrAmount}>≈ ₹{inrBalance} INR</Text>

              {/* Pending and Withdrawn details */}
              <View style={styles.ratesRow}>
                <Text style={styles.ratesText}>Pending: 🪙 {balance?.pending || 0}</Text>
                <Text style={styles.ratesText}>Withdrawn: ₹{balance?.withdrawn || 0}</Text>
              </View>
            </View>
          )}

          {/* Action Row */}
          {!withdrawMode ? (
            <TouchableOpacity
              style={[
                styles.withdrawBtn,
                { backgroundColor: coinBalance >= minCoins ? theme.primary : theme.neutral300 },
              ]}
              disabled={coinBalance < minCoins}
              onPress={() => setWithdrawMode(true)}
            >
              <HugeiconsIcon icon={CreditCardIcon} color="#FFF" size={20} />
              <Text style={styles.withdrawBtnText}>UPI Payout (Deduct Coins)</Text>
            </TouchableOpacity>
          ) : (
            <View style={[styles.withdrawForm, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
              <Text style={[styles.formHeading, { color: theme.text }]}>UPI Withdrawal Request</Text>
              <Text style={[styles.formSubtitle, { color: theme.textSecondary }]}>
                10 Coins = ₹1 (Min withdrawal: 🪙 {minCoins} = ₹{minCoins / rateVal})
              </Text>

              <View style={styles.inputField}>
                <Text style={[styles.inputLabel, { color: theme.text }]}>UPI Address</Text>
                <TextInput
                  style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
                  value={upi}
                  onChangeText={setUpi}
                  placeholder="example@upi"
                  placeholderTextColor={theme.neutral500}
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputField}>
                <Text style={[styles.inputLabel, { color: theme.text }]}>Account Holder Name</Text>
                <TextInput
                  style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
                  value={name}
                  onChangeText={setName}
                  placeholder="Your full name"
                  placeholderTextColor={theme.neutral500}
                />
              </View>

              <View style={styles.inputField}>
                <Text style={[styles.inputLabel, { color: theme.text }]}>Coins to Redeem</Text>
                <TextInput
                  style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
                  value={coinsStr}
                  onChangeText={setCoinsStr}
                  placeholder={`Min ${minCoins}`}
                  placeholderTextColor={theme.neutral500}
                  keyboardType="number-pad"
                />
              </View>

              <View style={styles.formActions}>
                <TouchableOpacity
                  style={[styles.formBtn, styles.cancelBtn, { borderColor: theme.border }]}
                  onPress={() => setWithdrawMode(false)}
                >
                  <Text style={[styles.cancelBtnText, { color: theme.textSecondary }]}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.formBtn, styles.submitBtn, { backgroundColor: theme.primary }]}
                  onPress={handleWithdrawSubmit}
                  disabled={withdrawMutation.isPending}
                >
                  {withdrawMutation.isPending ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text style={styles.submitBtnText}>Redeem</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Transactions Header */}
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Transaction History</Text>

          {/* Transactions list */}
          {isTxLoading ? (
            <ActivityIndicator style={{ marginTop: 20 }} color={theme.primary} />
          ) : txData?.length > 0 ? (
            txData.map((tx: any) => {
              const isCredit = tx.amount > 0;
              return (
                <View
                  key={tx._id}
                  style={[styles.txItem, { borderBottomColor: theme.border }]}
                >
                  <View style={styles.txLeft}>
                    <Text style={[styles.txDesc, { color: theme.text }]}>{tx.description}</Text>
                    <Text style={[styles.txTime, { color: theme.textSecondary }]}>
                      {new Date(tx.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.txAmount,
                      { color: isCredit ? theme.success : theme.error },
                    ]}
                  >
                    {isCredit ? "+" : ""}
                    {tx.amount}
                  </Text>
                </View>
              );
            })
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                Abhi koi transactions nahi hai. Khabarein padhein aur kamaayein!
              </Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: fontSize.h4,
    fontWeight: "bold",
  },
  scrollContent: {
    padding: spacing[4],
  },
  balanceCardPlaceholder: {
    height: 150,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  balanceCard: {
    padding: spacing[4],
    borderRadius: radius.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    marginBottom: spacing[4],
  },
  balanceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  balanceLabel: {
    color: "rgba(255,255,255,0.8)",
    fontSize: fontSize.caption,
    fontWeight: "600",
  },
  coinsAmount: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "bold",
    marginVertical: 8,
  },
  inrAmount: {
    color: "#FFFFFFEE",
    fontSize: fontSize.bodyLg,
    fontWeight: "600",
  },
  ratesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.2)",
    paddingTop: 8,
    marginTop: 12,
  },
  ratesText: {
    color: "rgba(255,255,255,0.9)",
    fontSize: fontSize.caption,
    fontWeight: "500",
  },
  withdrawBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 48,
    borderRadius: radius.md,
    marginBottom: spacing[4],
  },
  withdrawBtnText: {
    color: "#FFFFFF",
    fontSize: fontSize.body,
    fontWeight: "bold",
    marginLeft: 8,
  },
  withdrawForm: {
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing[4],
  },
  formHeading: {
    fontSize: fontSize.bodyLg,
    fontWeight: "bold",
  },
  formSubtitle: {
    fontSize: fontSize.tiny,
    marginVertical: 4,
  },
  inputField: {
    marginTop: spacing[3],
  },
  inputLabel: {
    fontSize: fontSize.caption,
    fontWeight: "600",
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing[3],
    height: 40,
    fontSize: fontSize.body,
  },
  formActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: spacing[4],
  },
  formBtn: {
    height: 40,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    width: 90,
  },
  cancelBtn: {
    borderWidth: 1,
    marginRight: 10,
  },
  cancelBtnText: {
    fontWeight: "600",
    fontSize: fontSize.body,
  },
  submitBtn: {
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtnText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: fontSize.body,
  },
  sectionTitle: {
    fontSize: fontSize.bodyLg,
    fontWeight: "bold",
    marginTop: spacing[4],
    marginBottom: spacing[2],
  },
  txItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
  },
  txLeft: {
    flex: 1,
    paddingRight: 12,
  },
  txDesc: {
    fontSize: fontSize.body,
    fontWeight: "500",
  },
  txTime: {
    fontSize: fontSize.tiny,
    marginTop: 2,
  },
  txAmount: {
    fontSize: fontSize.bodyLg,
    fontWeight: "bold",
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
