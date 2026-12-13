import Link from "next/link";
import Avatar from "@/components/Avatar";
import { getMe, getMySessions } from "@/lib/me";
import { SCENARIOS, Scenario } from "@/lib/scenarios";
import { hasSupabase } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

function Card({ s, done }: { s: Scenario; done: boolean }) {
  return (
    <Link className="sc" href={`/practice/${s.id}`}>
      <span className={`tag${s.grade ? " book" : ""}`}>{s.tag}</span>
      {done && <span className="done">✓ جرّبته</span>}
      <b>{s.title}</b>
      <small>{s.desc}</small>
    </Link>
  );
}

export default async function Home() {
  const [me, sessions] = await Promise.all([getMe(), getMySessions()]);
  const done = new Set((sessions ?? []).map((x) => x.scenario_id));
  return (
    <>
      <header className="hero">
        <nav className="topnav">
          {hasSupabase ? <Link href="/progress">تقدّمي</Link> : <span />}
          {hasSupabase && (!me.signedIn || me.anonymous) ? <Link href="/login">احفظ تقدّمي</Link> : <span />}
        </nav>
        <h1>زقزوق</h1>
        <p>تكلّم إنجليزي بدون خوف. ما في علامات ولا أحد بحكم عليك، والتصحيح بيجي بلطف بعد ما تخلص.</p>
        <Avatar />
      </header>
      <main>
        <h2>مواقف من الحياة اليومية</h2>
        <p className="lead">كل موقف محادثة قصيرة، 5 دقائق تقريبًا. احكي بصوتك أو اكتب، زي ما بريحك.</p>
        <div className="grid">
          {SCENARIOS.filter((s) => s.group === "daily").map((s) => (
            <Card key={s.id} s={s} done={done.has(s.id)} />
          ))}
        </div>
        <div className="section">
          <h2>من كتابك: الصفوف 10 و11 و12 (توجيهي)</h2>
          <Link className="bookcta" href="/book">
            <div>
              <b>English for Palestine</b>
              <small>اختار صفك ووحدتك وتدرّب على محادثاتها بكلماتها وقواعدها.</small>
            </div>
            <span className="go">←</span>
          </Link>
        </div>
        <div className="pill">
          <span>بدون علامات</span>
          <span>زر «ساعدني» دايمًا موجود</span>
          <span>تقدر تكتب بدل ما تحكي</span>
        </div>
        {hasSupabase && (
          <p className="note" style={{ marginTop: 18 }}>
            <Link href="/join">عندك كود صف من معلمك؟ انضم هون</Link> · <Link href="/teacher">أنا معلم/ة</Link>
          </p>
        )}
      </main>
    </>
  );
}
