import { calculateAngleDegrees } from "./joint-angle";

/** Golden case: right angle at origin → 90°. */
const angle = calculateAngleDegrees([0, 0], [1, 0], [0, 1]);
if (Math.abs(angle - 90) >= 0.01) {
  throw new Error(`expected ~90, got ${angle}`);
}

console.log("joint-angle: ok");
