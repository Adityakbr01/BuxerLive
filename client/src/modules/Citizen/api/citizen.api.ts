import api from "@/lib/api";

export const citizenApi = {
  getMySubmissions: async () => {
    const res = await api.get("/citizen/my-submissions");
    return res.data.data || [];
  },

  submit: async (data: any) => {
    const res = await api.post("/citizen/submit", data);
    return res.data;
  },
};
