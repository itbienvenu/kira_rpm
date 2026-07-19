import { create } from "zustand";
import { persist } from "zustand/middleware";

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  role: string | null;
  userId: string | null;
  fullName: string | null;
  setSession: (payload: {
    accessToken: string;
    refreshToken: string;
    role: string;
    userId: string;
    fullName?: string | null;
  }) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setProfile: (fullName: string) => void;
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
      clearSession: () =>
        set({
          accessToken: null,
          refreshToken: null,
          role: null,
          userId: null,
          fullName: null,
        }),
    }),
    { name: "kira-doctor-auth" },
  ),
);
