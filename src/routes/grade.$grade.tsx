import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useApp } from "@/hesab/app";
import { gradeName, isFree, lessonKey, lessons } from "@/hesab/data";
import { FreeBadge, LockBadge } from "@/hesab/layout";

export const Route = createFileRoute("/grade/$grade")({
  validateSearch: (search: Record<string, unknown>): { s?: number } => (Number(search["s"]) === 2 ? { s: 2 } : {}),
  loader: ({ params }) => {
    const g = Number(params.grade);
    if (!lessons[g]) throw notFound();
    return { g };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `Grade ${loaderData.g} Math | HESAB حساب` : "HESAB | حساب" },
      { name: "description", content: "Jordanian curriculum math lessons with videos, games, worksheets and exams." },
      { property: "og:title", content: loaderData ? `Grade ${loaderData.g} Math | HESAB` : "HESAB" },
      { property: "og:description", content: "Bilingual math lessons for Jordanian students." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  notFoundComponent: () => <p className="p-10 text-center">Grade not found</p>,
  errorComponent: () => <p className="p-10 text-center">Something went wrong</p>,
  component: GradePage,
});

function GradePage() {
  const { g } = Route.useLoaderData();
  const sem = Route.useSearch().s === 2 ? 2 : 1;
  const { t, lang, unlocked, unlock, credits, setTopUpOpen } = useApp();
  const navigate = useNavigate();
  const Chev = lang === "ar" ? ChevronLeft : ChevronRight;
  const list = lessons[g]?.[sem - 1] ?? [];
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <Link to="/" hash="grades" className="text-sm font-bold text-primary">{t({ ar: "← كل الصفوف", en: "← All grades" })}</Link>
      <h1 className="mt-3 text-4xl font-black text-foreground">{t(gradeName(g))}</h1>
      <p className="mt-1 text-muted-foreground">{t({ ar: "دروس الرياضيات وفق المنهاج الأردني", en: "Math lessons following the Jordanian curriculum" })}</p>
      <div role="tablist" className="mt-6 grid grid-cols-2 gap-2 rounded-3xl bg-card p-2 shadow-soft">
        {([1, 2] as const).map((x) => (
          <Link key={x} role="tab" aria-selected={sem === x} to="/grade/$grade" params={{ grade: String(g) }} search={x === 2 ? { s: 2 } : {}} className={`rounded-2xl py-3 text-center text-lg font-extrabold transition ${sem === x ? "bg-primary text-primary-foreground shadow-brand" : "text-muted-foreground hover:bg-muted"}`}>
            {t(x === 1 ? { ar: "الفصل الأول", en: "Semester 1" } : { ar: "الفصل الثاني", en: "Semester 2" })}
          </Link>
        ))}
      </div>
      <ul className="mt-6 space-y-3">
        {list.map((l, i) => {
          const n = i + 1, key = lessonKey(g, sem, n), free = isFree(n), open = free || unlocked.includes(key);
          const go = () => navigate({ to: "/lesson/$grade/$semester/$lesson", params: { grade: String(g), semester: String(sem), lesson: String(n) } });
          const onClick = () => {
            if (open) return go();
            if (credits < 1) return setTopUpOpen(true);
            if (confirm(t({ ar: `استخدام نقطة واحدة لفتح "${l.ar}" بشكل دائم؟`, en: `Spend 1 credit to permanently unlock "${l.en}"?` })) && unlock(key)) go();
          };
          return (
            <li key={n}>
              <button onClick={onClick} className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl bg-card p-4 text-start shadow-soft transition hover:-translate-y-0.5 hover:shadow-brand">
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl text-lg font-black ${open ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{n}</span>
                <span className="min-w-0"><span className="block truncate font-extrabold text-foreground">{t(l)}</span><span className="text-xs text-muted-foreground">{t({ ar: "فيديو · لعبة · ورقة عمل · اختبار", en: "Video · Game · Worksheet · Exam" })}</span></span>
                <span className="flex items-center gap-2">{free ? <FreeBadge /> : open ? <span className="text-xs font-bold text-success">{t({ ar: "مفتوح", en: "Unlocked" })}</span> : <LockBadge />}<Chev className="h-5 w-5 text-muted-foreground" /></span>
              </button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
