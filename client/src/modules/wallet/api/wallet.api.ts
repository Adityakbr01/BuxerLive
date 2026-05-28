import api from "@/lib/api";

export const walletApi = {
  getBalance: async () => {
    const res = await api.get("/wallet/balance");
    return res.data.data;
  },

  getTransactions: async () => {
    const res = await api.get("/wallet/transactions");
    return res.data.data || [];
  },

  getRates: async () => {
    const res = await api.get("/wallet/rates");
    return res.data.data;
  },

  withdraw: async (data: { upi: string; name: string; coins: number }) => {
    const res = await api.post("/wallet/withdraw", data);
    return res.data;
  },
};
