import { apiClient } from "@/lib/api-client";
import type { ApiSuccess, PatientListData } from "@/types/api";

export async function listPatients(limit = 20, offset = 0): Promise<PatientListData> {
  const { data } = await apiClient.get<ApiSuccess<PatientListData>>("/api/v1/patients", {
    params: { limit, offset },
  });
  return data.data;
}
