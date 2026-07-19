/** Law of Cosines joint angle in degrees (0–180). Matches backend JointAngleCalculator. */
export function calculateAngleDegrees(
  vertex: [number, number],
  pointA: [number, number],
  pointB: [number, number],
): number {
  const ax = pointA[0] - vertex[0];
  const ay = pointA[1] - vertex[1];
  const bx = pointB[0] - vertex[0];
  const by = pointB[1] - vertex[1];
  const magA = Math.hypot(ax, ay);
  const magB = Math.hypot(bx, by);
  if (magA === 0 || magB === 0) {
    throw new Error("Zero-length vector");
  }
  const cos = Math.max(-1, Math.min(1, (ax * bx + ay * by) / (magA * magB)));
  return Math.round((Math.acos(cos) * 180) / Math.PI * 10000) / 10000;
}

export type PoseFrameSample = {
  t_ms: number;
  angle_deg: number;
  confidence: number;
  landmarks: Array<{ name: string; x: number; y: number; z: number; visibility: number }>;
};

/**
 * On-device pose engine interface.
 * Production: MediaPipe BlazePose implementation.
 * Current: heuristic engine that never leaves the device and emits landmark JSON only.
 */
export interface PoseEngine {
  start(exerciseCode: string): void;
  stop(): void;
  /** Called ~10Hz during a session; pure numbers, no video. */
  tick(elapsedMs: number): PoseFrameSample;
}
