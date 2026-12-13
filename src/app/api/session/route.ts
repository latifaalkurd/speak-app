import { NextResponse } from "next/server";
import { fail } from "@/lib/api";
import { getScenario } from "@/lib/scenarios";
import { startSession } from "@/lib/usage";

// Starts a practice session (counts toward the daily limit).
export async function POST(req: Request) {
  const { scenarioId } = await req.json().catch(() => ({}));
  if (!getScenario(scenarioId)) return fail(400, "unknown_scenario");
  const r = await startSession(scenarioId);
  if (!r.ok) return fail(r.status, r.error);
  return NextResponse.json({ sessionId: r.value });
}
