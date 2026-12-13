export type ChatMessage = { role: "user" | "assistant"; content: string };

/**
 * Any AI company we use must provide these two abilities.
 * To switch companies, write a new file that implements this and add it in ./index.ts.
 */
export interface AIProvider {
  name: string;
  /** Continue a role-play conversation. Returns plain text. */
  chat(system: string, history: ChatMessage[]): Promise<string>;
  /** Ask for a JSON answer (help hints, feedback). */
  json<T>(prompt: string): Promise<T>;
  /** One-off short text answer (translation). */
  text(prompt: string): Promise<string>;
}

export class AIError extends Error {
  constructor(message: string, public status = 500) {
    super(message);
  }
}

export function parseJson<T>(raw: string): T {
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();
  return JSON.parse(cleaned) as T;
}
