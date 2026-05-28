import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";
import { readHistoryApi } from "../api/readHistory.api";

export function useReadHistory() {
  return useQuery({
    queryKey: ["read-history"],
    queryFn: readHistoryApi.getHistory,
  });
}

export function useClearHistory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: readHistoryApi.clearHistory,
    onSuccess: () => {
      Alert.alert("History Cleared", "Your reading history was successfully cleared.");
      queryClient.invalidateQueries({ queryKey: ["read-history"] });
    },
    onError: (err: any) => {
      Alert.alert("Error", err.message || "Failed to clear history");
    },
  });
}
