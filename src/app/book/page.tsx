import Link from "next/link";
import { getMyClasses } from "@/lib/classes";
import { getMySessions } from "@/lib/me";
import { unitScenarios } from "@/lib/scenarios";
import { GRADES, gradeUnits } from "@/lib/units";

export const dynamic = "force-dynamic";

// Unit picker: grade -> semester -> unit.
export default async function BookPage({ searchParams }: { searchParams: Promise<{ g?: string }> }) {
  const { g } = await searchParams;
  const [sessions, classes] = await Promise.all([getMySessions(), getMyClasses()]);
  const joined = classes?.joined ?? [];
  // No grade chosen yet? Open the grade of the student's class.
  const grade = g === "11" ? 11 : g === "10" ? 10 : g === "12" ? 12 : (joined[0]?.grade ?? 12);
  const done = new Set((sessions ?? []).map((x) => x.scenario_id));
  const units = gradeUnits(grade);

  return (
    <>
      <header className="hero slim">
        <nav className="topnav">
          <Link href="/">الرئيسية</Link>
          <span className="role">من كتابك</span>
          <Link href="/join">انضم لصف</Link>
        </nav>
        <h1>English for Palestine</h1>
        <p>اختار صفك والوحدة اللي بتدرسها هلأ، وتدرّب على محادثاتها.</p>
        <div className="seg">
          {GRADES.map((x) => (
            <Link key={x.grade} href={`/book?g=${x.grade}`} className={x.grade === grade ? "on" : ""}>
              {x.title}
            </Link>
          ))}
        </div>
      </header>
      <main>
        {joined
          .filter((c) => c.assigned_unit)
          .map((c) => (
            <Link className="assigned" key={c.id} href={`/book/${c.grade}/${c.assigned_unit}`}>
              📌 معلم صف «{c.name}» طلب تتدرّب على الوحدة {c.assigned_unit} من كتاب الصف {c.grade}
            </Link>
          ))}
        {units.length === 0 && (
          <div className="box">
            <h3>قريبًا</h3>
            <p>محادثات هذا الصف قيد التحضير، ورح تنزل قريبًا.</p>
          </div>
        )}
        {[1, 2].map((sem) => {
          const list = units.filter((u) => u.semester === sem);
          if (!list.length) return null;
          return (
            <div className="section" key={sem}>
              <h2>الفصل {sem === 1 ? "الأول" : "الثاني"}</h2>
              <div className="grid">
                {list.map((u) => {
                  const sc = unitScenarios(u.grade, u.unit);
                  const n = sc.filter((s) => done.has(s.id)).length;
                  return (
                    <Link className="sc" key={u.unit} href={`/book/${u.grade}/${u.unit}`}>
                      <span className="tag book">الوحدة {u.unit}</span>
                      {sc.length > 0 && n === sc.length && <span className="done">✓ خلّصتها</span>}
                      <b>{u.topic}</b>
                      <small>
                        {sc.length === 1 ? "محادثة وحدة" : `${sc.length} محادثات`} · جرّبت {n}
                      </small>
                      <span className="bar">
                        <i style={{ width: `${sc.length ? (100 * n) / sc.length : 0}%` }} />
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </main>
    </>
  );
}
