import { useMemo, useRef, useState } from "react";
import { Check, Download, Flame, PlayCircle, RotateCcw, Star, Trophy, X } from "lucide-react";
import logo from "@/assets/hesab_logo.png.asset.json";
import { useApp } from "./app";
import { gradeName, rng, videos, type Lesson } from "./data";
import { makeProblem, problemsFor, quizFor, sameAnswer, type Problem } from "./problems";
import { VisualView } from "./visuals";

export function LessonGame({ grade, lesson }: { grade: number; lesson: Lesson }) {
  const { t } = useApp();
  const r = useRef(rng(Date.now() % 100000));
  const next = () => makeProblem(lesson.kind, lesson.p, grade, r.current);
  const [p, setP] = useState<Problem>(() => makeProblem(lesson.kind, lesson.p, grade, rng(grade * 7 + lesson.en.length)));
  const [ans, setAns] = useState("");
  const [res, setRes] = useState<"right" | "wrong" | null>(null);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const check = (given: string) => {
    if (given.trim() === "" || res === "right") return;
    setAns(given);
    if (sameAnswer(given, p.answer)) { setRes("right"); setStreak((s) => { setBest((b) => Math.max(b, s + 1)); return s + 1; }); }
    else { setRes("wrong"); setStreak(0); }
  };
  const newOne = () => { setP(next()); setAns(""); setRes(null); };
  const guess = p.v?.t === "balance" && ans !== "" && !Number.isNaN(Number(ans)) ? Number(ans) : null;
  return (
    <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary/10 via-card to-amber/15 p-6 text-center">
      <div className="mb-4 flex flex-wrap items-center justify-center gap-3 text-sm font-bold">
        <span className="rounded-full bg-card px-3 py-1 text-primary shadow-sm">{t(lesson)}</span>
        <span className="flex items-center gap-1 rounded-full bg-card px-3 py-1 text-coral shadow-sm"><Flame className="h-4 w-4" />{t({ ar: "السلسلة", en: "Streak" })}: {streak}</span>
        <span className="flex items-center gap-1 rounded-full bg-card px-3 py-1 text-amber-foreground shadow-sm"><Trophy className="h-4 w-4 text-amber" />{t({ ar: "الأفضل", en: "Best" })}: {best}</span>
      </div>
      <p className="mb-4 text-lg font-bold text-foreground">{t(p.q)}</p>
      {p.v && <div className="mb-4 rounded-2xl bg-card p-4 shadow-soft"><VisualView v={p.v} guess={guess} /></div>}
      <p className="mb-4 text-3xl font-extrabold text-foreground" dir="ltr">{p.text}</p>
      <div className="mx-auto max-w-md">
        {p.choices ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" dir="ltr">
            {p.choices.map((c) => <button key={c} onClick={() => check(c)} className={`rounded-xl border-2 bg-card py-3 text-xl font-extrabold transition ${ans === c ? (res === "right" ? "border-success text-success" : "border-destructive text-destructive") : "border-border hover:border-primary"}`}>{c}</button>)}
          </div>
        ) : (
          <div className="flex gap-2" dir="ltr">
            <input inputMode="decimal" value={ans} onChange={(e) => { setAns(e.target.value); if (res === "wrong") setRes(null); }} onKeyDown={(e) => e.key === "Enter" && check(ans)} aria-label={t({ ar: "إجابتك", en: "Your answer" })} className="min-w-0 flex-1 rounded-xl border bg-card px-4 py-3 text-center text-xl font-bold outline-hidden focus:ring-2 focus:ring-primary" />
            <button onClick={() => check(ans)} className="shrink-0 rounded-xl bg-amber px-5 font-extrabold text-amber-foreground">{t({ ar: "تحقق", en: "Check" })}</button>
          </div>
        )}
        {res === "right" && <p className="mt-4 animate-in zoom-in text-xl font-extrabold text-success">🎉 {t({ ar: "رائع! إجابة صحيحة", en: "Awesome! Correct" })} ⭐</p>}
        {res === "wrong" && <p className="mt-4 font-bold text-destructive">{t({ ar: "حاول مرة أخرى! الإجابة الصحيحة:", en: "Nice try! The answer was:" })} <span dir="ltr">{p.answer}</span></p>}
        <button onClick={newOne} className="mt-5 rounded-2xl bg-primary px-8 py-3 text-lg font-extrabold text-primary-foreground shadow-brand transition hover:-translate-y-0.5">🎲 {t({ ar: "مسألة جديدة", en: "New problem" })}</button>
      </div>
      {res === "right" && <div aria-hidden className="pointer-events-none absolute inset-0">{Array.from({ length: 14 }, (_, i) => <Star key={i} className="confetti absolute h-5 w-5 fill-amber text-amber" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 5) * 80}ms` }} />)}</div>}
    </div>
  );
}

export function VideoStep({ vkey, title }: { vkey: string; title: string }) {
  const { t } = useApp();
  const id = videos[vkey];
  return (
    <div className="space-y-5">
      <div className="aspect-video overflow-hidden rounded-3xl bg-foreground">
        {id ? <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${id}`} title={title} allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" /> : (
          <div className="flex h-full flex-col items-center justify-center gap-3 bg-linear-to-br from-primary to-foreground text-primary-foreground">
            <PlayCircle className="h-16 w-16 opacity-90" />
            <p className="px-6 text-center text-lg font-bold">{title}</p>
            <p className="text-sm opacity-70">{t({ ar: "فيديو الشرح قريبًا", en: "Lesson video coming soon" })}</p>
          </div>
        )}
      </div>
      <div className="rounded-3xl bg-card p-5 shadow-soft">
        <h3 className="mb-3 font-extrabold text-foreground">{t({ ar: "أهم النقاط", en: "Key takeaways" })}</h3>
        <ul className="space-y-2 text-muted-foreground">
          {[{ ar: `فهم الفكرة الأساسية في درس "${title}"`, en: `Understand the core idea of "${title}"` }, { ar: "حل أمثلة خطوة بخطوة", en: "Work through examples step by step" }, { ar: "ربط الدرس بمواقف من الحياة اليومية", en: "Connect the lesson to everyday life" }].map((k, i) => (
            <li key={i} className="flex gap-2"><Check className="mt-0.5 h-5 w-5 shrink-0 text-success" />{t(k)}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function WorksheetStep({ grade, lesson, seed, title }: { grade: number; lesson: Lesson; seed: number; title: string }) {
  const { t } = useApp();
  const probs = useMemo(() => problemsFor(lesson, grade, seed * 31 + 5, 6), [grade, lesson, seed]);
  return (
    <div className="space-y-4">
      <div className="print-area rounded-3xl border-2 border-dashed border-primary/30 bg-card p-8 shadow-soft">
        <div className="mb-6 flex items-center justify-between gap-4 border-b pb-4">
          <div>
            <p className="text-sm font-bold text-primary">{t(gradeName(grade))} · {t({ ar: "ورقة عمل", en: "Worksheet" })}</p>
            <h3 className="text-2xl font-extrabold text-foreground">{title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{t({ ar: "الاسم: ________________   التاريخ: ________", en: "Name: ________________   Date: ________" })}</p>
          </div>
          <img src={logo.url} alt="HESAB" className="h-20 w-auto shrink-0 mix-blend-multiply" />
        </div>
        <ol className="grid gap-x-8 gap-y-5 sm:grid-cols-2" dir="ltr">
          {probs.map((p, i) => <li key={i} className="break-inside-avoid rounded-2xl border p-3 text-foreground"><p className="mb-2 text-sm font-semibold text-muted-foreground" dir="auto"><span className="text-primary">{i + 1}.</span> {t(p.q)}</p>{p.v && <div className="mb-2 max-h-40 [&_svg]:max-h-36"><VisualView v={p.v} /></div>}<p className="text-lg font-bold">{p.text.replace("?", "______")}</p>{p.choices && <p className="mt-1 text-sm text-muted-foreground">{p.choices.map((c) => `☐ ${c}`).join("   ")}</p>}</li>)}
        </ol>
      </div>
      <button onClick={() => window.print()} className="flex items-center gap-2 rounded-2xl bg-primary px-6 py-3 font-extrabold text-primary-foreground shadow-brand hover:opacity-90"><Download className="h-5 w-5" />{t({ ar: "تحميل ورقة العمل PDF", en: "Download Worksheet PDF" })}</button>
      <p className="text-xs text-muted-foreground">{t({ ar: "اختر \"حفظ كملف PDF\" من نافذة الطباعة.", en: "Choose \"Save as PDF\" in the print window." })}</p>
    </div>
  );
}

export function QuizStep({ grade, lesson, seed }: { grade: number; lesson: Lesson; seed: number }) {
  const { t } = useApp();
  const qs = useMemo(() => quizFor(lesson, grade, seed * 17 + 3), [grade, lesson, seed]);
  const [picks, setPicks] = useState<Record<number, string>>({});
  const [done, setDone] = useState(false);
  const score = qs.filter((q, i) => picks[i] === q.answer).length;
  return (
    <div className="space-y-4">
      {qs.map((q, i) => (
        <div key={i} className="rounded-3xl bg-card p-5 shadow-soft">
          <p className="mb-3 font-bold text-muted-foreground">{t({ ar: "السؤال", en: "Question" })} {i + 1}</p>
          <p className="mb-2 font-semibold text-foreground">{t(q.q)}</p>{q.v && <div className="mb-3"><VisualView v={q.v} /></div>}<p className="mb-4 text-2xl font-extrabold text-foreground" dir="ltr">{q.text}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" dir="ltr">
            {q.options.map((o) => {
              const sel = picks[i] === o, right = done && o === q.answer, wrong = done && sel && o !== q.answer;
              return (
                <button key={o} disabled={done} onClick={() => setPicks((p) => ({ ...p, [i]: o }))} className={`flex items-center justify-center gap-1 rounded-xl border-2 py-3 text-lg font-bold transition ${right ? "border-success bg-success/15 text-success" : wrong ? "border-destructive bg-destructive/10 text-destructive" : sel ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/50"}`}>
                  {right && <Check className="h-4 w-4" />}{wrong && <X className="h-4 w-4" />}{o}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {!done ? (
        <button disabled={Object.keys(picks).length < qs.length} onClick={() => setDone(true)} className="w-full rounded-2xl bg-primary py-3.5 text-lg font-extrabold text-primary-foreground shadow-brand disabled:opacity-50">{t({ ar: "تصحيح الاختبار", en: "Submit Exam" })}</button>
      ) : (
        <div className="animate-in zoom-in-95 rounded-3xl bg-linear-to-br from-amber/25 to-primary/15 p-6 text-center">
          <p className="text-5xl">{score === 5 ? "🏆" : score >= 3 ? "🌟" : "💪"}</p>
          <p className="mt-2 text-3xl font-extrabold text-foreground">{score} / 5</p>
          <p className="mt-1 font-semibold text-muted-foreground">{score === 5 ? t({ ar: "علامة كاملة! أنت بطل الرياضيات!", en: "Perfect score! You're a math champion!" }) : score >= 3 ? t({ ar: "أحسنت! أداء رائع.", en: "Well done! Great work." }) : t({ ar: "لا بأس، تدرّب أكثر وستنجح!", en: "Keep practicing, you've got this!" })}</p>
          <button onClick={() => { setPicks({}); setDone(false); }} className="mx-auto mt-4 flex items-center gap-2 rounded-2xl bg-card px-6 py-3 font-extrabold text-primary shadow-soft"><RotateCcw className="h-5 w-5" />{t({ ar: "أعد المحاولة", en: "Try Again" })}</button>
        </div>
      )}
    </div>
  );
}
