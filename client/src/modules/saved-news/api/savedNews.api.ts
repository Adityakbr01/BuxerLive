import api from "@/lib/api";

export const savedNewsApi = {
  getSaved: async () => {
    const res = await api.get("/user/saved");
    return res.data.data || [];
  },
};
