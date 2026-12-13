import Link from "next/link";
import { CreateClass } from "@/components/ClassTools";
import { getMyClasses } from "@/lib/classes";
import { getMe } from "@/lib/me";

export const dynamic = "force-dynamic";

// Teacher home: create classes and see their codes.
export default async function TeacherPage() {
  const [me, classes] = await Promise.all([getMe(), getMyClasses()]);
  const emailUser = me.signedIn && !me.anonymous;

  return (
    <>
      <header className="hero slim">
        <nav className="topnav">
          <Link href="/">الرئيسية</Link>
          <span className="role">للمعلمين</span>
          <span />
        </nav>
        <h1>صفوفي</h1>
        <p>اعمل صف، أعطِ طلابك الكود، وتابع مين تدرّب وعلى أي وحدة.</p>
      </header>
      <main>
        {classes === null ? (
          <p className="lead">الصفوف مش مفعّلة بهاي النسخة.</p>
        ) : !emailUser ? (
          <div className="box">
            <h3>سجّل دخول بالإيميل أول</h3>
            <p>عشان صفوفك تضل محفوظة وتفتحها من أي جهاز.</p>
            <Link className="btn big" href="/login">سجّل دخول</Link>
          </div>
        ) : (
          <>
            {classes.teaching.length > 0 && (
              <div className="grid">
                {classes.teaching.map((c) => (
                  <Link className="sc" key={c.id} href={`/teacher/${c.id}`}>
                    <span className="tag book">الصف {c.grade}</span>
                    <b>{c.name}</b>
                    <small>كود الصف:</small>
                    <span className="codebig">{c.code}</span>
                    {c.assigned_unit && <small>الوحدة المطلوبة: {c.assigned_unit}</small>}
                  </Link>
                ))}
              </div>
            )}
            <div className="section">
              <CreateClass />
            </div>
            <p className="note">الطلاب بينضموا من صفحة «انضم لصف» بالتطبيق: {`/join`}</p>
          </>
        )}
      </main>
    </>
  );
}
