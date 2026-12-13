import Link from "next/link";
import Avatar from "@/components/Avatar";
import { getMe, getMySessions } from "@/lib/me";
import { getScenario } from "@/lib/scenarios";
import { DAILY_SESSION_LIMIT } from "@/lib/usage";

export const dynamic = "force-dynamic";

export default async function Progress() {
  const [me, sessions] = await Promise.all([getMe(), getMySessions()]);
  const list = sessions ?? [];
  const sentences = list.reduce((n, x) => n + (x.turns || 0), 0);
  const words = new Set(list.flatMap((x) => x.feedback?.words ?? []));
  const days = new Set(list.map((x) => new Date(x.created_at).toLocaleDateString("en-CA", { timeZone: "Asia/Hebron" })));

  return (
    <>
      <header className="hero">
        <nav className="topnav">
          <Link href="/">الرئيسية</Link>
          {(!me.signedIn || me.anonymous) && sessions !== null ? <Link href="/login">احفظ تقدّمي</Link> : <span />}
        </nav>
        <h1>تقدّمي</h1>
        <Avatar small />
      </header>
      <main>
        {sessions === null ? (
          <p className="lead">حفظ التقدّم مش مفعّل لسا في هاي النسخة.</p>
        ) : (
          <>
            <div className="stats">
              <div className="stat"><b>{list.length}</b><small>محادثة</small></div>
              <div className="stat"><b>{sentences}</b><small>جملة حكيتها</small></div>
              <div className="stat"><b>{days.size}</b><small>يوم تدريب</small></div>
            </div>
            <p className="note">بتقدر تعمل لحد {DAILY_SESSION_LIMIT} محادثات كل يوم.</p>
            {words.size > 0 && (
              <div className="box section">
                <h3>كلمات استعملتها</h3>
                <div className="chips">{[...words].slice(0, 60).map((w) => <span className="en" key={w}>{w}</span>)}</div>
              </div>
            )}
            <div className="fb section">
              {list.length === 0 && <p className="lead">لسا ما خلّصت ولا محادثة. <Link href="/">ابدأ أول وحدة!</Link></p>}
              {list.map((x) => {
                const s = getScenario(x.scenario_id);
                return (
                  <div className="box" key={x.id}>
                    <h3>{s?.title ?? x.scenario_id}</h3>
                    <small className="note">
                      {new Date(x.created_at).toLocaleDateString("ar-PS", { timeZone: "Asia/Hebron", day: "numeric", month: "long" })} · {x.turns} جمل
                    </small>
                    {x.feedback?.praise && <p>{x.feedback.praise}</p>}
                  </div>
                );
              })}
            </div>
            {me.email && <p className="note">مسجّل باسم: <span className="en">{me.email}</span></p>}
          </>
        )}
      </main>
    </>
  );
}
