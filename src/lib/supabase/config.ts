export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
/** When Supabase isn't set up yet, the app runs in "guest" mode (no saving). */
export const hasSupabase = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
