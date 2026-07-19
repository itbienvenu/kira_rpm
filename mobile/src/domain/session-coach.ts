import type { PoseExercise } from "../types/api";

export type CoachIntent =
  | "framing"
  | "start"
  | "encourage"
  | "too_slow"
  | "too_fast"
  | "incorrect_form"
  | "low_confidence"
  | "rep_done"
  | "almost_done"
  | "complete";

export type CoachMessage = {
  intent: CoachIntent;
  text: string;
  speak: boolean;
};

type Sample = { t_ms: number; angle_deg: number; confidence: number };

/**
 * Real-time clinical coach: pose numbers → Kinyarwanda feedback intents.
 * Not a chat LLM — edge pose AI drives localized rehab coaching.
 */
export function resolveCoachMessage(input: {
  running: boolean;
  exercise: PoseExercise | null;
  lang: "rw" | "en";
  confidence: number;
  angle: number;
  reps: number;
  targetReps: number;
  samples: Sample[];
  lastIntent: CoachIntent | null;
  elapsedMs: number;
  fallbacks: Record<string, string>;
}): CoachMessage | null {
  const { running, exercise, lang, confidence, angle, reps, targetReps, samples, lastIntent, elapsedMs, fallbacks } =
    input;

  if (!running) {
    return {
      intent: "framing",
      text: fallbacks.framing,
      speak: lastIntent !== "framing",
    };
  }

  if (confidence < 0.55) {
    return {
      intent: "low_confidence",
      text: fallbacks.low_confidence,
      speak: lastIntent !== "low_confidence",
    };
  }

  if (reps >= targetReps) {
    return {
      intent: "complete",
      text: fallbacks.complete,
      speak: lastIntent !== "complete",
    };
  }

  if (elapsedMs < 2500 && lastIntent !== "start") {
    return {
      intent: "start",
      text: fallbacks.start,
      speak: true,
    };
  }

  const fb = exercise?.feedback;
  const pace = estimateRepPaceMs(samples, exercise);
  if (pace && fb) {
    if (pace < 1800) {
      return {
        intent: "too_fast",
        text: pickLocalized(fb.too_fast, lang) ?? fallbacks.too_fast,
        speak: lastIntent !== "too_fast",
      };
    }
    if (pace > 6500) {
      return {
        intent: "too_slow",
        text: pickLocalized(fb.too_slow, lang) ?? fallbacks.too_slow,
        speak: lastIntent !== "too_slow",
      };
    }
  }

  if (exercise && samples.length > 25) {
    const recent = samples.slice(-40);
    const minA = Math.min(...recent.map((s) => s.angle_deg));
    const maxA = Math.max(...recent.map((s) => s.angle_deg));
    const span = maxA - minA;
    const needed = (exercise.max_angle_deg - exercise.min_angle_deg) * 0.45;
    if (span < needed && elapsedMs > 4000) {
      return {
        intent: "incorrect_form",
        text: pickLocalized(fb?.incorrect_form, lang) ?? fallbacks.incorrect_form,
        speak: lastIntent !== "incorrect_form",
      };
    }
  }

  if (reps > 0 && reps === targetReps - 1 && lastIntent !== "almost_done") {
    return {
      intent: "almost_done",
      text: fallbacks.almost_done,
      speak: true,
    };
  }

  // Celebrate a new rep (caller tracks previous reps)
  if (exercise) {
    const mid = (exercise.min_angle_deg + exercise.max_angle_deg) / 2;
    if (angle > mid + 20) {
      return {
        intent: "encourage",
        text: fallbacks.encourage_extend,
        speak: false,
      };
    }
    if (angle < mid - 20) {
      return {
        intent: "encourage",
        text: fallbacks.encourage_flex,
        speak: false,
      };
    }
  }

  return {
    intent: "encourage",
    text: fallbacks.encourage,
    speak: false,
  };
}

function pickLocalized(
  entry: { rw: string; en?: string } | undefined,
  lang: "rw" | "en",
): string | null {
  if (!entry) return null;
  if (lang === "en") return entry.en ?? entry.rw;
  return entry.rw;
}

/** Rough ms per completed half-cycle from angle extrema. */
function estimateRepPaceMs(samples: Sample[], exercise: PoseExercise | null): number | null {
  if (!exercise || samples.length < 20) return null;
  const mid = (exercise.min_angle_deg + exercise.max_angle_deg) / 2;
  const crossings: number[] = [];
  let wasLow = samples[0].angle_deg < mid;
  for (let i = 1; i < samples.length; i += 1) {
    const low = samples[i].angle_deg < mid;
    if (low !== wasLow) {
      crossings.push(samples[i].t_ms);
      wasLow = low;
    }
  }
  if (crossings.length < 3) return null;
  const last = crossings.slice(-4);
  let sum = 0;
  for (let i = 1; i < last.length; i += 1) sum += last[i] - last[i - 1];
  return (sum / (last.length - 1)) * 2;
}

export function messageForNewRep(reps: number, target: number, fallbacks: Record<string, string>): CoachMessage {
  return {
    intent: "rep_done",
    text: fallbacks.rep_done.replace("{{reps}}", String(reps)).replace("{{target}}", String(target)),
    speak: true,
  };
}
