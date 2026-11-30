import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ClipboardCheck, Dices, FileDown, PlayCircle } from "lucide-react";
import logo from "@/assets/hesab_logo.png.asset.json";
import { useApp } from "@/hesab/app";
import { gradeName, tiers } from "@/hesab/data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HESAB | حساب — Math, Made to Click" },
      { name: "description", content: "منصة رياضيات تفاعلية ثنائية اللغة للصفوف 1–10 وفق المنهاج الأردني: فيديو، ألعاب، أوراق عمل واختبارات." },
      { property: "og:title", content: "HESAB | حساب — Math, Made to Click" },
      { property: "og:description", content: "Bilingual interactive math for Jordanian Grades 1–10." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const tierStyle = {
  1: { card: "bg-amber/15 ring-amber/40", chip: "bg-amber text-amber-foreground", emoji: "🎈" },
  2: { card: "bg-primary/10 ring-primary/30", chip: "bg-primary text-primary-foreground", emoji: "🚀" },
  3: { card: "bg-foreground ring-foreground text-primary-foreground", chip: "bg-coral text-coral-foreground", emoji: "🧩" },
} as const;

function Home() {
  const { t, lang } = useApp();
  const Arrow = lang === "ar" ? ArrowLeft : ArrowRight;
  const steps = [
    { icon: PlayCircle, label: { ar: "شاهد الشرح", en: "Watch Video" }, c: "bg-primary text-primary-foreground" },
    { icon: Dices, label: { ar: "العب وتدرّب", en: "Play Math Game" }, c: "bg-amber text-amber-foreground" },
    { icon: FileDown, label: { ar: "حمّل ورقة العمل", en: "Download Worksheet" }, c: "bg-coral text-coral-foreground" },
    { icon: ClipboardCheck, label: { ar: "اختبر نفسك", en: "Take Exam" }, c: "bg-success text-success-foreground" },
  ];
  return (
    <main>
      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 select-none text-6xl font-black text-primary/10">
          {["+", "−", "×", "÷", "+", "×", "÷", "−"].map((s, i) => <span key={i} className="float-sym absolute" style={{ left: `${(i * 13 + 5) % 95}%`, top: `${(i * 29 + 8) % 85}%`, animationDelay: `${i * 0.7}s`, color: i % 3 === 1 ? "var(--amber)" : undefined, opacity: i % 3 === 1 ? 0.25 : undefined }}>{s}</span>)}
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
          <div>
            <span className="inline-block rounded-full bg-amber/20 px-4 py-1.5 text-sm font-bold text-amber-foreground">{t({ ar: "🇯🇴 وفق المنهاج الأردني · الصف الأول – العاشر", en: "🇯🇴 Jordanian curriculum · Grades 1–10" })}</span>
            <h1 className="mt-5 text-4xl font-black leading-tight text-foreground md:text-5xl">{t({ ar: "الرياضيات... بطريقة تُفهم فورًا", en: "Math, Made to Click." })}</h1>
            <p className="mt-4 text-lg text-muted-foreground">{t({ ar: "أهلًا بطلاب الأردن وأهاليهم! دروس فيديو قصيرة، ألعاب نرد تفاعلية، أوراق عمل للطباعة واختبارات سريعة — كلها في مكان واحد.", en: "Welcome, Jordanian students and parents! Short video lessons, interactive dice games, printable worksheets and quick exams — all in one place." })}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#grades" className="flex items-center gap-2 rounded-2xl bg-primary px-7 py-3.5 text-lg font-extrabold text-primary-foreground shadow-brand transition hover:-translate-y-0.5">{t({ ar: "ابدأ الدروس المجانية", en: "Start Free Lessons" })}<Arrow className="h-5 w-5" /></a>
            </div>
          </div>
          <div className="flex justify-center"><img src={logo.url} alt="HESAB | حساب" fetchPriority="high" className="dice-bob w-72 mix-blend-multiply md:w-96" /></div>
        </div>
        <div className="relative mx-auto max-w-6xl px-4 pb-6">
          <ol className="grid grid-cols-2 gap-3 rounded-3xl bg-card p-4 shadow-soft md:grid-cols-4">
            {steps.map((s, i) => (
              <li key={i} className="flex items-center gap-3 rounded-2xl p-3">
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${s.c}`}><s.icon className="h-6 w-6" /></span>
                <span className="min-w-0"><span className="block text-xs font-bold text-muted-foreground">{t({ ar: "الخطوة", en: "Step" })} {i + 1}</span><span className="font-extrabold text-foreground">{t(s.label)}</span></span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="grades" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-14">
        <h2 className="text-3xl font-black text-foreground">{t({ ar: "اختر صفّك", en: "Choose your grade" })}</h2>
        <p className="mt-2 text-muted-foreground">{t({ ar: "أول 4 دروس في كل فصل دراسي مجانية بالكامل.", en: "The first 4 lessons of every semester are completely free." })}</p>
        <div className="mt-8 space-y-6">
          {tiers.map((tier) => {
            const st = tierStyle[tier.tier];
            return (
              <div key={tier.tier} className={`rounded-3xl p-6 ring-1 ${st.card}`}>
                <div className="mb-4 flex items-center gap-3">
                  <span className="text-3xl">{st.emoji}</span>
                  <div><h3 className="text-xl font-extrabold">{t(tier.name)}</h3><p className="text-sm opacity-75">{t(tier.desc)}</p></div>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {tier.grades.map((g) => (
                    <Link key={g} to="/grade/$grade" params={{ grade: String(g) }} className="group flex flex-col items-center gap-2 rounded-2xl bg-card p-5 text-foreground shadow-soft transition hover:-translate-y-1 hover:shadow-brand">
                      <span className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl font-black ${st.chip}`}>{g}</span>
                      <span className="font-extrabold">{t(gradeName(g))}</span>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
