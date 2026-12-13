import { NextResponse } from "next/server";
import { getAI } from "@/lib/ai";
import { fail, handleAIError } from "@/lib/api";
import { Feedback, feedbackPrompt } from "@/lib/prompts";
import { getScenario } from "@/lib/scenarios";
import { finishSession, countUse } from "@/lib/usage";

// The gentle report at the end. Ends the session and saves the report.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const s = getScenario(body.scenarioId);
  if (!s) return fail(400, "unknown_scenario");
  const said: string[] = Array.isArray(body.said)
    ? body.said.filter((x: unknown) => typeof x === "string").slice(0, 30).map((x: string) => x.slice(0, 500))
    : [];
  if (!(await countUse(body.sessionId, "extra"))) return fail(429, "session_limit");
  if (!said.length) {
    await finishSession(body.sessionId, null);
    return NextResponse.json({ empty: true });
  }
  try {
    const v = await getAI().json<Partial<Feedback>>(feedbackPrompt(s, said));
    const fb: Feedback = {
      praise: String(v.praise ?? ""),
      tip: String(v.tip ?? ""),
      fixes: (Array.isArray(v.fixes) ? v.fixes : []).slice(0, 3).map((f) => ({
        said: String(f?.said ?? ""),
        better: String(f?.better ?? ""),
        why: String(f?.why ?? ""),
      })),
      words: (Array.isArray(v.words) ? v.words : []).slice(0, 12).map(String),
      used: (Array.isArray(v.used) ? v.used : [])
        .map(String)
        .filter((w) => s.words?.some((t) => t.toLowerCase() === w.toLowerCase())),
      grammar: s.grammar ? String(v.grammar ?? "") : "",
    };
    await finishSession(body.sessionId, { ...fb, sentences: said.length });
    return NextResponse.json(fb);
  } catch (e) {
    return handleAIError(e);
  }
}
