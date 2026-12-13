"use client";
// Voice using what's built into the browser (free).
// Later this file can be replaced by a paid realtime voice (e.g. OpenAI Realtime)
// as long as it offers the same functions: createListener() and speak().

/* eslint-disable @typescript-eslint/no-explicit-any */

export type Listener = {
  start(): void;
  stop(): void;
};

export type ListenerEvents = {
  onText(text: string, final: boolean): void;
  onState(listening: boolean): void;
  onError(code: string): void;
};

export function canListen(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
}

/** iPhone/iPad: in-page speech recognition is unreliable, so we suggest the keyboard mic instead. */
export function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

export function createListener(ev: ListenerEvents): Listener | null {
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SR) return null;
  const rec = new SR();
  rec.lang = "en-US";
  rec.interimResults = true;
  rec.continuous = true;
  let finalText = "";
  rec.onstart = () => {
    finalText = "";
    ev.onState(true);
  };
  rec.onend = () => ev.onState(false);
  rec.onerror = (e: any) => ev.onError(e?.error || "error");
  rec.onresult = (e: any) => {
    let interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) finalText = (finalText + " " + r[0].transcript).trim();
      else interim += r[0].transcript;
    }
    ev.onText((finalText + " " + interim).trim(), false);
  };
  return {
    start: () => {
      try {
        rec.start();
      } catch {
        /* already started */
      }
    },
    stop: () => rec.stop(),
  };
}

// Zaqzooq's voice: a light, cheerful, slightly high voice that suits a small bird.
// The browser only offers the voices installed on the device, so we pick the best one
// we can find (in this order) and raise the pitch a little.
const VOICE_PREFERENCES: RegExp[] = [
  /Microsoft Ana/i, // young, playful voice (Edge / Windows)
  /Microsoft (Jenny|Aria).*(Natural|Online)/i, // clear natural voices (Edge)
  /Google US English/i, // Chrome / Android
  /Samantha|Karen|Moira|Tessa/i, // iPhone / Mac
  /female/i,
];
const PITCH = 1.35; // higher than normal = bird-like but still easy to understand
const BASE_RATE = 1.05; // a bit lively

let voice: SpeechSynthesisVoice | null = null;
function pickVoice() {
  if (voice || typeof speechSynthesis === "undefined") return voice;
  const en = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang));
  for (const re of VOICE_PREFERENCES) {
    voice = en.find((v) => re.test(v.name)) ?? null;
    if (voice) return voice;
  }
  voice = en.find((v) => /en[-_]US/i.test(v.lang)) || en[0] || null;
  return voice;
}
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  speechSynthesis.onvoiceschanged = () => {
    voice = null;
    pickVoice();
  };
}

/** rate: 1 = normal, smaller = slower ("صوت أبطأ"). */
export function speak(text: string, rate: number, onState: (talking: boolean) => void) {
  if (typeof speechSynthesis === "undefined") return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = rate * BASE_RATE;
  u.pitch = PITCH;
  const v = pickVoice();
  if (v) u.voice = v;
  u.onstart = () => onState(true);
  u.onend = u.onerror = () => onState(false);
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
}
