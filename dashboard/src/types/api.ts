export type ApiSuccess<T> = {
  success: true;
  data: T;
  metadata: { timestamp: string };
};

export type ApiError = {
  success: false;
  error_code: string;
  message: string;
  details?: Record<string, unknown>;
};

export type TokenPayload = {
  access_token: string;
  refresh_token: string;
  token_type: string;
  role: string;
  user_id: string;
};

export type UserPublic = {
  id: string;
  email: string;
  full_name: string;
  role: string;
  assigned_doctor_id?: string | null;
};

export type PatientListData = {
  items: UserPublic[];
  total_count: number;
  limit: number;
  offset: number;
};

export type SessionPublic = {
  id: string;
  client_generated_id: string;
  patient_id: string;
  exercise_code: string;
  pose_library_version: string;
  started_at: string;
  ended_at: string;
  reps_completed: number;
  max_angle_deg: number;
  min_angle_deg: number;
  avg_confidence: number;
  compensation_events: Array<{ rule: string; count: number }> | Record<string, unknown>;
  landmarks_summary: {
    primary_joint: string;
    samples: Array<{ t_ms: number; angle_deg: number; confidence: number }>;
  };
};

export type SessionListData = {
  items: SessionPublic[];
  total_count: number;
  limit: number;
  offset: number;
};

export type ExerciseName = {
  en: string;
  fr?: string;
  rw?: string;
};

export type PoseExercise = {
  code: string;
  name: ExerciseName;
  primary_joint: string;
  min_angle_deg: number;
  max_angle_deg: number;
  target_reps: number;
};

export type PoseLibrary = {
  version: string;
  status?: string;
  exercises: PoseExercise[];
};

export type AssignmentPublic = {
  id: string;
  patient_id: string;
  doctor_id: string;
  exercise_code: string;
  target_reps: number;
  sessions_per_week: number;
  notes: string | null;
  status: "ACTIVE" | "COMPLETED" | "CANCELLED" | string;
  created_at: string;
  updated_at: string;
  exercise_name?: ExerciseName | null;
};

export type AssignmentListData = {
  items: AssignmentPublic[];
  total_count: number;
  limit: number;
  offset: number;
};

export type OverviewStats = {
  patient_count: number;
  active_assignments: number;
};
