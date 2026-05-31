import api from "@/lib/api";

export const managePollApi = {
  create: async (data: any) => {
    const res = await api.post("/admin/polls", data);
    return res.data;
  },
  getPoll: async (id: string) => {
    const res = await api.get(`/admin/polls/${id}`);
    return res.data.data;
  },
  update: async (id: string, data: any) => {
    const res = await api.put(`/admin/polls/${id}`, data);
    return res.data;
  },
};
