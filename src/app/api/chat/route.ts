import { NextResponse } from "next/server";
import { getAI } from "@/lib/ai";
import { cleanHistory, fail, handleAIError } from "@/lib/api";
import { rolePlaySystem } from "@/lib/prompts";
import { getScenario } from "@/lib/scenarios";
import { countUse } from "@/lib/usage";

// Zaqzooq's next line in the conversation.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const s = getScenario(body.scenarioId);
  if (!s) return fail(400, "unknown_scenario");
  const history = cleanHistory(body.messages);
  if (!history.length || history[history.length - 1].role !== "user") return fail(400, "bad_messages");
  if (!(await countUse(body.sessionId, "turn"))) return fail(429, "session_limit");
  try {
    const reply = await getAI().chat(rolePlaySystem(s), history);
    return NextResponse.json({ reply });
  } catch (e) {
    return handleAIError(e);
  }
}
