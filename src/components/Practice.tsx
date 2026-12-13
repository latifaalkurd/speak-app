"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Avatar from "./Avatar";
import { backHref, type Scenario } from "@/lib/scenarios";
import type { Feedback } from "@/lib/prompts";
import { ensureSignedIn } from "@/lib/supabase/client";
import { canListen, createListener, isIOS, Listener, speak, stopSpeaking } from "@/lib/voice/browser";

type Msg = { role: "user" | "assistant"; content: string };
type Item =
  | { kind: "bot"; text: string; tr?: string }
  | { kind: "me"; text: string }
  | { kind: "hint"; ar: string; en: string }
  | { kind: "words"; words: string[] };

const ERRORS: Record<string, string> = {
  daily_limit: "خلصت محادثات اليوم. ارجع بكرة، وبرافو عليك على تدريب اليوم!",
  session_limit: "وصلنا لآخر المحادثة. اضغط «خلّصت» عشان تشوف ملاحظاتك.",
  rate_limited: "زقزوق مشغول شوي. استنى ثواني وجرّب كمان مرة.",
  not_signed_in: "لازم تدخل أول. ارجع للصفحة الرئيسية وجرّب كمان مرة.",
};
const errText = (code?: string) => (code && ERRORS[code]) || "صار خطأ بسيط، جرّب كمان مرة.";

async function post<T>(url: string, body: object): Promise<T> {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "error");
  return data as T;
}

export default function Practice({ scenario: s }: { scenario: Scenario }) {
  const [stage, setStage] = useState<"chat" | "done">("chat");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const [items, setItems] = useState<Item[]>(() => [
    ...(s.words ? [{ kind: "words", words: s.words } as Item] : []),
    { kind: "bot", text: s.opener },
  ]);
  const msgs = useRef<Msg[]>([{ role: "assistant", content: s.opener }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [talking, setTalking] = useState(false);
  const [listening, setListening] = useState(false);
  const [rate, setRate] = useState(1);
  const [micOk, setMicOk] = useState(false);
  const [ios, setIos] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | "empty" | "error" | null>(null);
  const listener = useRef<Listener | null>(null);
  const heard = useRef("");
  const logEnd = useRef<HTMLDivElement>(null);

  const say = useCallback((text: string) => speak(text, rate, setTalking), [rate]);
  const lastBot = () => [...msgs.current].reverse().find((m) => m.role === "assistant")?.content ?? "";

  // Start the session (counts toward today's limit). The ref stops React from starting it twice.
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      setStatus("لحظة…");
      try {
        if (!(await ensureSignedIn())) throw new Error("not_signed_in");
        const { sessionId } = await post<{ sessionId: string }>("/api/session", { scenarioId: s.id });
        setSessionId(sessionId);
        setStatus("");
        say(s.opener);
      } catch (e) {
        setStartError(errText((e as Error).message));
        setStatus("");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.id]);

  useEffect(() => () => stopSpeaking(), []);

  useEffect(() => {
    setIos(isIOS());
    setMicOk(canListen());
  }, []);

  useEffect(() => {
    logEnd.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [items]);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || busy || !sessionId) return;
      stopSpeaking();
      setInput("");
      setItems((x) => [...x, { kind: "me", text }]);
      msgs.current = [...msgs.current, { role: "user", content: text }];
      setBusy(true);
      setStatus("زقزوق بيفكر…");
      try {
        const { reply } = await post<{ reply: string }>("/api/chat", {
          scenarioId: s.id,
          sessionId,
          messages: msgs.current,
        });
        msgs.current = [...msgs.current, { role: "assistant", content: reply }];
        setItems((x) => [...x, { kind: "bot", text: reply }]);
        setStatus("");
        say(reply);
      } catch (e) {
        setStatus(errText((e as Error).message));
        if ((e as Error).message !== "session_limit") {
          // Let them try again with the same sentence.
          msgs.current = msgs.current.slice(0, -1);
          setItems((x) => x.slice(0, -1));
          setInput(text);
        }
      }
      setBusy(false);
    },
    [busy, sessionId, s.id, say],
  );

  // Microphone: tap to start, tap again to send.
  function toggleMic() {
    if (listening) {
      listener.current?.stop();
      return;
    }
    stopSpeaking();
    heard.current = "";
    listener.current ??= createListener({
      onText: (t) => {
        heard.current = t;
        setInput(t);
      },
      onState: (on) => {
        setListening(on);
        if (!on && heard.current.trim()) {
          const t = heard.current;
          heard.current = "";
          send(t);
        }
      },
      onError: (code) => {
        if (code === "not-allowed" || code === "service-not-allowed") {
          setMicOk(false);
          setStatus("ما قدرنا نستعمل الميكروفون. استعمل ميكروفون الكيبورد أو اكتب.");
        } else if (code !== "no-speech" && code !== "aborted") {
          setStatus("ما اشتغل الميكروفون، جرّب كمان مرة.");
        }
      },
    });
    listener.current?.start();
  }

  async function help() {
    if (busy || !sessionId) return;
    setBusy(true);
    setStatus("زقزوق بيجهزلك مساعدة…");
    try {
      const v = await post<{ ar: string; en: string }>("/api/help", { scenarioId: s.id, sessionId, messages: msgs.current });
      setItems((x) => [...x, { kind: "hint", ar: v.ar, en: v.en }]);
      setStatus("");
    } catch (e) {
      setStatus(errText((e as Error).message));
    }
    setBusy(false);
  }

  async function translate(i: number, text: string) {
    setItems((x) => x.map((it, j) => (j === i && it.kind === "bot" ? { ...it, tr: "…" } : it)));
    let tr = "ما زبطت الترجمة، جرّب كمان مرة.";
    try {
      tr = (await post<{ ar: string }>("/api/translate", { sessionId, text })).ar;
    } catch (e) {
      if ((e as Error).message === "session_limit") tr = errText("session_limit");
    }
    setItems((x) => x.map((it, j) => (j === i && it.kind === "bot" ? { ...it, tr } : it)));
  }

  async function finish() {
    stopSpeaking();
    listener.current?.stop();
    setStage("done");
    window.scrollTo(0, 0);
    if (!sessionId) return setFeedback("error");
    const said = msgs.current.filter((m) => m.role === "user").map((m) => m.content);
    try {
      const r = await post<Feedback & { empty?: boolean }>("/api/feedback", { scenarioId: s.id, sessionId, said });
      setFeedback(r.empty ? "empty" : r);
    } catch {
      setFeedback("error");
    }
  }

  const face = talking ? "talk" : listening ? "listen" : null;

  if (stage === "done") {
    return (
      <>
        <header className="hero">
          <nav className="topnav">
            <Link href="/">الرئيسية</Link>
          </nav>
          <Avatar small mode={face} />
        </header>
        <main>
          <div className="fb">
            {feedback === null && (
              <div className="box">
                <h3>زقزوق بيجهز ملاحظاتك…</h3>
              </div>
            )}
            {feedback === "empty" && (
              <div className="box">
                <h3>ولا يهمك!</h3>
                <p>ما حكيت ولا جملة هالمرة، وهذا طبيعي. أول خطوة أصعب خطوة. جرّب جملة وحدة بس المرة الجاية.</p>
              </div>
            )}
            {feedback === "error" && (
              <div className="box">
                <h3>خلصت المحادثة!</h3>
                <p>ما قدرنا نجهز الملاحظات هالمرة، بس المهم إنك حكيت. برافو.</p>
              </div>
            )}
            {feedback && typeof feedback === "object" && (
              <>
                <div className="box">
                  <h3>شغل حلو!</h3>
                  <p>{feedback.praise}</p>
                </div>
                <div className="box">
                  <h3>جمل ممكن تحكيها أحسن</h3>
                  {feedback.fixes.length === 0 && <p>ولا غلطة تستاهل الذكر. ممتاز!</p>}
                  {feedback.fixes.map((f, i) => (
                    <div className="fix" key={i}>
                      <div className="en old">{f.said}</div>
                      <div className="en new" onClick={() => say(f.better)} title="اضغط لتسمعها">
                        {f.better} 🔊
                      </div>
                      <div>{f.why}</div>
                    </div>
                  ))}
                </div>
                {s.words && (
                  <div className="box">
                    <h3>
                      كلمات الوحدة: استعملت {feedback.used?.length ?? 0} من {s.words.length}
                    </h3>
                    <div className="chips">
                      {s.words.map((w) => {
                        const ok = feedback.used?.some((u) => u.toLowerCase() === w.toLowerCase());
                        return (
                          <span className={`en${ok ? "" : " off"}`} key={w}>
                            {ok ? "✓ " : ""}
                            {w}
                          </span>
                        );
                      })}
                    </div>
                    {feedback.grammar && <p style={{ marginBottom: 0 }}>{feedback.grammar}</p>}
                  </div>
                )}
                <div className="box">
                  <h3>كلمات استعملتها</h3>
                  <div className="chips">
                    {feedback.words.length ? feedback.words.map((w) => <span className="en" key={w}>{w}</span>) : "—"}
                  </div>
                </div>
                <div className="box">
                  <h3>للمرة الجاية</h3>
                  <p>{feedback.tip}</p>
                </div>
              </>
            )}
            <div className="row2">
              <button className="big" onClick={() => window.location.reload()}>
                جرّب نفس الموقف
              </button>
              <Link className="btn" href={backHref(s)}>
                {s.grade ? "محادثات الوحدة" : "مواقف ثانية"}
              </Link>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <header className="hero">
        <nav className="topnav">
          <Link href={backHref(s)}>رجوع</Link>
          <span className="role">{s.roleAr}</span>
          <button onClick={finish} disabled={!sessionId}>
            خلّصت
          </button>
        </nav>
        <Avatar small mode={face} />
      </header>
      <main style={{ paddingTop: 0 }}>
        <div className="log" aria-live="polite">
          {items.map((it, i) => {
            if (it.kind === "words")
              return (
                <div className="hint" key={i}>
                  كلمات من الوحدة جرّب تستعملها:
                  <div className="en">{it.words.join(" · ")}</div>
                </div>
              );
            if (it.kind === "me")
              return (
                <div className="msg me" key={i}>
                  <div className="en">{it.text}</div>
                </div>
              );
            if (it.kind === "hint")
              return (
                <div className="hint" key={i}>
                  <div>{it.ar}</div>
                  <div className="en">{it.en}</div>
                  <div className="tools">
                    <button onClick={() => say(it.en)}>اسمعها</button>
                    <button onClick={() => setInput(it.en)}>استعملها</button>
                  </div>
                </div>
              );
            return (
              <div className="msg bot" key={i}>
                <div className="en">{it.text}</div>
                <div className="tools">
                  <button onClick={() => say(it.text)}>اسمع</button>
                  {!it.tr && (
                    <button onClick={() => translate(i, it.text)} disabled={!sessionId}>
                      ترجمة
                    </button>
                  )}
                </div>
                {it.tr && <div className="tr">{it.tr}</div>}
              </div>
            );
          })}
          <div ref={logEnd} />
        </div>

        {startError ? (
          <div className="box">
            <p className="err">{startError}</p>
            <Link className="btn big" href="/">
              الرئيسية
            </Link>
          </div>
        ) : (
          <div className="dock">
            <div className="status">{listening ? "زقزوق بيسمعك… لما تخلص اضغط الميكروفون مرة ثانية" : status}</div>
            <div className="row">
              {micOk && (
                <button className={`mic${listening ? " on" : ""}`} onClick={toggleMic} aria-label="احكي" disabled={!sessionId || busy}>
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-2.1A7 7 0 0 0 19 12h-2Z" />
                  </svg>
                </button>
              )}
              <input
                className="txt"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    send(input);
                  }
                }}
                placeholder="Type in English…"
                autoComplete="off"
                enterKeyHint="send"
                maxLength={500}
              />
              <button className="send" onClick={() => send(input)} disabled={!sessionId || busy}>
                إرسال
              </button>
            </div>
            <div className="row2">
              <button className="helpbtn" onClick={help} disabled={!sessionId || busy}>
                ساعدني
              </button>
              <button onClick={() => setRate((r) => (r < 0.9 ? 1 : 0.75))}>{rate < 0.9 ? "سرعة عادية" : "صوت أبطأ"}</button>
              <button onClick={() => say(lastBot())}>أعد آخر جملة</button>
            </div>
            {(!micOk || ios) && (
              <p className="note">
                {micOk
                  ? "على الآيفون: إذا الميكروفون ما زبط، اضغط على خانة الكتابة واستعمل زر الميكروفون في الكيبورد."
                  : "الميكروفون داخل الصفحة مش متاح على هذا المتصفح. اضغط على خانة الكتابة واستعمل زر الميكروفون في الكيبورد، أو اكتب."}
              </p>
            )}
          </div>
        )}
      </main>
    </>
  );
}
