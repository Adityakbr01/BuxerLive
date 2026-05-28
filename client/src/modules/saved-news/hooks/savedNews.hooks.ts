import { useQuery } from "@tanstack/react-query";
import { savedNewsApi } from "../api/savedNews.api";

export function useSavedNews() {
  return useQuery({
    queryKey: ["saved-news"],
    queryFn: savedNewsApi.getSaved,
  });
}
