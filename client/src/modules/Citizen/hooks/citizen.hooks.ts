import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { citizenApi } from "../api/citizen.api";

export function useMySubmissions() {
  return useQuery({
    queryKey: ["my-submissions"],
    queryFn: citizenApi.getMySubmissions,
  });
}

export function useSubmitCitizenNews(
  onSuccess?: () => void,
  onError?: (msg: string) => void
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: citizenApi.submit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-submissions"] });
      onSuccess?.();
    },
    onError: (err: any) => {
      const msg =
        err.response?.data?.message || err.message || "Failed to submit tip";
      onError?.(msg);
    },
  });
}
