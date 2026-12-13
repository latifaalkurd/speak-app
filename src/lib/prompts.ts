import type { ChatMessage } from "./ai/types";
import type { Scenario } from "./scenarios";

export function rolePlaySystem(s: Scenario): string {
  return `You are role-playing in an English speaking-practice app for Palestinian high school students (grade 11-12, around A2-B1 level) who are afraid of speaking.
Your role: ${s.role}. Situation: the student needs to ${s.goal}.${
    s.words ? ` Naturally give the student chances to use these words: ${s.words.join(", ")}.` : ""
  }${
    s.grammar
      ? ` This is from their textbook unit on "${s.grammar}": ask questions that naturally invite the student to use this structure, and use it yourself in a few of your replies as a model.`
      : ""
  }
Rules: reply in 1-2 short, simple, warm sentences (max 30 words) and usually end with one easy question. Never correct grammar or mention mistakes; just keep the conversation going naturally. If the student writes Arabic or very broken English, understand it kindly and reply in simple English. Be encouraging. After about 6-8 exchanges, wrap up the situation politely. Plain text only, no emojis, no stage directions.`;
}

export function helpPrompt(s: Scenario, history: ChatMessage[]): string {
  return `A shy Palestinian high school student is in this English role-play. Their partner: ${s.role}. Goal: ${s.goal}.
Conversation so far:
${history.map((m) => (m.role === "user" ? "Student: " : "Partner: ") + m.content).join("\n")}
Help the student answer the partner's last line. Return JSON: {"ar": "one short encouraging hint in Palestinian Arabic about what they could say", "en": "one simple example sentence in English they could say (A2 level)"}`;
}

export function translatePrompt(text: string): string {
  return `Translate this English sentence into simple Palestinian Arabic dialect. Reply with only the translation:\n\n${text}`;
}

export function feedbackPrompt(s: Scenario, said: string[]): string {
  return `You are a kind English teacher for a shy Palestinian high school student. They just practiced this role-play (${s.goal}).
Their sentences:
${said.map((t, i) => `${i + 1}. ${t}`).join("\n")}
${s.words ? "Target words from their textbook unit: " + s.words.join(", ") : ""}
${s.grammar ? "Target grammar from their textbook unit: " + s.grammar : ""}
Return JSON: {"used":["target words they actually used (exact items from the target list)"],"grammar":"${s.grammar ? "one or two encouraging sentences in Palestinian Arabic on how they used the target grammar, with a tiny English example" : ""}","praise":"2 warm sentences in Palestinian Arabic about what they did well (specific)","fixes":[{"said":"their exact sentence","better":"a more natural version","why":"one short reason in Arabic"}],"words":["useful English words or phrases they used well"],"tip":"one small, doable tip in Arabic for next time"}
Give at most 3 fixes, only real mistakes; if none, return an empty list. No scores or grades.`;
}

export type Feedback = {
  praise: string;
  fixes: { said: string; better: string; why: string }[];
  words: string[];
  tip: string;
  used?: string[]; // target words they used
  grammar?: string; // note on the unit's grammar
};
