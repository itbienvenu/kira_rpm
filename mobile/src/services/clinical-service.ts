import { apiClient } from "../api/client";
import type {
  ApiSuccess,
  AssignmentPublic,
  PoseLibrary,
  SessionUpload,
} from "../types/api";

export async function fetchPoseLibrary(): Promise<PoseLibrary> {
  const { data } = await apiClient.get<ApiSuccess<PoseLibrary>>("/api/v1/exercises");
  return data.data;
}

export async function listMyAssignments(patientId: string): Promise<AssignmentPublic[]> {
  const { data } = await apiClient.get<
    ApiSuccess<{ items: AssignmentPublic[]; total_count: number }>
  >(`/api/v1/assignments/patient/${patientId}`);
  return data.data.items.filter((a) => a.status === "ACTIVE");
}

export async function uploadSession(body: SessionUpload): Promise<unknown> {
  const { data } = await apiClient.post("/api/v1/sessions", body);
  return data.data;
}
