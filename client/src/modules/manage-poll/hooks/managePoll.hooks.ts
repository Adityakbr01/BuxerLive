import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert as RNAlert } from "react-native";
import { useRouter } from "expo-router";
import { managePollApi } from "../api/managePoll.api";

export function usePoll(id?: string) {
  return useQuery({
    queryKey: ["admin-poll-detail", id],
    queryFn: () => managePollApi.getPoll(id!),
    enabled: !!id,
  });
}

export function useCreatePoll() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: managePollApi.create,
    onSuccess: (res) => {
      RNAlert.alert("Success", res.message || "Poll created successfully!");
      queryClient.invalidateQueries({ queryKey: ["admin-polls"] });
      queryClient.invalidateQueries({ queryKey: ["polls", "active"] });
      router.back();
    },
    onError: (err: any) => {
      RNAlert.alert("Error", err.response?.data?.message || err.message || "Failed to create poll");
    },
  });
}

export function useSavePoll(id?: string) {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: any) =>
      id ? managePollApi.update(id, data) : managePollApi.create(data),
    onSuccess: (res) => {
      RNAlert.alert("Success", res.message || "Poll saved successfully!");
      queryClient.invalidateQueries({ queryKey: ["admin-polls"] });
      queryClient.invalidateQueries({ queryKey: ["polls", "active"] });
      router.back();
    },
    onError: (err: any) => {
      RNAlert.alert("Error", err.response?.data?.message || err.message || "Failed to save poll");
    },
  });
}
