import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";
import { useRouter } from "expo-router";
import { managePollApi } from "../api/managePoll.api";

export function useCreatePoll() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: managePollApi.create,
    onSuccess: (res) => {
      Alert.alert("Success", res.message || "Poll created successfully!");
      queryClient.invalidateQueries({ queryKey: ["admin-polls"] });
      queryClient.invalidateQueries({ queryKey: ["polls", "active"] });
      router.back();
    },
    onError: (err: any) => {
      Alert.alert("Error", err.response?.data?.message || err.message || "Failed to create poll");
    },
  });
}
