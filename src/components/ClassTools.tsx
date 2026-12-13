"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { browserSupabase, ensureSignedIn } from "@/lib/supabase/client";
import { gradeUnits } from "@/lib/units";

const ERR: Record<string, string> = {
  bad_code: "الكود مش صحيح. تأكد منه من معلمك.",
  need_email: "لازم تسجّل دخول بالإيميل أول عشان تعمل صف.",
  too_many_classes: "وصلت للحد الأقصى من الصفوف.",
};
function msg(e: { message?: string } | null) {
  const k = Object.keys(ERR).find((x) => e?.message?.includes(x));
  return k ? ERR[k] : "صار خطأ، جرّب كمان مرة.";
}

/** Teacher: create a new class. */
export function CreateClass() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [grade, setGrade] = useState(12);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const sb = browserSupabase();
    if (!sb || !name.trim()) return;
    setBusy(true);
    const { error } = await sb.rpc("create_class", { p_name: name, p_grade: grade });
    setBusy(false);
    if (error) return setErr(msg(error));
    setName("");
    setErr("");
    router.refresh();
  }
  return (
    <form className="box form" onSubmit={submit}>
      <h3>صف جديد</h3>
      <input className="txt ar" placeholder="اسم الصف، مثلًا: 12 علمي أ" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
      <select className="txt ar" value={grade} onChange={(e) => setGrade(Number(e.target.value))}>
        <option value={12}>الصف 12 (توجيهي)</option>
        <option value={11}>الصف 11</option>
        <option value={10}>الصف 10</option>
      </select>
      <button className="send" disabled={busy || !name.trim()}>اعمل الصف</button>
      {err && <p className="err">{err}</p>}
    </form>
  );
}

/** Teacher: choose the unit the class should practice now. */
export function AssignUnit({ classId, grade, current }: { classId: string; grade: number; current: number | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function change(v: string) {
    const sb = browserSupabase();
    if (!sb) return;
    setBusy(true);
    await sb.rpc("set_class_unit", { p_class: classId, p_unit: v ? Number(v) : null });
    setBusy(false);
    router.refresh();
  }
  return (
    <select className="txt ar" disabled={busy} value={current ?? ""} onChange={(e) => change(e.target.value)}>
      <option value="">بدون وحدة مطلوبة</option>
      {gradeUnits(grade).map((u) => (
        <option key={u.unit} value={u.unit}>
          الوحدة {u.unit}: {u.topic}
        </option>
      ))}
    </select>
  );
}

/** Student: join a class with the teacher's code. */
export function JoinClass() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const sb = browserSupabase();
    if (!sb) return setErr("الصفوف مش مفعّلة بهاي النسخة.");
    setBusy(true);
    if (!(await ensureSignedIn())) {
      setBusy(false);
      return setErr("ما قدرنا نجهز حسابك، جرّب كمان مرة.");
    }
    const { data, error } = await sb.rpc("join_class", { p_code: code, p_name: name });
    setBusy(false);
    if (error) return setErr(msg(error));
    setErr("");
    setDone(String(data));
    router.refresh();
  }
  if (done)
    return (
      <div className="box">
        <h3>أهلا فيك بصف «{done}» 🎉</h3>
        <p>معلمك رح يشوف تقدّمك بالمحادثات. يلا نتدرّب!</p>
        <a className="btn big" href="/book">روح لوحدات كتابك</a>
      </div>
    );
  return (
    <form className="box form" onSubmit={submit}>
      <input className="txt" placeholder="CODE" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={6} />
      <input className="txt ar" placeholder="اسمك زي ما بيعرفه معلمك" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
      <button className="send" disabled={busy || code.length < 6 || !name.trim()}>انضم</button>
      {err && <p className="err">{err}</p>}
    </form>
  );
}
