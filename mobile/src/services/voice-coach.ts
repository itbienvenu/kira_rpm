import * as Speech from "expo-speech";

let lastSpoken = "";
let lastAt = 0;

/** Speak coach lines; debounce identical phrases so the patient is not spammed. */
export async function speakCoach(text: string, lang: "rw" | "en"): Promise<void> {
  const now = Date.now();
  if (!text.trim()) return;
  if (text === lastSpoken && now - lastAt < 4500) return;
  lastSpoken = text;
  lastAt = now;

  const speaking = await Speech.isSpeakingAsync();
  if (speaking) {
    Speech.stop();
  }

  Speech.speak(text, {
    language: lang === "rw" ? "rw-RW" : "en-US",
    rate: 0.92,
    pitch: 1.0,
    onError: () => {
      // Some devices lack rw voice — retry English locale as last resort for audibility
      if (lang === "rw") {
        Speech.speak(text, { language: "en-US", rate: 0.9 });
      }
    },
  });
}

export function stopCoachVoice(): void {
  Speech.stop();
  lastSpoken = "";
  lastAt = 0;
}
