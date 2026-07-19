import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useTranslation } from "react-i18next";
import { MediaPipePoseCamera } from "../components/MediaPipePoseCamera";
import { getApiErrorMessage } from "../api/client";
import { newClientId } from "../domain/id";
import type { PoseFrameSample } from "../domain/joint-angle";
import {
  countRepFromAngles,
  OnDeviceHeuristicPoseEngine,
} from "../domain/on-device-pose-engine";
import {
  messageForNewRep,
  resolveCoachMessage,
  type CoachIntent,
} from "../domain/session-coach";
import { fetchPoseLibrary, uploadSession } from "../services/clinical-service";
import { enqueueSession } from "../services/offline-queue";
import { speakCoach, stopCoachVoice } from "../services/voice-coach";
import type { AssignmentPublic, PoseExercise, SessionUpload } from "../types/api";
import { useNativeMediaPipe } from "../utils/runtime";

type Props = {
  route: { params: { assignment: AssignmentPublic } };
  navigation: { goBack: () => void };
};

export function SessionScreen({ route, navigation }: Props) {
  const nativeMp = useNativeMediaPipe();
  const { t, i18n } = useTranslation();
  const assignment = route.params.assignment;
  const lang = i18n.language.startsWith("en") ? "en" : "rw";
  const [permission, requestPermission] = useCameraPermissions();

  const [running, setRunning] = useState(false);
  const [angle, setAngle] = useState(0);
  const [confidence, setConfidence] = useState(0);
  const [reps, setReps] = useState(0);
  const [coachText, setCoachText] = useState("");
  const [coachIntent, setCoachIntent] = useState<CoachIntent | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exercise, setExercise] = useState<PoseExercise | null>(null);
  const [libraryVersion, setLibraryVersion] = useState("0.1.0-mock");

  const samplesRef = useRef<Array<{ t_ms: number; angle_deg: number; confidence: number }>>([]);
  const startedAtRef = useRef<string | null>(null);
  const heuristic = useMemo(() => new OnDeviceHeuristicPoseEngine(), []);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startMsRef = useRef(0);
  const lastIntentRef = useRef<CoachIntent | null>(null);
  const lastRepsRef = useRef(0);
  const exerciseRef = useRef<PoseExercise | null>(null);
  const lastJsTickRef = useRef(0);

  const fallbacks = useMemo(
    () => ({
      framing: t("coach.framing"),
      start: t("coach.start"),
      low_confidence: t("coach.lowConfidence"),
      too_fast: t("coach.tooFast"),
      too_slow: t("coach.tooSlow"),
      incorrect_form: t("coach.incorrectForm"),
      encourage: t("coach.encourage"),
      encourage_flex: t("coach.encourageFlex"),
      encourage_extend: t("coach.encourageExtend"),
      almost_done: t("coach.almostDone"),
      complete: t("coach.complete"),
      rep_done: t("coach.repDone"),
    }),
    [t],
  );

  const joints = useMemo(
    () => ({
      vertex: exercise?.vertex ?? "LEFT_KNEE",
      point_a: exercise?.point_a ?? "LEFT_HIP",
      point_b: exercise?.point_b ?? "LEFT_ANKLE",
      primary_joint: exercise?.primary_joint ?? "LEFT_KNEE",
    }),
    [exercise],
  );

  useEffect(() => {
    void (async () => {
      try {
        const lib = await fetchPoseLibrary();
        setLibraryVersion(lib.version);
        const found = lib.exercises.find((e) => e.code === assignment.exercise_code) ?? null;
        setExercise(found);
        exerciseRef.current = found;
        if (found) {
          heuristic.configure({
            minAngle: found.min_angle_deg,
            maxAngle: found.max_angle_deg,
            primaryJoint: found.primary_joint,
          });
        }
        setCoachText(fallbacks.framing);
        setCoachIntent("framing");
        void speakCoach(fallbacks.framing, lang);
      } catch (err) {
        setError(getApiErrorMessage(err, t("common.error")));
      }
    })();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      stopCoachVoice();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignment.exercise_code]);

  function applyCoach(msg: ReturnType<typeof resolveCoachMessage>) {
    if (!msg) return;
    setCoachText(msg.text);
    setCoachIntent(msg.intent);
    lastIntentRef.current = msg.intent;
    if (msg.speak) void speakCoach(msg.text, lang);
  }

  function processFrame(frame: PoseFrameSample) {
    if (!running) return;
    setAngle(frame.angle_deg);
    setConfidence(frame.confidence);

    if (frame.confidence >= 0.5) {
      samplesRef.current.push({
        t_ms: frame.t_ms,
        angle_deg: frame.angle_deg,
        confidence: frame.confidence,
      });
    }

    const ex = exerciseRef.current;
    let nextReps = 0;
    if (ex) {
      nextReps = Math.min(
        assignment.target_reps,
        countRepFromAngles(samplesRef.current, ex.min_angle_deg, ex.max_angle_deg),
      );
      setReps(nextReps);
    }

    if (nextReps > lastRepsRef.current) {
      lastRepsRef.current = nextReps;
      applyCoach(messageForNewRep(nextReps, assignment.target_reps, fallbacks));
      return;
    }

    applyCoach(
      resolveCoachMessage({
        running: true,
        exercise: ex,
        lang,
        confidence: frame.confidence,
        angle: frame.angle_deg,
        reps: nextReps,
        targetReps: assignment.target_reps,
        samples: samplesRef.current,
        lastIntent: lastIntentRef.current,
        elapsedMs: Date.now() - startMsRef.current,
        fallbacks,
      }),
    );
  }

  const onSample = useCallback(
    (frame: PoseFrameSample) => {
      if (!running) return;
      const now = Date.now();
      if (now - lastJsTickRef.current < 90) return;
      lastJsTickRef.current = now;
      processFrame(frame);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [running, assignment.target_reps, fallbacks, lang],
  );

  const onLostTracking = useCallback(() => {
    if (!running) return;
    const now = Date.now();
    if (now - lastJsTickRef.current < 400) return;
    lastJsTickRef.current = now;
    setConfidence(0);
    applyCoach({
      intent: "low_confidence",
      text: fallbacks.low_confidence,
      speak: lastIntentRef.current !== "low_confidence",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, fallbacks]);

  function startSession() {
    setError(null);
    samplesRef.current = [];
    setReps(0);
    lastRepsRef.current = 0;
    lastIntentRef.current = null;
    startedAtRef.current = new Date().toISOString();
    startMsRef.current = Date.now();
    setRunning(true);
    applyCoach({ intent: "start", text: fallbacks.start, speak: true });

    if (!nativeMp) {
      heuristic.start(assignment.exercise_code);
      timerRef.current = setInterval(() => {
        const frame = heuristic.tick(Date.now() - startMsRef.current);
        processFrame(frame);
      }, 120);
    }
  }

  async function finishSession() {
    if (timerRef.current) clearInterval(timerRef.current);
    heuristic.stop();
    setRunning(false);
    setSaving(true);
    setError(null);
    stopCoachVoice();

    const samples = samplesRef.current;
    if (samples.length === 0) {
      setSaving(false);
      setError(t("common.error"));
      return;
    }

    const angles = samples.map((s) => s.angle_deg);
    const confidences = samples.map((s) => s.confidence);
    const payload: SessionUpload = {
      client_generated_id: newClientId(),
      exercise_code: assignment.exercise_code,
      pose_library_version: libraryVersion,
      started_at: startedAtRef.current ?? new Date().toISOString(),
      ended_at: new Date().toISOString(),
      reps_completed: reps,
      max_angle_deg: Math.max(...angles),
      min_angle_deg: Math.min(...angles),
      avg_confidence:
        confidences.reduce((a, b) => a + b, 0) / Math.max(1, confidences.length),
      compensation_events: [],
      landmarks_summary: {
        primary_joint: exercise?.primary_joint ?? "LEFT_KNEE",
        samples: samples.slice(0, 40),
      },
    };

    try {
      await uploadSession(payload);
      applyCoach({ intent: "complete", text: t("session.done"), speak: true });
      setTimeout(() => navigation.goBack(), 1200);
    } catch {
      await enqueueSession(payload);
      applyCoach({
        intent: "complete",
        text: `${t("session.done")} · offline`,
        speak: true,
      });
      setTimeout(() => navigation.goBack(), 1400);
    } finally {
      setSaving(false);
    }
  }

  if (!nativeMp && !permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#0b6b6b" />
      </View>
    );
  }

  if (!nativeMp && permission && !permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.privacy}>{t("session.privacy")}</Text>
        <Pressable style={styles.btn} onPress={() => void requestPermission()}>
          <Text style={styles.btnText}>Camera</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <Pressable onPress={() => navigation.goBack()} disabled={running || saving}>
          <Text style={styles.back}>←</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{t("session.title")}</Text>
          <Text style={styles.engine}>
            {nativeMp
              ? t("session.engine", { engine: "MediaPipe" })
              : t("session.engineExpoGo")}
          </Text>
        </View>
      </View>
      <Text style={styles.privacy}>{t("session.privacy")}</Text>

      <View style={[styles.coachCard, intentStyle(coachIntent)]}>
        <Text style={styles.coachLabel}>{t("coach.label")}</Text>
        <Text style={styles.coachText}>{coachText || t("coach.framing")}</Text>
      </View>

      <View style={styles.cameraBox}>
        {nativeMp ? (
          <MediaPipePoseCamera
            active
            joints={joints}
            onSample={onSample}
            onLostTracking={onLostTracking}
          />
        ) : (
          <CameraView style={StyleSheet.absoluteFill} facing="front" />
        )}
        <View style={styles.overlay}>
          <Text style={styles.metric}>
            {t("session.reps")}: {reps}/{assignment.target_reps}
          </Text>
          <Text style={styles.metric}>
            {t("session.angle")}: {angle.toFixed(1)}°
          </Text>
          <Text style={styles.metric}>
            {t("session.confidence")}: {(confidence * 100).toFixed(0)}%
          </Text>
        </View>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.actions}>
        {!running ? (
          <Pressable style={styles.btn} onPress={startSession} disabled={saving}>
            <Text style={styles.btnText}>{t("session.start")}</Text>
          </Pressable>
        ) : (
          <Pressable style={styles.btnDanger} onPress={() => void finishSession()} disabled={saving}>
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>{t("session.finish")}</Text>
            )}
          </Pressable>
        )}
      </View>
    </View>
  );
}

function intentStyle(intent: CoachIntent | null) {
  if (intent === "incorrect_form" || intent === "low_confidence") return styles.coachWarn;
  if (intent === "too_fast" || intent === "too_slow") return styles.coachPace;
  if (intent === "complete" || intent === "rep_done") return styles.coachGood;
  return null;
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: "#0b171d", padding: 16, paddingTop: 52 },
  topRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  back: { color: "#9db0ba", fontSize: 22, paddingRight: 4 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  title: { color: "#fff", fontSize: 20, fontWeight: "700" },
  engine: { color: "#7ec8c8", fontSize: 11, marginTop: 2 },
  privacy: { color: "#9db0ba", marginTop: 6, marginBottom: 10, fontSize: 12 },
  coachCard: {
    backgroundColor: "#123a3a",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#1f6b6b",
    minHeight: 88,
  },
  coachWarn: { backgroundColor: "#3a2212", borderColor: "#b54708" },
  coachPace: { backgroundColor: "#2a2a12", borderColor: "#a15c07" },
  coachGood: { backgroundColor: "#123a28", borderColor: "#087443" },
  coachLabel: {
    color: "#7ec8c8",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.4,
    marginBottom: 6,
    textTransform: "uppercase",
  },
  coachText: { color: "#fff", fontSize: 20, fontWeight: "700", lineHeight: 28 },
  cameraBox: {
    flex: 1,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#123",
  },
  overlay: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 12,
    backgroundColor: "rgba(0,0,0,0.55)",
    borderRadius: 12,
    padding: 12,
  },
  metric: { color: "#fff", fontWeight: "600", marginBottom: 4 },
  error: { color: "#f97066", marginTop: 8, textAlign: "center" },
  actions: { marginTop: 14, marginBottom: 12 },
  btn: {
    backgroundColor: "#0b6b6b",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  btnDanger: {
    backgroundColor: "#085555",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontWeight: "700" },
});
