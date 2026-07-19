import { apiClient } from "@/lib/api-client";
import type { ApiSuccess, TokenPayload, UserPublic } from "@/types/api";

export async function login(email: string, password: string): Promise<TokenPayload> {
  const { data } = await apiClient.post<ApiSuccess<TokenPayload>>("/api/v1/auth/login", {
    email,
    password,
  });
  return data.data;
}

export async function fetchMe(): Promise<UserPublic> {
  const { data } = await apiClient.get<ApiSuccess<UserPublic>>("/api/v1/auth/me");
  return data.data;
}
