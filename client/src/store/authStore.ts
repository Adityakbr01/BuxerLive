import { create } from "zustand";
import api from "@/lib/api";
import {
  getCachedUser,
  getToken,
  setCachedUser,
  setTokens,
  clearCachedUser,
  clearTokens,
} from "@/lib/storage";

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

function toCachedUser(user: User): User {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    username: user.username,
    bio: user.bio,
    phone: user.phone,
    role: user.role,
    location: user.location,
    preferredCategories: user.preferredCategories,
    preferredLanguage: user.preferredLanguage,
    isVerified: user.isVerified,
    wallet: user.wallet,
    referral: user.referral
      ? {
          code: user.referral.code,
          totalReferrals: user.referral.totalReferrals,
          totalEarned: user.referral.totalEarned,
        }
      : undefined,
    stats: user.stats,
    streak: user.streak,
    points: user.points,
    level: user.level,
  };
}

async function persistCachedUser(user: User | null) {
  if (user) {
    await setCachedUser(toCachedUser(user));
  } else {
    await clearCachedUser();
  }
}

function shouldClearAuth(error: unknown) {
  const status = (error as { response?: { status?: number } })?.response?.status;
  return status === 401 || status === 403 || status === 404;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: (user) => {
    set({ user, isAuthenticated: !!user });
    void persistCachedUser(user);
  },

  login: async (token, refreshToken, user) => {
    await setTokens(token, refreshToken);
    await persistCachedUser(user);
    set({ user, isAuthenticated: true, isLoading: false });
  },

  logout: async () => {
    await api.post("/auth/logout").catch(() => {});
    await clearTokens();
    await clearCachedUser();
    set({ user: null, isAuthenticated: false, isLoading: false });
  },

  hydrate: async () => {
    const token = await getToken();
    if (!token) {
      await clearCachedUser();
      set({ isLoading: false });
      return;
    }

    const cachedUser = await getCachedUser<User>();
    if (cachedUser) {
      set({ user: cachedUser, isAuthenticated: true, isLoading: false });
    }

    try {
      const { data } = await api.get("/auth/me");
      const user = data.data ?? data;
      await persistCachedUser(user);
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (error) {
      if (cachedUser && !shouldClearAuth(error)) {
        set({ user: cachedUser, isAuthenticated: true, isLoading: false });
        return;
      }
      await clearTokens();
      await clearCachedUser();
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
