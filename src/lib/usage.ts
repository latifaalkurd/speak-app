import { headers } from "next/headers";
import { serverSupabase } from "./supabase/server";

// Limits that keep the AI bill small. Change them in the environment settings.
export const DAILY_SESSION_LIMIT = Number(process.env.DAILY_SESSION_LIMIT || 5);
export const MAX_TURNS = Number(process.env.MAX_TURNS_PER_SESSION || 16);
export const MAX_EXTRAS = 30; // help + translate requests per session

export type UsageResult<T> = { ok: true; value: T } | { ok: false; status: number; error: string };

// ---- Guest mode (no Supabase yet): limits kept in server memory, per internet address. ----
type GuestSession = { key: string; turns: number; extras: number; finished: boolean };
const g = globalThis as unknown as { __guest?: { sessions: Map<string, GuestSession>; days: Map<string, number> } };
const guest = (g.__guest ??= { sessions: new Map(), days: new Map() });

async function guestKey() {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Hebron" });
  return { ip, dayKey: `${ip}|${day}` };
}

export async function startSession(scenarioId: string): Promise<UsageResult<string>> {
  const sb = await serverSupabase();
  if (sb) {
    const { data, error } = await sb.rpc("start_session", { p_scenario: scenarioId, p_daily_limit: DAILY_SESSION_LIMIT });
    if (error) {
      if (error.message.includes("daily_limit")) return { ok: false, status: 429, error: "daily_limit" };
      if (error.message.includes("not_signed_in")) return { ok: false, status: 401, error: "not_signed_in" };
      console.error(error);
      return { ok: false, status: 500, error: "db_error" };
    }
    return { ok: true, value: data as string };
  }
  const { ip, dayKey } = await guestKey();
  const used = guest.days.get(dayKey) ?? 0;
  if (used >= DAILY_SESSION_LIMIT) return { ok: false, status: 429, error: "daily_limit" };
  guest.days.set(dayKey, used + 1);
  const id = crypto.randomUUID();
  guest.sessions.set(id, { key: ip, turns: 0, extras: 0, finished: false });
  return { ok: true, value: id };
}

export async function countUse(id: string, kind: "turn" | "extra"): Promise<boolean> {
  if (!id) return false;
  const max = kind === "turn" ? MAX_TURNS : MAX_EXTRAS;
  const sb = await serverSupabase();
  if (sb) {
    const { data, error } = await sb.rpc("use_session", { p_id: id, p_kind: kind, p_max: max });
    if (error) console.error(error);
    return data === true;
  }
  const s = guest.sessions.get(id);
  const { ip } = await guestKey();
  if (!s || s.finished || s.key !== ip) return false;
  if (kind === "turn") {
    if (s.turns >= max) return false;
    s.turns++;
  } else {
    if (s.extras >= max) return false;
    s.extras++;
  }
  return true;
}

export async function finishSession(id: string, feedback: unknown): Promise<boolean> {
  const sb = await serverSupabase();
  if (sb) {
    const { data, error } = await sb.rpc("finish_session", { p_id: id, p_feedback: feedback });
    if (error) console.error(error);
    return data === true;
  }
  const s = guest.sessions.get(id);
  if (!s || s.finished) return false;
  s.finished = true;
  return true;
}
