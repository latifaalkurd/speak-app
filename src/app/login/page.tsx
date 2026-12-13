"use client";
import Link from "next/link";
import { useState } from "react";
import Avatar from "@/components/Avatar";
import { browserSupabase } from "@/lib/supabase/client";

// Optional: add an email so progress is saved on any device.
export default function Login() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const sb = browserSupabase();
    if (!sb || !email.includes("@")) return;
    setState("sending");
    const redirect = `${location.origin}/auth/callback`;
    const { data } = await sb.auth.getUser();
    // Already using the app without an account? Attach the email to the same account, so nothing is lost.
    const { error } = data.user?.is_anonymous
      ? await sb.auth.updateUser({ email }, { emailRedirectTo: redirect })
      : await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: redirect } });
    setState(error ? "error" : "sent");
  }

  return (
    <>
      <header className="hero">
        <nav className="topnav">
          <Link href="/">الرئيسية</Link>
        </nav>
        <h1>احفظ تقدّمك</h1>
        <p>اكتب إيميلك وبنبعتلك رابط. هيك بتلاقي محادثاتك على أي جهاز.</p>
        <Avatar small />
      </header>
      <main>
        {state === "sent" ? (
          <div className="box">
            <h3>تمام! افحص إيميلك</h3>
            <p>بعتنالك رابط. افتحه من نفس الجهاز وبتكون جاهز.</p>
          </div>
        ) : (
          <form className="fb" onSubmit={submit}>
            <input className="field" type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button className="big" disabled={state === "sending"}>{state === "sending" ? "لحظة…" : "ابعتلي الرابط"}</button>
            {state === "error" && <p className="err">ما زبط الإرسال. تأكد من الإيميل وجرّب كمان شوي.</p>}
            <p className="note">مش ضروري: بتقدر تتدرب بدون إيميل، بس تقدّمك بينحفظ على هذا الجهاز بس.</p>
          </form>
        )}
      </main>
    </>
  );
}
