import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ClipboardCheck, Dices, FileDown, Lock, PlayCircle } from "lucide-react";
import { useApp } from "@/hesab/app";
import { ClickGame } from "@/hesab/games";
import { CREDITS_PER_JOD, getLesson, gradeName, isFree, lessonKey } from "@/hesab/data";
import { QuizStep, VideoStep, WorksheetStep } from "@/hesab/lesson";

export const Route = createFileRoute("/lesson/$grade/$semester/$lesson")({
  loader: ({ params }) => {
    const g = Number(params.grade), s = Number(params.semester), n = Number(params.lesson);
    if (!getLesson(g, s, n)) throw notFound();
    return { g, s, n };
  },
  head: ({ loaderData }) => {
    const l = loaderData ? getLesson(loaderData.g, loaderData.s, loaderData.n) : undefined;
    const title = l ? `${l.en} · ${l.ar} | HESAB` : "HESAB | حساب";
    return {
      meta: [
        { title },
        { name: "description", content: "Video, picture game, worksheet and quick exam for this lesson." },
        { property: "og:title", content: title },
        { property: "og:description", content: "Interactive math lesson on HESAB." },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  notFoundComponent: () => <p className="p-10 text-center">Lesson not found</p>,
  errorComponent: () => <p className="p-10 text-center">Something went wrong</p>,
  component: LessonPage,
});

const STEPS = [
  { icon: PlayCircle, label: { ar: "شاهد الشرح", en: "Watch Video" } },
  { icon: Dices, label: { ar: "العب وتدرّب", en: "Play & Practice" } },
  { icon: FileDown, label: { ar: "ورقة العمل", en: "Worksheet" } },
  { icon: ClipboardCheck, label: { ar: "اختبر نفسك", en: "Quick Exam" } },
];

function LessonPage() {
  const { g, s, n } = Route.useLoaderData();
  const { t, unlocked, unlock, credits, setTopUpOpen } = useApp();
  const [step, setStep] = useState(0);
  useEffect(() => setStep(0), [g, s, n]);
  const l = getLesson(g, s, n)!;
  const key = lessonKey(g, s, n), seed = g * 1000 + s * 100 + n;
  const title = t(l);
  const open = isFree(n) || unlocked.includes(key);

  if (!open) {
    return (
      <main className="mx-auto max-w-md px-4 py-20 text-center">
        <Lock className="mx-auto h-14 w-14 text-muted-foreground" />
        <h1 className="mt-4 text-2xl font-black text-foreground">{title}</h1>
        <p className="mt-2 text-muted-foreground">{t({ ar: "هذا الدرس يحتاج نقطة واحدة لفتحه بشكل دائم.", en: "This lesson needs 1 credit to unlock permanently." })}</p>
        <button onClick={() => (credits > 0 ? unlock(key) : setTopUpOpen(true))} className="mt-6 rounded-2xl bg-primary px-6 py-3 font-extrabold text-primary-foreground shadow-brand">
          {credits > 0 ? t({ ar: "افتح الدرس بنقطة واحدة", en: "Unlock for 1 credit" }) : t({ ar: `اشحن ${CREDITS_PER_JOD} دروس بـ 1 دينار`, en: `Top Up ${CREDITS_PER_JOD} Lessons for 1 JOD` })}
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <Link to="/grade/$grade" params={{ grade: String(g) }} search={{ s }} className="print-hide text-sm font-bold text-primary">← {t(gradeName(g))} · {t(s === 1 ? { ar: "الفصل الأول", en: "Semester 1" } : { ar: "الفصل الثاني", en: "Semester 2" })}</Link>
      <h1 className="print-hide mt-3 text-3xl font-black text-foreground md:text-4xl">{t({ ar: "الدرس", en: "Lesson" })} {n}: {title}</h1>
      <div role="tablist" className="print-hide mt-6 grid grid-cols-2 gap-2 rounded-3xl bg-card p-2 shadow-soft sm:grid-cols-4">
        {STEPS.map((s, i) => (
          <button key={i} role="tab" aria-selected={step === i} onClick={() => setStep(i)} className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-3 font-extrabold transition ${step === i ? "bg-primary text-primary-foreground shadow-brand" : "text-muted-foreground hover:bg-muted"}`}>
            <s.icon className="h-5 w-5 shrink-0" /><span className="truncate">{i + 1}. {t(s.label)}</span>
          </button>
        ))}
      </div>
      <div className="mt-6" key={key}>
        {step === 0 && <VideoStep vkey={key} title={title} />}
        {step === 1 && <ClickGame grade={g} lesson={l} />}
        {step === 2 && <WorksheetStep grade={g} lesson={l} seed={seed} title={title} />}
        {step === 3 && <QuizStep grade={g} lesson={l} seed={seed} />}
      </div>
    </main>
  );
}
