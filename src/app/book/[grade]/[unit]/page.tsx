import Link from "next/link";
import { notFound } from "next/navigation";
import { getMySessions } from "@/lib/me";
import { unitScenarios } from "@/lib/scenarios";
import { getUnit } from "@/lib/units";

export const dynamic = "force-dynamic";

// One unit: its conversations, words and grammar.
export default async function UnitPage({ params }: { params: Promise<{ grade: string; unit: string }> }) {
  const p = await params;
  const u = getUnit(Number(p.grade), Number(p.unit));
  if (!u) notFound();
  const sc = unitScenarios(u.grade, u.unit);
  const sessions = await getMySessions();
  const done = new Set((sessions ?? []).map((x) => x.scenario_id));
  const words = [...new Set(sc.flatMap((s) => s.words ?? []))];
  const grammar = [...new Set(sc.map((s) => s.grammar).filter(Boolean))] as string[];

  return (
    <>
      <header className="hero slim">
        <nav className="topnav">
          <Link href={`/book?g=${u.grade}`}>الوحدات</Link>
          <span className="role">
            الصف {u.grade} · الوحدة {u.unit}
          </span>
          <span />
        </nav>
        <h1 style={{ fontSize: "clamp(26px, 6vw, 38px)" }}>{u.topic}</h1>
      </header>
      <main>
        <h2>محادثات الوحدة</h2>
        <p className="lead">كل محادثة 5 دقائق تقريبًا، وزقزوق رح يعطيك فرص تستعمل كلمات الوحدة وقاعدتها.</p>
        <div className="grid">
          {sc.map((s) => (
            <Link className="sc" key={s.id} href={`/practice/${s.id}`}>
              <span className="tag book">{s.lesson ?? s.tag}</span>
              {done.has(s.id) && <span className="done">✓ جرّبته</span>}
              <b>{s.title}</b>
              <small>{s.desc}</small>
            </Link>
          ))}
        </div>
        {(words.length > 0 || grammar.length > 0) && (
          <div className="section box">
            {words.length > 0 && (
              <>
                <h3>كلمات الوحدة</h3>
                <div className="chips">
                  {words.map((w) => (
                    <span className="en" key={w}>
                      {w}
                    </span>
                  ))}
                </div>
              </>
            )}
            {grammar.length > 0 && (
              <>
                <h3 style={{ marginTop: 14 }}>قاعدة الوحدة</h3>
                <div className="chips">
                  {grammar.map((g) => (
                    <span className="en" key={g}>
                      {g}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </main>
    </>
  );
}
