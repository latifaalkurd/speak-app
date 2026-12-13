"use client";
import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_ANON_KEY, SUPABASE_URL, hasSupabase } from "./config";

let client: ReturnType<typeof createBrowserClient> | null = null;

export function browserSupabase() {
  if (!hasSupabase) return null;
  client ??= createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return client;
}

/** Makes sure the student has an account. If not, creates a quick anonymous one (no email needed). */
export async function ensureSignedIn(): Promise<boolean> {
  const sb = browserSupabase();
  if (!sb) return true; // guest mode
  const { data } = await sb.auth.getUser();
  if (data.user) return true;
  const { error } = await sb.auth.signInAnonymously();
  return !error;
}
