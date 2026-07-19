import Constants from "expo-constants";
import { Platform } from "react-native";

/** True inside Expo Go — custom native MediaPipe is unavailable there. */
export function isExpoGo(): boolean {
  return Constants.appOwnership === "expo";
}

/** Use real MediaPipe on Android native APK / development builds. */
export function useNativeMediaPipe(): boolean {
  return Platform.OS === "android" && !isExpoGo();
}
