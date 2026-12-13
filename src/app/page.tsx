import Link from "next/link";
import Avatar from "@/components/Avatar";
import { getMe, getMySessions } from "@/lib/me";
import { SCENARIOS, Scenario } from "@/lib/scenarios";
import { hasSupabase } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

function Card({ s, done }: { s: Scenario; done: boolean }) {
  return (
    <Link className="sc" href={`/practice/${s.id}`}>
      <span className={`tag${s.group === "g12" ? " book" : ""}`}>{s.tag}</span>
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
        <h1>تكلّم بدون خوف</h1>
        <p>احكي إنجليزي مع نور. ما في علامات ولا أحد بحكم عليك، والتصحيح بيجي بلطف بعد ما تخلص.</p>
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
          <h2>من كتابك: توجيهي (الصف 12)</h2>
          <p className="lead">لكل وحدة من English for Palestine محادثة بتستعمل فيها كلمات الوحدة.</p>
          <div className="grid">
            {SCENARIOS.filter((s) => s.group === "g12").map((s) => (
              <Card key={s.id} s={s} done={done.has(s.id)} />
            ))}
          </div>
        </div>
        <div className="pill">
          <span>بدون علامات</span>
          <span>زر «ساعدني» دايمًا موجود</span>
          <span>تقدر تكتب بدل ما تحكي</span>
        </div>
      </main>
    </>
  );
}
