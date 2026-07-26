import axios, { type AxiosError } from "axios";
import Constants from "expo-constants";
import type { ApiError, ApiSuccess } from "../types/api";
import { useAuthStore } from "../store/auth-store";

/** Wi‑Fi / LAN API for phone testing — baked at build from EXPO_PUBLIC_API_BASE_URL. */
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ??
  (Constants.expoConfig?.extra as { apiBaseUrl?: string } | undefined)?.apiBaseUrl ??
  "http://192.168.1.178:8000";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 20000,
});

apiClient.interceptors.request.use(async (config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Free ngrok serves an interstitial HTML page unless this header is set
  if (API_BASE_URL.includes("ngrok")) {
    config.headers["ngrok-skip-browser-warning"] = "true";
  }
  return config;
});

apiClient.interceptors.response.use(
  (r) => r,
  async (error: AxiosError<ApiError>) => {
    const original = error.config;
    if (!original || error.response?.status !== 401) {
      return Promise.reject(error);
    }
    if (original.url?.includes("/auth/login") || original.url?.includes("/auth/refresh")) {
      return Promise.reject(error);
    }
    const refresh = useAuthStore.getState().refreshToken;
    if (!refresh) {
      useAuthStore.getState().clearSession();
      return Promise.reject(error);
    }
    try {
      const { data } = await axios.post<ApiSuccess<{ access_token: string; refresh_token: string }>>(
        `${API_BASE_URL}/api/v1/auth/refresh`,
        { refresh_token: refresh },
      );
      useAuthStore.getState().setTokens(data.data.access_token, data.data.refresh_token);
      original.headers.Authorization = `Bearer ${data.data.access_token}`;
      return apiClient.request(original);
    } catch {
      useAuthStore.getState().clearSession();
      return Promise.reject(error);
    }
  },
);

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiError>(error)) {
    if (!error.response) {
      return "Nta murandasi. Reba ko API ikora cyangwa offline queue.";
    }
    return error.response.data?.message ?? fallback;
  }
  return fallback;
}
