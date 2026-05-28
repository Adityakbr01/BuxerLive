import api from "@/lib/api";

export const managePollApi = {
  create: async (data: any) => {
    const res = await api.post("/admin/polls", data);
    return res.data;
  },
};
