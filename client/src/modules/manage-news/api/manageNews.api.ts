import api from "@/lib/api";

export const manageNewsApi = {
  getArticle: async (id: string) => {
    const res = await api.get(`/news/${id}`);
    return res.data.data;
  },

  create: async (data: any) => {
    const res = await api.post("/admin/news", data);
    return res.data;
  },

  update: async (id: string, data: any) => {
    const res = await api.put(`/admin/news/${id}`, data);
    return res.data;
  },
};
