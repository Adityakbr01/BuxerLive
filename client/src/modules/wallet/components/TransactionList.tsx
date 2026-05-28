import React from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { useTheme } from "@/lib/theme";
import { wStyles } from "../styles/wallet.styles";

interface TransactionListProps {
  transactions: any[];
  isLoading: boolean;
}

export default function TransactionList({ transactions, isLoading }: TransactionListProps) {
  const theme = useTheme();

  return (
    <>
      <Text style={[wStyles.sectionTitle, { color: theme.text }]}>Transaction History</Text>

      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 20 }} color={theme.primary} />
      ) : transactions?.length > 0 ? (
        transactions.map((tx: any) => {
          const isCredit = tx.amount > 0;
          return (
            <View key={tx._id} style={[wStyles.txItem, { borderBottomColor: theme.border }]}>
              <View style={wStyles.txLeft}>
                <Text style={[wStyles.txDesc, { color: theme.text }]}>{tx.description}</Text>
                <Text style={[wStyles.txTime, { color: theme.textSecondary }]}>
                  {new Date(tx.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Text>
              </View>
              <Text style={[wStyles.txAmount, { color: isCredit ? theme.success : theme.error }]}>
                {isCredit ? "+" : ""}
                {tx.amount}
              </Text>
            </View>
          );
        })
      ) : (
        <View style={wStyles.emptyContainer}>
          <Text style={[wStyles.emptyText, { color: theme.textSecondary }]}>
            Abhi koi transactions nahi hai. Khabarein padhein aur kamaayein!
          </Text>
        </View>
      )}
    </>
  );
}
