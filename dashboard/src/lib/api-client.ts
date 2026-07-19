import axios, { type AxiosError } from "axios";
import type { ApiError, ApiSuccess } from "@/types/api";
import { useAuthStore } from "@/store/auth-store";

const baseURL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";

export const apiClient = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiError>) => {
    const original = error.config;
    if (!original || error.response?.status !== 401) {
      return Promise.reject(error);
    }
    if (original.url?.includes("/auth/login") || original.url?.includes("/auth/refresh")) {
      return Promise.reject(error);
    }

    const refreshToken = useAuthStore.getState().refreshToken;
    if (!refreshToken) {
      useAuthStore.getState().clearSession();
      return Promise.reject(error);
    }

    if (!refreshPromise) {
      refreshPromise = apiClient
        .post<ApiSuccess<{ access_token: string; refresh_token: string }>>("/api/v1/auth/refresh", {
          refresh_token: refreshToken,
        })
        .then((res) => {
          const data = res.data.data;
          useAuthStore.getState().setTokens(data.access_token, data.refresh_token);
          return data.access_token;
        })
        .catch(() => {
          useAuthStore.getState().clearSession();
          return null;
        })
        .finally(() => {
          refreshPromise = null;
        });
    }

    const newToken = await refreshPromise;
    if (!newToken) {
      return Promise.reject(error);
    }
    original.headers.Authorization = `Bearer ${newToken}`;
    return apiClient.request(original);
  },
);

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiError>(error)) {
    if (!error.response) {
      return "Cannot reach the API. Check that the backend is running and CORS allows this origin.";
    }
    const body = error.response.data;
    if (body?.message) {
      return body.error_code ? `${body.message} (${body.error_code})` : body.message;
    }
    return fallback;
  }
  return fallback;
}
