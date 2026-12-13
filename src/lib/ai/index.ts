import { geminiProvider } from "./gemini";
import { mockProvider } from "./mock";
import { openaiProvider } from "./openai";
import type { AIProvider } from "./types";

export * from "./types";

/** Picks the AI company from the AI_PROVIDER setting. */
export function getAI(): AIProvider {
  const p = (process.env.AI_PROVIDER || (process.env.GEMINI_API_KEY ? "gemini" : "mock")).toLowerCase();
  if (p === "openai") return openaiProvider();
  if (p === "mock") return mockProvider();
  return geminiProvider();
}
