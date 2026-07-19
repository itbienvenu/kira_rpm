import { apiClient } from "@/lib/api-client";
import type {
  ApiSuccess,
  AssignmentListData,
  AssignmentPublic,
  OverviewStats,
  PoseLibrary,
} from "@/types/api";

export async function fetchPoseLibrary(): Promise<PoseLibrary> {
  const { data } = await apiClient.get<ApiSuccess<PoseLibrary>>("/api/v1/exercises");
  return data.data;
}

export async function listPatientAssignments(patientId: string): Promise<AssignmentListData> {
  const { data } = await apiClient.get<ApiSuccess<AssignmentListData>>(
    `/api/v1/assignments/patient/${patientId}`,
  );
  return data.data;
}

export async function createAssignment(
  patientId: string,
  body: {
    exercise_code: string;
    target_reps: number;
    sessions_per_week: number;
    notes?: string;
  },
): Promise<AssignmentPublic> {
  const { data } = await apiClient.post<ApiSuccess<AssignmentPublic>>(
    `/api/v1/assignments/patient/${patientId}`,
    body,
  );
  return data.data;
}

export async function updateAssignmentStatus(
  assignmentId: string,
  status: string,
): Promise<AssignmentPublic> {
  const { data } = await apiClient.patch<ApiSuccess<AssignmentPublic>>(
    `/api/v1/assignments/${assignmentId}`,
    { status },
  );
  return data.data;
}

export async function fetchOverview(): Promise<OverviewStats> {
  const { data } = await apiClient.get<ApiSuccess<OverviewStats>>("/api/v1/assignments/overview");
  return data.data;
}
