import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const secureStorage = {
  getItem: async (name: string) => {
    if (Platform.OS === "web") return AsyncStorage.getItem(name);
    return SecureStore.getItemAsync(name);
  },
  setItem: async (name: string, value: string) => {
    if (Platform.OS === "web") return AsyncStorage.setItem(name, value);
    return SecureStore.setItemAsync(name, value);
  },
  removeItem: async (name: string) => {
    if (Platform.OS === "web") return AsyncStorage.removeItem(name);
    return SecureStore.deleteItemAsync(name);
  },
};

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  role: string | null;
  userId: string | null;
  fullName: string | null;
  consentAccepted: boolean;
  setSession: (p: {
    accessToken: string;
    refreshToken: string;
    role: string;
    userId: string;
    fullName?: string | null;
  }) => void;
  setTokens: (access: string, refresh: string) => void;
  setProfile: (name: string) => void;
  acceptConsent: () => void;
  clearSession: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      role: null,
      userId: null,
      fullName: null,
      consentAccepted: false,
      setSession: ({ accessToken, refreshToken, role, userId, fullName }) =>
        set({
          accessToken,
          refreshToken,
          role,
          userId,
          fullName: fullName ?? null,
        }),
      setTokens: (accessToken, refreshToken) => set({ accessToken, refreshToken }),
      setProfile: (fullName) => set({ fullName }),
      acceptConsent: () => set({ consentAccepted: true }),
      clearSession: () =>
        set({
          accessToken: null,
          refreshToken: null,
          role: null,
          userId: null,
          fullName: null,
        }),
    }),
    {
      name: "kira-patient-auth",
      storage: createJSONStorage(() => secureStorage),
      partialize: (s) => ({
        accessToken: s.accessToken,
        refreshToken: s.refreshToken,
        role: s.role,
        userId: s.userId,
        fullName: s.fullName,
        consentAccepted: s.consentAccepted,
      }),
    },
  ),
);
