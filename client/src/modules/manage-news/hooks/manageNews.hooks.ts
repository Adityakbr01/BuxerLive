import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { manageNewsApi } from "../api/manageNews.api";
import type { AlertAction } from "@/components/ui/Alert";

export function useArticle(id?: string) {
  return useQuery({
    queryKey: ["admin-news-detail", id],
    queryFn: () => manageNewsApi.getArticle(id!),
    enabled: !!id,
  });
}

export function useSaveArticle(
  id?: string,
  setAlert?: (props: any) => void
) {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: any) =>
      id ? manageNewsApi.update(id, data) : manageNewsApi.create(data),
    onSuccess: (res) => {
      setAlert?.({
        title: "Success",
        message: res.message || "News article saved successfully!",
        type: "success" as const,
        actions: [
          {
            label: "OK",
            onPress: () => {
              queryClient.invalidateQueries({ queryKey: ["admin-news"] });
              queryClient.invalidateQueries({ queryKey: ["news"] });
              router.back();
            },
          } as AlertAction,
        ],
      });
    },
    onError: (err: any) => {
      setAlert?.({
        title: "Error",
        message:
          err.response?.data?.message ||
          err.message ||
          "Failed to save article",
        type: "error" as const,
      });
    },
  });
}
