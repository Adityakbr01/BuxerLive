import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";
import { managementApi } from "../api/management.api";

export function useAdminNews(search: string) {
  return useQuery({
    queryKey: ["admin-news", search],
    queryFn: () => managementApi.getAdminNews(search),
  });
}

export function useCitizenPending() {
  return useQuery({
    queryKey: ["admin-citizen-pending"],
    queryFn: managementApi.getCitizenPending,
  });
}

export function useCitizenDetail(id: string) {
  return useQuery({
    queryKey: ["admin-citizen-detail", id],
    queryFn: () => managementApi.getCitizenDetail(id),
    enabled: !!id,
  });
}

export function useAdminUsers(search: string) {
  return useQuery({
    queryKey: ["admin-users", search],
    queryFn: () => managementApi.getUsers(search),
  });
}

export function usePolls() {
  return useQuery({
    queryKey: ["admin-polls"],
    queryFn: managementApi.getPolls,
  });
}

export function usePayouts() {
  return useQuery({
    queryKey: ["admin-payouts"],
    queryFn: managementApi.getPayouts,
  });
}

export function useTogglePublish() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: managementApi.togglePublish,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-news"] });
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });
}

export function useToggleBreaking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: managementApi.toggleBreaking,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-news"] });
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });
}

export function useToggleFeatured() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: managementApi.toggleFeatured,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-news"] });
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });
}

export function useDeleteNews() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: managementApi.deleteNews,
    onSuccess: () => {
      Alert.alert("Success", "News article deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-news"] });
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });
}

export function useReviewCitizenSubmission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      note,
    }: {
      id: string;
      status: "approved" | "rejected";
      note?: string;
    }) => managementApi.reviewCitizenSubmission(id, status, note),
    onSuccess: () => {
      Alert.alert("Success", "Submission reviewed successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-citizen-pending"] });
      queryClient.invalidateQueries({ queryKey: ["my-submissions"] });
    },
  });
}

export function useToggleBan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: managementApi.toggleBan,
    onSuccess: (res: any) => {
      Alert.alert("Success", res?.message || "User ban toggled successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });
}

export function useDeletePoll() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: managementApi.deletePoll,
    onSuccess: () => {
      Alert.alert("Success", "Poll deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-polls"] });
      queryClient.invalidateQueries({ queryKey: ["polls", "active"] });
    },
  });
}

export function useTogglePollActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      managementApi.updatePoll(id, { isActive }),
    onSuccess: (res: any) => {
      Alert.alert("Success", res?.message || "Poll status updated");
      queryClient.invalidateQueries({ queryKey: ["admin-polls"] });
      queryClient.invalidateQueries({ queryKey: ["polls", "active"] });
    },
    onError: (err: any) => {
      Alert.alert("Error", err.response?.data?.message || err.message || "Failed to update poll");
    },
  });
}

export function useHandlePayout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      action,
    }: {
      id: string;
      action: "approve" | "reject";
    }) => managementApi.handlePayout(id, action),
    onSuccess: (_, variables) => {
      Alert.alert(
        "Success",
        `Payout withdrawal request successfully ${variables.action}d`
      );
      queryClient.invalidateQueries({ queryKey: ["admin-payouts"] });
    },
    onError: (err: any) => {
      Alert.alert(
        "Error",
        err.response?.data?.message || "Payout review failed"
      );
    },
  });
}
