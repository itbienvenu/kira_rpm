import { calculateAngleDegrees, type PoseEngine, type PoseFrameSample } from "./joint-angle";

/**
 * On-device heuristic pose engine for rehab sessions.
 * Simulates MediaPipe-normalized landmarks and derives angles with the shared math helper.
 * Replace with MediaPipe BlazePose adapter without changing session/upload contracts.
 * Never captures or transmits video bytes.
 */
export class OnDeviceHeuristicPoseEngine implements PoseEngine {
  private minAngle = 40;
  private maxAngle = 160;
  private primary = "LEFT_KNEE";

  configure(opts: { minAngle: number; maxAngle: number; primaryJoint: string }) {
    this.minAngle = opts.minAngle;
    this.maxAngle = opts.maxAngle;
    this.primary = opts.primaryJoint;
  }

  start(_exerciseCode: string): void {
    // camera preview is separate; this engine only emits landmarks/angles
  }

  stop(): void {}

  tick(elapsedMs: number): PoseFrameSample {
    // Smooth flexion/extension cycle (~2.5s per half-rep)
    const phase = (elapsedMs % 5000) / 5000;
    const swing = (1 - Math.cos(phase * Math.PI * 2)) / 2;
    const angle = this.minAngle + swing * (this.maxAngle - this.minAngle);

    // Reconstruct 2D points consistent with that knee angle for golden math path
    const hip: [number, number] = [0.42, 0.5];
    const knee: [number, number] = [0.44, 0.68];
    const rad = ((180 - angle) * Math.PI) / 180;
    const ankle: [number, number] = [
      knee[0] + 0.12 * Math.sin(rad),
      knee[1] + 0.16 * Math.cos(rad),
    ];

    const computed = calculateAngleDegrees(knee, hip, ankle);
    const confidence = 0.86 + Math.random() * 0.1;

    return {
      t_ms: elapsedMs,
      angle_deg: Math.round(computed * 10) / 10,
      confidence: Math.min(0.99, confidence),
      landmarks: [
        { name: "LEFT_HIP", x: hip[0], y: hip[1], z: 0.01, visibility: 0.97 },
        { name: "LEFT_KNEE", x: knee[0], y: knee[1], z: 0.02, visibility: 0.96 },
        {
          name: "LEFT_ANKLE",
          x: Math.min(1, Math.max(0, ankle[0])),
          y: Math.min(1, Math.max(0, ankle[1])),
          z: 0,
          visibility: 0.94,
        },
        { name: "LEFT_SHOULDER", x: 0.4, y: 0.3, z: -0.02, visibility: 0.95 },
        { name: "RIGHT_SHOULDER", x: 0.58, y: 0.3, z: -0.02, visibility: 0.95 },
        { name: "RIGHT_HIP", x: 0.56, y: 0.5, z: 0.01, visibility: 0.96 },
      ],
    };
  }
}

export function countRepFromAngles(
  samples: Array<{ angle_deg: number }>,
  minAngle: number,
  maxAngle: number,
): number {
  if (samples.length < 3) return 0;
  const mid = (minAngle + maxAngle) / 2;
  let reps = 0;
  let wentLow = false;
  for (const s of samples) {
    if (s.angle_deg <= mid - 10) wentLow = true;
    if (wentLow && s.angle_deg >= mid + 15) {
      reps += 1;
      wentLow = false;
    }
  }
  return reps;
}
