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

let voice: SpeechSynthesisVoice | null = null;
function pickVoice() {
  if (voice || typeof speechSynthesis === "undefined") return voice;
  const all = speechSynthesis.getVoices();
  voice =
    all.find((v) => /en[-_]US/i.test(v.lang) && /female|samantha|google us|aria|jenny/i.test(v.name)) ||
    all.find((v) => /en[-_](US|GB)/i.test(v.lang)) ||
    all.find((v) => /^en/i.test(v.lang)) ||
    null;
  return voice;
}
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  speechSynthesis.onvoiceschanged = () => {
    voice = null;
    pickVoice();
  };
}

export function speak(text: string, rate: number, onState: (talking: boolean) => void) {
  if (typeof speechSynthesis === "undefined") return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = rate;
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
