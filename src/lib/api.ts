import { NextResponse } from "next/server";
import { AIError, ChatMessage } from "./ai";

export function fail(status: number, error: string) {
  return NextResponse.json({ error }, { status });
}

export function handleAIError(e: unknown) {
  if (e instanceof AIError) {
    console.error("AI error:", e.message);
    return fail(e.status === 429 ? 429 : 502, e.status === 429 ? "rate_limited" : "ai_error");
  }
  console.error(e);
  return fail(500, "server_error");
}

/** Keeps only valid, short messages so nobody can send huge texts to the AI. */
export function cleanHistory(input: unknown): ChatMessage[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-40)
    .map((m) => ({ role: m.role, content: String(m.content).slice(0, 500) }));
}
