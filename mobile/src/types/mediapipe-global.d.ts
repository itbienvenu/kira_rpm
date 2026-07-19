import type { Frame } from "react-native-vision-camera";
import type { HandDetectionResult } from "expo-vision-camera-v4-mediapipe";

/**
 * Native MediaPipe frame processor (injected by expo-vision-camera-v4-mediapipe).
 * Available inside VisionCamera worklets on Android development builds only.
 */
declare global {
  // eslint-disable-next-line no-var
  var detectHandLandmarks: ((frame: Frame) => HandDetectionResult | null) | undefined;
}

export {};
