import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const isWeb = Platform.OS === "web";

export const storage = {
  async set(key: string, value: string) {
    if (isWeb) {
      try {
        localStorage.setItem(key, value);
      } catch {}
    } else {
      await SecureStore.setItemAsync(key, value);
    }
  },
  async getString(key: string) {
    if (isWeb) {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    } else {
      return await SecureStore.getItemAsync(key);
    }
  },
  async remove(key: string) {
    if (isWeb) {
      try {
        localStorage.removeItem(key);
      } catch {}
    } else {
      await SecureStore.deleteItemAsync(key);
    }
  },
};

export async function getToken() {
  return await storage.getString("token");
}

export async function getRefreshToken() {
  return await storage.getString("refreshToken");
}

export async function setTokens(token: string, refreshToken: string) {
  await storage.set("token", token);
  await storage.set("refreshToken", refreshToken);
}

export async function clearTokens() {
  await storage.remove("token");
  await storage.remove("refreshToken");
}

const CACHED_USER_KEY = "cachedUser";

export async function getCachedUser<T>() {
  const raw = await storage.getString(CACHED_USER_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as T;
  } catch {
    await storage.remove(CACHED_USER_KEY);
    return null;
  }
}

export async function setCachedUser(user: unknown) {
  try {
    await storage.set(CACHED_USER_KEY, JSON.stringify(user));
  } catch {
    // Cached profile is a best-effort startup optimization.
  }
}

export async function clearCachedUser() {
  await storage.remove(CACHED_USER_KEY);
}
