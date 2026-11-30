import { useMemo, useState } from "react";
import { Lock, LockOpen } from "lucide-react";
import type { Lesson } from "./data";
import { useApp } from "./app";
import { makeProblem, withOptions } from "./problems";
import { VisualView } from "./visuals";
import { Cards, GameButton, svgHit } from "./game-controls";
import { sfx } from "./sound";
import { engineFor } from "./game-rules";

/** Advanced lessons retain their exact topic, operands and parameter, not a generic easy sum. */
export function TopicRound({ r, grade, lesson, solve }: { r: () => number; grade: number; lesson: Lesson; solve: (clean: boolean) => void }) {
  const { t } = useApp();
  const p = useMemo(() => withOptions(makeProblem(lesson.kind, lesson.p, grade, r), r), [r, grade, lesson]);
  const family = engineFor(lesson.kind);
  const [taps, setTaps] = useState<number[]>([]);
  const [guess, setGuess] = useState<number | null>(null);
  const [opened, setOpened] = useState(false);
  const [rolled, setRolled] = useState(false);
  const [rolling, setRolling] = useState(false);
  const tap = (i: number) => { sfx.pop(); setTaps((xs) => xs.includes(i) ? xs.filter((x) => x !== i) : [...xs, i]); };
  const right = () => { setOpened(true); solve(true); };
  const numbers = p.text.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  const vault = family === "balance";
  const picto = p.v?.t === "picto" ? p.v : undefined;
  const geo = p.v?.t === "shape" ? p.v : undefined;
  const fractions = lesson.kind === "fracop" ? [...p.text.matchAll(/(\d+)\/(\d+)/g)].map((m) => ({ num: Number(m[1]), den: Number(m[2]) })) : [];
  const parts = fractions.length ? fractions : lesson.kind === "decimal" ? numbers.slice(0, 2).map((n) => ({ num: Math.round(n * 10), den: 10 })) : [];
  const shadeOps = parts.length > 0;
  const reveal = taps.includes(99);
  const answer = Number(p.answer);
  const tilt = guess === null || !Number.isFinite(answer) ? 0 : Math.max(-12, Math.min(12, (answer - guess) * 3));
  return <div>
    <p className="mb-2 text-lg font-bold text-foreground">{t(p.q)}</p>
    <p className="mb-4 break-words text-2xl font-black text-foreground sm:text-3xl" dir="ltr">{p.text}</p>
    {family === "muldiv" && <>
      <GameButton disabled={rolling || rolled} onClick={() => { sfx.click(); setRolling(true); setTimeout(() => { setRolling(false); setRolled(true); sfx.pop(); }, 450); }} className="mb-4 rounded-2xl bg-primary px-6 py-3 text-lg text-primary-foreground">
        <svg viewBox="0 0 80 50" className={`h-12 w-20 ${rolling ? "game-roll" : ""}`} aria-hidden="true"><rect x="4" y="4" width="36" height="36" rx="8" fill="var(--primary)" stroke="var(--primary-foreground)" /><rect x="40" y="10" width="36" height="36" rx="8" fill="var(--amber)" />{[14, 30, 50, 66].map((x, i) => <circle key={x} cx={x} cy={i < 2 ? 22 : 28} r="4" fill="var(--card)" />)}</svg>
        {t({ ar: "ارمِ النرد", en: "Roll Dice" })}
      </GameButton>
      {rolled && <div className="mb-4 flex flex-wrap justify-center gap-2" dir="ltr">
        {numbers.slice(0, 4).map((n, i) => <GameButton key={i} onClick={() => tap(i)} className={`min-w-20 rounded-2xl border-2 p-3 ${taps.includes(i) ? "border-primary bg-primary/10" : "border-amber bg-amber/10"}`} aria-pressed={taps.includes(i)}>
          <svg viewBox="0 0 80 60" className="h-16 w-20"><path d="M5 20 Q40 -5 75 20 L65 55 H15 Z" fill="var(--amber)" /><text x="40" y="40" textAnchor="middle" fontWeight="900" fontSize="17" fill="var(--amber-foreground)">{n}</text>{taps.includes(i) && <path d="M15 10 L22 3 L29 10" fill="none" stroke="var(--primary)" strokeWidth="3" />}</svg>
        </GameButton>)}
      </div>}
    </>}
    {picto && <div className="mx-auto mb-4 max-w-md space-y-2" dir="ltr">{picto.rows.map((n, row) => <div key={row} className={`flex flex-wrap justify-center gap-2 rounded-xl p-2 ${row === picto.ask ? "bg-amber/20" : "bg-muted"}`}>
      {Array.from({ length: n }, (_, i) => <GameButton key={i} onClick={() => tap(row * 10 + i)} aria-label={t({ ar: `مكعب ${i + 1} في الصف ${row + 1}`, en: `Cube ${i + 1} in row ${row + 1}` })} className="p-0">
        <svg viewBox="0 0 40 40" className="h-10 w-10"><rect x="2" y="2" width="36" height="36" rx="7" fill={taps.includes(row * 10 + i) ? "var(--amber)" : "var(--primary)"} /><text x="20" y="26" textAnchor="middle" fontSize="15" fill="var(--primary-foreground)">{taps.includes(row * 10 + i) ? i + 1 : "•"}</text></svg>
      </GameButton>)}
    </div>)}</div>}
    {geo && <div className="mb-4" dir="ltr"><p className="mb-2 font-bold text-primary">{t({ ar: "انقر على الأضلاع للعد", en: "Tap the sides to count" })}</p><svg viewBox="0 0 220 220" className="mx-auto h-56 w-56">
      {Array.from({ length: geo.sides }, (_, i) => { const point = (j: number) => [110 + 85 * Math.cos(j * 2 * Math.PI / geo.sides - Math.PI / 2), 110 + 85 * Math.sin(j * 2 * Math.PI / geo.sides - Math.PI / 2)]; const [x1, y1] = point(i), [x2, y2] = point(i + 1); return <g key={i} {...svgHit(t({ ar: `الضلع ${i + 1}`, en: `Side ${i + 1}` }), () => tap(i))} className="cursor-pointer"><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={taps.includes(i) ? "var(--amber)" : "var(--primary)"} strokeWidth="14" strokeLinecap="round" />{taps.includes(i) && <text x={((x1 ?? 0) + (x2 ?? 0)) / 2} y={((y1 ?? 0) + (y2 ?? 0)) / 2} textAnchor="middle" fontSize="18" fontWeight="900" fill="var(--foreground)">{i + 1}</text>}</g>; })}
    </svg></div>}
    {shadeOps && <div className="mx-auto mb-4 max-w-xl space-y-3" dir="ltr">
      <p className="font-bold text-primary" dir="auto">{t({ ar: "انقر على أجزاء العددين لتلوينها ثم اختر الناتج", en: "Tap parts of both numbers to shade them, then choose the result" })}</p>
      {parts.map((part, row) => { const cells = Math.min(part.num, 30); return <div key={row}>
        <p className="mb-1 font-bold text-foreground">{lesson.kind === "decimal" ? part.num / 10 : `${part.num}/${part.den}`}</p>
        <svg viewBox={`0 0 ${Math.min(cells, 10) * 40} ${Math.ceil(cells / 10) * 40}`} className="mx-auto max-h-32 w-full">
          {Array.from({ length: cells }, (_, i) => <rect key={i} {...svgHit(t({ ar: `جزء ${i + 1} للعدد ${row + 1}`, en: `Part ${i + 1} of number ${row + 1}` }), () => tap(row * 40 + i))} x={(i % 10) * 40 + 2} y={Math.floor(i / 10) * 40 + 2} width="36" height="36" rx="5" fill={taps.includes(row * 40 + i) ? (row ? "var(--amber)" : "var(--primary)") : "var(--secondary)"} stroke="var(--primary)" className="cursor-pointer" />)}
        </svg>
        {part.num > 30 && <p className="text-sm text-muted-foreground">{t({ ar: `كل مجموعة تمثّل ${part.num} جزءًا من عشرة`, en: `Each group represents ${part.num} tenths` })}</p>}
      </div>; })}
    </div>}
    {p.v && !picto && !geo && <div className="mx-auto mb-4 max-w-md"><GameButton aria-label={t({ ar: "تفحّص الرسم", en: "Inspect the illustration" })} onClick={() => tap(99)} className={`block w-full rounded-xl border-2 p-3 ${reveal ? "border-amber bg-amber/10" : "border-primary/20 bg-card"}`}><VisualView v={p.v} /></GameButton></div>}
    {!p.v && !shadeOps && !vault && family !== "muldiv" && <div className="mx-auto mb-4 flex max-w-xl flex-wrap justify-center gap-2" dir="ltr">
      {numbers.slice(0, 6).map((n, i) => <GameButton key={i} onClick={() => tap(i)} aria-pressed={taps.includes(i)} className={`min-h-16 min-w-16 rounded-xl border-2 px-3 text-xl ${taps.includes(i) ? "border-amber bg-amber/20" : "border-primary bg-primary/10"}`}><svg viewBox="0 0 44 44" className="h-8 w-8" aria-hidden="true"><path d="M4 12 L22 3 L40 12 V34 L22 43 L4 34Z" fill="var(--primary)" /><path d="M4 12 L22 21 L40 12 M22 21 V43" fill="none" stroke="var(--amber)" strokeWidth="2" /></svg>{n}</GameButton>)}
    </div>}
    {vault && <div className="mx-auto mb-4 max-w-sm" dir="ltr"><svg viewBox="0 0 320 140" className="w-full" aria-hidden="true">
      <path d="M160 35 L140 130 H180 Z" fill="var(--foreground)" />
      <g className="game-beam" style={{ transform: `rotate(${tilt}deg)` }}><path d="M30 40 H290" stroke="var(--primary)" strokeWidth="8" /><path d="M35 40 L60 90 L85 40 M235 40 L260 90 L285 40" fill="none" stroke="var(--amber)" strokeWidth="5" /><text x="60" y="68" textAnchor="middle" fontWeight="900" fontSize="18" fill="var(--foreground)">{guess ?? "?"}</text><text x="260" y="68" textAnchor="middle" fontSize="18" fill="var(--foreground)">?</text></g>
    </svg><div className={`mx-auto flex w-40 items-center justify-center gap-2 rounded-xl border-4 p-3 ${opened ? "border-success text-success" : "border-muted-foreground text-muted-foreground"}`}>{opened ? <LockOpen /> : <Lock />}<span className="font-black">{opened ? p.answer : "?"}</span></div></div>}
    {(family !== "muldiv" || rolled) && <Cards options={p.options} answer={p.answer} onRight={() => { setGuess(answer); right(); }} onWrong={() => { sfx.wrong(); setGuess(answer + 1); }} />}
  </div>;
}