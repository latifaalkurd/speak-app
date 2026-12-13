import { serverSupabase } from "./supabase/server";

export type ClassRow = {
  id: string;
  code: string;
  name: string;
  grade: 10 | 11 | 12;
  assigned_unit: number | null;
  teacher_id: string;
};

/** Classes the signed-in user teaches (as teacher) and joined (as student). */
export async function getMyClasses() {
  const sb = await serverSupabase();
  if (!sb) return null;
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return { teaching: [], joined: [] };
  const { data } = await sb
    .from("classes")
    .select("id, code, name, grade, assigned_unit, teacher_id")
    .order("created_at", { ascending: false });
  const all = (data ?? []) as ClassRow[];
  return {
    teaching: all.filter((c) => c.teacher_id === u.user.id),
    joined: all.filter((c) => c.teacher_id !== u.user.id),
  };
}

export type ReportRow = {
  user_id: string;
  display_name: string;
  scenario_id: string | null;
  turns: number | null;
  used_words: number;
  finished_at: string | null;
};

export async function getClassReport(classId: string) {
  const sb = await serverSupabase();
  if (!sb) return null;
  const { data, error } = await sb.rpc("class_report", { p_class: classId });
  if (error) return null;
  return (data ?? []) as ReportRow[];
}
