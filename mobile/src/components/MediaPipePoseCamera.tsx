import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useFrameProcessor,
} from "react-native-vision-camera";
import { Worklets } from "react-native-worklets-core";
import type { HandDetectionResult } from "expo-vision-camera-v4-mediapipe";
import {
  poseLandmarksToSample,
  type ExerciseJointConfig,
} from "../domain/mediapipe-landmarks";
import type { PoseFrameSample } from "../domain/joint-angle";
import type { Frame } from "react-native-vision-camera";

declare function detectHandLandmarks(frame: Frame): HandDetectionResult | null;

type Props = {
  active: boolean;
  joints: ExerciseJointConfig;
  onSample: (sample: PoseFrameSample) => void;
  onLostTracking: (reason: string) => void;
};

/**
 * Real on-device MediaPipe Pose via VisionCamera frame processor.
 * Android development build only — not Expo Go.
 */
export function MediaPipePoseCamera({ active, joints, onSample, onLostTracking }: Props) {
  const device = useCameraDevice("front");
  const { hasPermission, requestPermission } = useCameraPermission();
  const startMs = useRef(Date.now());
  const jointsRef = useRef(joints);
  jointsRef.current = joints;
  const [readyError, setReadyError] = useState<string | null>(null);

  useEffect(() => {
    if (!hasPermission) {
      void requestPermission();
    }
  }, [hasPermission, requestPermission]);

  useEffect(() => {
    startMs.current = Date.now();
  }, [active]);

  const pushSample = useCallback(
    (sample: PoseFrameSample) => {
      onSample(sample);
    },
    [onSample],
  );

  const pushLost = useCallback(
    (reason: string) => {
      onLostTracking(reason);
    },
    [onLostTracking],
  );

  const onNativeResult = useMemo(
    () =>
      Worklets.createRunOnJS((result: HandDetectionResult | null) => {
        if (!result || result.error) {
          pushLost(result?.error ?? "no_pose");
          return;
        }
        if (!result.pose || result.pose.length < 29) {
          pushLost("body_not_visible");
          return;
        }
        const elapsed = Date.now() - startMs.current;
        const sample = poseLandmarksToSample(result.pose, elapsed, jointsRef.current);
        if (!sample) {
          pushLost("low_joint_confidence");
          return;
        }
        pushSample(sample);
      }),
    [pushLost, pushSample],
  );

  const frameProcessor = useFrameProcessor(
    (frame) => {
      "worklet";
      if (typeof detectHandLandmarks !== "function") {
        return;
      }
      const result = detectHandLandmarks(frame);
      onNativeResult(result);
    },
    [onNativeResult],
  );

  useEffect(() => {
    if (Platform.OS !== "android") {
      setReadyError("MediaPipe pose requires the Android native build.");
    }
  }, []);

  if (Platform.OS !== "android") {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackText}>
          Use the Android development build for real MediaPipe pose.
        </Text>
      </View>
    );
  }

  if (!hasPermission) {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackText}>Camera permission required</Text>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackText}>No front camera found</Text>
      </View>
    );
  }

  if (readyError) {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackText}>{readyError}</Text>
      </View>
    );
  }

  return (
    <Camera
      style={StyleSheet.absoluteFill}
      device={device}
      isActive={active}
      pixelFormat="yuv"
      frameProcessor={frameProcessor}
    />
  );
}

const styles = StyleSheet.create({
  fallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#123",
    padding: 16,
  },
  fallbackText: { color: "#d9efef", textAlign: "center" },
});
