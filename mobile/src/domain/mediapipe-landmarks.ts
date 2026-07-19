import { calculateAngleDegrees, type PoseFrameSample } from "./joint-angle";

/** MediaPipe Pose Landmarker indices (BlazePose 33). */
export const MP_POSE = {
  NOSE: 0,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
} as const;

export type MpLandmark = {
  x: number;
  y: number;
  z: number;
  visibility?: number;
};

const NAME_TO_INDEX: Record<string, number> = {
  LEFT_SHOULDER: MP_POSE.LEFT_SHOULDER,
  RIGHT_SHOULDER: MP_POSE.RIGHT_SHOULDER,
  LEFT_ELBOW: MP_POSE.LEFT_ELBOW,
  RIGHT_ELBOW: MP_POSE.RIGHT_ELBOW,
  LEFT_WRIST: MP_POSE.LEFT_WRIST,
  RIGHT_WRIST: MP_POSE.RIGHT_WRIST,
  LEFT_HIP: MP_POSE.LEFT_HIP,
  RIGHT_HIP: MP_POSE.RIGHT_HIP,
  LEFT_KNEE: MP_POSE.LEFT_KNEE,
  RIGHT_KNEE: MP_POSE.RIGHT_KNEE,
  LEFT_ANKLE: MP_POSE.LEFT_ANKLE,
  RIGHT_ANKLE: MP_POSE.RIGHT_ANKLE,
};

export type ExerciseJointConfig = {
  vertex: string;
  point_a: string;
  point_b: string;
  primary_joint: string;
};

/**
 * Convert MediaPipe pose landmarks → clinical angle sample.
 * Returns null when the body is not visible enough to trust.
 */
export function poseLandmarksToSample(
  pose: MpLandmark[],
  elapsedMs: number,
  joints: ExerciseJointConfig,
): PoseFrameSample | null {
  if (!pose || pose.length < 29) return null;

  const vIdx = NAME_TO_INDEX[joints.vertex];
  const aIdx = NAME_TO_INDEX[joints.point_a];
  const bIdx = NAME_TO_INDEX[joints.point_b];
  if (vIdx == null || aIdx == null || bIdx == null) return null;

  const vertex = pose[vIdx];
  const pointA = pose[aIdx];
  const pointB = pose[bIdx];
  if (!vertex || !pointA || !pointB) return null;

  const confidence = Math.min(
    vertex.visibility ?? 0,
    pointA.visibility ?? 0,
    pointB.visibility ?? 0,
  );
  if (confidence < 0.35) return null;

  const angle = calculateAngleDegrees(
    [vertex.x, vertex.y],
    [pointA.x, pointA.y],
    [pointB.x, pointB.y],
  );

  const landmarkNames = [
    "LEFT_SHOULDER",
    "RIGHT_SHOULDER",
    "LEFT_ELBOW",
    "RIGHT_ELBOW",
    "LEFT_WRIST",
    "RIGHT_WRIST",
    "LEFT_HIP",
    "RIGHT_HIP",
    "LEFT_KNEE",
    "RIGHT_KNEE",
    "LEFT_ANKLE",
    "RIGHT_ANKLE",
  ] as const;

  return {
    t_ms: elapsedMs,
    angle_deg: Math.round(angle * 10) / 10,
    confidence: Math.min(0.99, Math.max(0, confidence)),
    landmarks: landmarkNames.map((name) => {
      const lm = pose[NAME_TO_INDEX[name]];
      return {
        name,
        x: lm?.x ?? 0,
        y: lm?.y ?? 0,
        z: lm?.z ?? 0,
        visibility: lm?.visibility ?? 0,
      };
    }),
  };
}
