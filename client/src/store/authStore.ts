import { create } from "zustand";
import api from "@/lib/api";
import { getToken, setTokens, clearTokens } from "@/lib/storage";

export interface User {
  _id: string;
  googleId?: string;
  name: string;
  email?: string;
  avatar?: string;
  username?: string;
  bio?: string;
  phone?: string;
  role: string;
  location?: { district: string; area?: string };
  preferredCategories?: string[];
  preferredLanguage?: 'hindi' | 'english';
  isVerified?: boolean;
  wallet?: { coins: number; withdrawn: number; pending: number };
  referral?: { code?: string; totalReferrals?: number; totalEarned?: number };
  stats?: { totalNewsRead: number; totalShares: number; totalComments: number; totalLikes: number };
  streak?: { current: number; longest: number };
  points?: number;
  level?: number;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  login: (token: string, refreshToken: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: (user) => set({ user, isAuthenticated: !!user }),

  login: async (token, refreshToken, user) => {
    await setTokens(token, refreshToken);
    set({ user, isAuthenticated: true, isLoading: false });
  },

  logout: async () => {
    await clearTokens();
    set({ user: null, isAuthenticated: false, isLoading: false });
    api.post("/auth/logout").catch(() => {});
  },

  hydrate: async () => {
    const token = await getToken();
    if (!token) {
      set({ isLoading: false });
      return;
    }
    try {
      const { data } = await api.get("/auth/me");
      const user = data.data ?? data;
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      await clearTokens();
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
