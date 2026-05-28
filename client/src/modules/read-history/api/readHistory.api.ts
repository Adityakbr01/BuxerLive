import api from "@/lib/api";

export const readHistoryApi = {
  getHistory: async () => {
    const res = await api.get("/user/history");
    return res.data.data || [];
  },

  clearHistory: async () => {
    await api.delete("/user/history");
  },
};
