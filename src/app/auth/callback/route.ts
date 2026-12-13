import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { serverSupabase } from "@/lib/supabase/server";

// The link in the login email comes back here.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const sb = await serverSupabase();
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  if (sb && code) await sb.auth.exchangeCodeForSession(code);
  else if (sb && tokenHash && type) await sb.auth.verifyOtp({ token_hash: tokenHash, type });
  return NextResponse.redirect(new URL("/progress", url.origin));
}
