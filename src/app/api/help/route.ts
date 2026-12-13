import { NextResponse } from "next/server";
import { getAI } from "@/lib/ai";
import { cleanHistory, fail, handleAIError } from "@/lib/api";
import { helpPrompt } from "@/lib/prompts";
import { getScenario } from "@/lib/scenarios";
import { countUse } from "@/lib/usage";

// The "ساعدني" button: an Arabic hint + an example English sentence.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const s = getScenario(body.scenarioId);
  if (!s) return fail(400, "unknown_scenario");
  if (!(await countUse(body.sessionId, "extra"))) return fail(429, "session_limit");
  try {
    const v = await getAI().json<{ ar?: string; en?: string }>(helpPrompt(s, cleanHistory(body.messages)));
    return NextResponse.json({ ar: String(v.ar ?? ""), en: String(v.en ?? "") });
  } catch (e) {
    return handleAIError(e);
  }
}
