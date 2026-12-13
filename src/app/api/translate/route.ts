import { NextResponse } from "next/server";
import { getAI } from "@/lib/ai";
import { fail, handleAIError } from "@/lib/api";
import { translatePrompt } from "@/lib/prompts";
import { countUse } from "@/lib/usage";

// The "ترجمة" button under Zaqzooq's messages.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const text = typeof body.text === "string" ? body.text.slice(0, 500) : "";
  if (!text) return fail(400, "no_text");
  if (!(await countUse(body.sessionId, "extra"))) return fail(429, "session_limit");
  try {
    return NextResponse.json({ ar: await getAI().text(translatePrompt(text)) });
  } catch (e) {
    return handleAIError(e);
  }
}
