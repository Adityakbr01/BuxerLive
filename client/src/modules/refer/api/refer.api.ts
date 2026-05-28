import api from "@/lib/api";

export const referApi = {
  getStats: async () => {
    const res = await api.get("/referral/stats");
    return res.data.data;
  },

  getHistory: async () => {
    const res = await api.get("/referral/history");
    return res.data.data || [];
  },

  getLeaderboard: async () => {
    const res = await api.get("/referral/leaderboard");
    return res.data.data || [];
  },
};
