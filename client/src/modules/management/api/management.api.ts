import api from "@/lib/api";

export const managementApi = {
  getAdminNews: async (search?: string) => {
    const res = await api.get("/admin/news/all-news", {
      params: { search: search || undefined },
    });
    return res.data.data || [];
  },

  getCitizenPending: async () => {
    const res = await api.get("/admin/citizen/pending");
    return res.data.data || [];
  },

  getCitizenDetail: async (id: string) => {
    const res = await api.get(`/admin/citizen/submission/${id}`);
    return res.data.data;
  },

  getUsers: async (search?: string) => {
    const res = await api.get("/admin/users", {
      params: { search: search || undefined },
    });
    return res.data.data || [];
  },

  getPolls: async () => {
    const res = await api.get("/admin/polls/all-polls");
    return res.data.data || [];
  },

  getPayouts: async () => {
    const res = await api.get("/admin/wallet/pending");
    return res.data.data || [];
  },

  togglePublish: async (id: string) => {
    await api.put(`/admin/news/${id}/publish`);
  },

  toggleBreaking: async (id: string) => {
    await api.put(`/admin/news/${id}/breaking`);
  },

  toggleFeatured: async (id: string) => {
    await api.put(`/admin/news/${id}/featured`);
  },

  deleteNews: async (id: string) => {
    await api.delete(`/admin/news/${id}`);
  },

  reviewCitizenSubmission: async (
    id: string,
    status: "approved" | "rejected",
    note?: string
  ) => {
    await api.put(`/admin/citizen/submission/${id}/review`, {
      status,
      reviewNote: note,
    });
  },

  toggleBan: async (id: string) => {
    const res = await api.put(`/admin/users/${id}/ban`);
    return res.data;
  },

  deletePoll: async (id: string) => {
    await api.delete(`/admin/polls/${id}`);
  },

  updatePoll: async (id: string, data: any) => {
    const res = await api.put(`/admin/polls/${id}`, data);
    return res.data;
  },

  handlePayout: async (id: string, action: "approve" | "reject") => {
    await api.post(`/admin/wallet/${id}/${action}`);
  },
};
