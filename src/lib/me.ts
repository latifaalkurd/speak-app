import { serverSupabase } from "./supabase/server";

export type Me = { signedIn: boolean; email: string | null; anonymous: boolean };

export async function getMe(): Promise<Me> {
  const sb = await serverSupabase();
  if (!sb) return { signedIn: false, email: null, anonymous: false };
  const { data } = await sb.auth.getUser();
  const u = data.user;
  return { signedIn: !!u, email: u?.email ?? null, anonymous: !!u?.is_anonymous };
}

/** Finished sessions of the signed-in student (newest first). */
export async function getMySessions() {
  const sb = await serverSupabase();
  if (!sb) return null;
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return [];
  const { data } = await sb
    .from("practice_sessions")
    .select("id, scenario_id, turns, feedback, created_at, finished_at")
    .not("finished_at", "is", null)
    .order("created_at", { ascending: false })
    .limit(200);
  return (data ?? []) as {
    id: string;
    scenario_id: string;
    turns: number;
    feedback: { words?: string[]; praise?: string } | null;
    created_at: string;
    finished_at: string;
  }[];
}
