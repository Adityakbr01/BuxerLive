import { useQuery } from "@tanstack/react-query";
import { referApi } from "../api/refer.api";

export function useReferralStats() {
  return useQuery({
    queryKey: ["referral-stats"],
    queryFn: referApi.getStats,
  });
}

export function useReferralHistory() {
  return useQuery({
    queryKey: ["referral-history"],
    queryFn: referApi.getHistory,
  });
}

export function useReferralLeaderboard() {
  return useQuery({
    queryKey: ["referral-leaderboard"],
    queryFn: referApi.getLeaderboard,
  });
}
