import Link from "next/link";
import { notFound } from "next/navigation";
import { AssignUnit } from "@/components/ClassTools";
import { getClassReport, getMyClasses } from "@/lib/classes";
import { unitScenarios } from "@/lib/scenarios";
import { gradeUnits } from "@/lib/units";

export const dynamic = "force-dynamic";

// One class: students, how much they practiced, and which units they covered.
export default async function ClassPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const classes = await getMyClasses();
  const c = classes?.teaching.find((x) => x.id === id);
  if (!c) notFound();
  const rows = (await getClassReport(id)) ?? [];
  const units = gradeUnits(c.grade);

  type St = { name: string; sessions: number; sentences: number; used: number; last: string | null; done: Set<string> };
  const students = new Map<string, St>();
  for (const r of rows) {
    const st = students.get(r.user_id) ?? { name: r.display_name, sessions: 0, sentences: 0, used: 0, last: null, done: new Set<string>() };
    if (r.scenario_id) {
      st.sessions++;
      st.sentences += r.turns ?? 0;
      st.used += r.used_words;
      st.done.add(r.scenario_id);
      if (!st.last || (r.finished_at && r.finished_at > st.last)) st.last = r.finished_at;
    }
    students.set(r.user_id, st);
  }
  const fmt = (d: string | null) =>
    d ? new Date(d).toLocaleDateString("ar", { timeZone: "Asia/Hebron", day: "numeric", month: "short" }) : "—";
  const assigned = c.assigned_unit ? unitScenarios(c.grade, c.assigned_unit) : [];

  return (
    <>
      <header className="hero slim">
        <nav className="topnav">
          <Link href="/teacher">صفوفي</Link>
          <span className="role">الصف {c.grade}</span>
          <span />
        </nav>
        <h1 style={{ fontSize: "clamp(26px, 6vw, 38px)" }}>{c.name}</h1>
        <p>
          كود الصف: <span className="codebig">{c.code}</span>
        </p>
      </header>
      <main>
        <div className="box">
          <h3>الوحدة اللي بدك طلابك يتدربوا عليها هلأ</h3>
          <AssignUnit classId={c.id} grade={c.grade} current={c.assigned_unit} />
          <p className="note">بتظهر للطالب أول ما يفتح «من كتابك».</p>
        </div>
        <div className="box section" style={{ overflowX: "auto" }}>
          <h3>الطلاب ({students.size})</h3>
          {students.size === 0 ? (
            <p>لسا ما حدا انضم. أعطِ طلابك الكود {c.code} وخليهم يفتحوا «انضم لصف».</p>
          ) : (
            <table className="tbl">
              <thead>
                <tr>
                  <th>الطالب</th>
                  <th>محادثات</th>
                  <th>جمل</th>
                  <th>كلمات وحدة</th>
                  {c.assigned_unit && <th>الوحدة {c.assigned_unit}</th>}
                  <th>آخر تدريب</th>
                </tr>
              </thead>
              <tbody>
                {[...students.values()].map((st, i) => (
                  <tr key={i}>
                    <td>{st.name}</td>
                    <td>{st.sessions}</td>
                    <td>{st.sentences}</td>
                    <td>{st.used}</td>
                    {c.assigned_unit && (
                      <td>
                        {assigned.filter((s) => st.done.has(s.id)).length} / {assigned.length}
                      </td>
                    )}
                    <td>{fmt(st.last)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {students.size > 0 && (
          <div className="box section">
            <h3>الوحدات اللي اشتغلوا عليها</h3>
            {units.map((u) => {
              const ids = unitScenarios(u.grade, u.unit).map((s) => s.id);
              const n = [...students.values()].filter((st) => ids.some((x) => st.done.has(x))).length;
              return (
                <div key={u.unit} style={{ margin: "8px 0" }}>
                  <small>
                    الوحدة {u.unit}: {n} من {students.size} طلاب
                  </small>
                  <span className="bar">
                    <i style={{ width: `${(100 * n) / students.size}%` }} />
                  </span>
                </div>
              );
            })}
            <p className="note">مواقف الحياة اليومية بتنحسب بعدد المحادثات بس.</p>
          </div>
        )}
      </main>
    </>
  );
}
