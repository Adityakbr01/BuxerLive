import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";
import { walletApi } from "../api/wallet.api";

export function useWalletBalance() {
  return useQuery({
    queryKey: ["wallet-balance"],
    queryFn: walletApi.getBalance,
  });
}

export function useWalletTransactions() {
  return useQuery({
    queryKey: ["wallet-transactions"],
    queryFn: walletApi.getTransactions,
  });
}

export function useWalletRates() {
  return useQuery({
    queryKey: ["wallet-rates"],
    queryFn: walletApi.getRates,
  });
}

export function useWithdraw(onSuccess?: () => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: walletApi.withdraw,
    onSuccess: (res) => {
      Alert.alert("Success", res.message || "Withdrawal request submitted successfully!");
      onSuccess?.();
      queryClient.invalidateQueries({ queryKey: ["wallet-balance"] });
      queryClient.invalidateQueries({ queryKey: ["wallet-transactions"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || err.message || "Withdrawal failed";
      Alert.alert("Error", msg);
    },
  });
}
