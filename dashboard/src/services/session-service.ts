import { apiClient } from "@/lib/api-client";
import type { ApiSuccess, SessionListData } from "@/types/api";

export async function listPatientSessions(
  patientId: string,
  limit = 50,
  offset = 0,
): Promise<SessionListData> {
  const { data } = await apiClient.get<ApiSuccess<SessionListData>>(
    `/api/v1/sessions/patient/${patientId}`,
    { params: { limit, offset } },
  );
  return data.data;
}
