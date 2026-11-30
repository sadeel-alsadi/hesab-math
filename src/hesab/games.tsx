import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Lock, LockOpen, Star, Volume2, VolumeX } from "lucide-react";
import { useApp } from "./app";
import { rng, type Bi, type Lesson } from "./data";
import { engineFor, makeProblem, withOptions } from "./problems";
import { loadMuted, setMuted, sfx } from "./sound";
import { VisualView } from "./visuals";
import { Cards, GameButton, svgHit } from "./game-controls";
import { TopicRound } from "./topic-game";
import { GAME_ROUNDS, advanceGame, type Engine } from "./game-rules";

type R = () => number;
const ri = (r: R, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const ROUNDS = GAME_ROUNDS;
const B = "var(--primary)", A = "var(--amber)", C = "var(--coral)", N = "var(--foreground)";
type RoundProps = { r: R; grade: number; lesson: Lesson; solve: (clean: boolean) => void };

const ENGINE_NAME: Record<Engine, Bi> = {
  count: { ar: "انقر وعُدّ", en: "Tap & Count Pop" },
  addsub: { ar: "الأصابع وخط الأعداد", en: "Hands & Number Line" },
  muldiv: { ar: "نرد حساب والمجموعات المتساوية", en: "HESAB Dice & Equal Groups" },
  shade: { ar: "لوّن الأجزاء وابنِ الشكل", en: "Click-to-Shade Builder" },
  arena: { ar: "ساحة النقر السريع", en: "Quick-Click Arena" },
  balance: { ar: "ميزان الجبر والخزنة", en: "Algebra Balance & Vault" },
};

const Hint = ({ children }: { children: ReactNode }) => <p className="mb-3 text-lg font-bold text-foreground">{children}</p>;
const Eq = ({ children }: { children: ReactNode }) => <p className="mb-3 text-3xl font-black text-foreground" dir="ltr">{children}</p>;

/* Engine A */
function CountRound({ r, lesson, solve }: RoundProps) {
  const { t } = useApp();
  const [n, total] = useMemo(() => { const n = lesson.kind === "zero" ? (r() < 0.4 ? 0 : ri(r, 1, 3)) : ri(r, 1, lesson.p ?? 5); return [n, Math.max(5, n + ri(r, 1, 3))]; }, [r, lesson]);
  const [order, setOrder] = useState<number[]>([]);
  const [miss, setMiss] = useState(false);
  const tap = (i: number) => { sfx.pop(); setOrder((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i])); };
  return (
    <div>
      <Hint>{n === 0 ? t({ ar: "العدد 0 يعني لا شيء! لا تنقر أي بالون ثم اضغط تم", en: "0 means none! Tap no balloons, then press Done" }) : t({ ar: `انقر على ${n} بالونات فقط وعُدّها`, en: `Tap exactly ${n} balloons and count them` })}</Hint>
      <Eq>{n}</Eq>
      <div className="mx-auto mb-4 grid max-w-lg grid-cols-4 gap-3 sm:grid-cols-6">
        {Array.from({ length: total }, (_, i) => {
          const k = order.indexOf(i);
          return (
            <GameButton key={i} aria-label={t({ ar: `بالون ${i + 1}`, en: `Balloon ${i + 1}` })} onClick={() => tap(i)} className={`relative h-24 w-full p-0 transition active:scale-90 ${k >= 0 ? "game-pop" : "float-sym"}`} style={{ animationDelay: `${i * 300}ms` }}>
              <svg viewBox="0 0 40 60" className="mx-auto h-16 w-12"><ellipse cx="20" cy="22" rx="16" ry="20" fill={k >= 0 ? A : [B, C, "var(--game-sky)"][i % 3]} opacity={k >= 0 ? 1 : 0.85} /><path d="M20 42 q-3 8 0 16" stroke={N} fill="none" strokeWidth="1.5" />{k >= 0 && <text x="20" y="28" textAnchor="middle" fontSize="16" fontWeight="900" fill={N}>{k + 1}</text>}</svg>
            </GameButton>
          );
        })}
      </div>
      <p className="mb-3 font-bold text-primary" dir="ltr">{order.length}</p>
      <GameButton onClick={() => (order.length === n ? solve(!miss) : (sfx.wrong(), setMiss(true)))} className="rounded-2xl bg-amber px-8 py-3 text-lg font-black text-amber-foreground shadow-soft active:scale-95">{t({ ar: "تم ✓", en: "Done ✓" })}</GameButton>
      {miss && <p className="mt-3 font-bold text-coral">{t({ ar: "عُدّ مرة أخرى بهدوء", en: "Count again slowly" })}</p>}
    </div>
  );
}

/* Engine B */
function Hand({ up, onTap, color }: { up: number[]; onTap: (i: number) => void; color: string }) {
  const { t } = useApp();
  return (
    <svg viewBox="0 0 120 150" className="h-40 w-32">
      <rect x="20" y="70" width="80" height="70" rx="24" fill="var(--game-skin)" stroke={N} strokeWidth="2" />
      {[0, 1, 2, 3, 4].map((i) => {
        const raised = up.includes(i), x = i === 4 ? 98 : 22 + i * 19, h = raised ? 60 : 18;
        return <rect key={i} {...svgHit(t({ ar: `إصبع ${i + 1}`, en: `Finger ${i + 1}` }), () => onTap(i))} x={x} y={i === 4 ? (raised ? 70 : 100) : 76 - h} width="16" height={i === 4 ? (raised ? 34 : 18) : h + 6} rx="8" fill={raised ? color : "var(--game-skin)"} stroke={N} strokeWidth="2" className="cursor-pointer transition-all" transform={i === 4 ? "rotate(-25 106 100)" : undefined} />;
      })}
      <circle cx="48" cy="100" r="3" fill={N} /><circle cx="72" cy="100" r="3" fill={N} /><path d="M49 112 Q60 123 71 112" stroke={N} strokeWidth="2" fill="none" />
    </svg>
  );
}
function AddSubRound({ r, lesson, solve }: RoundProps) {
  const { t } = useApp();
  const k = lesson.kind;
  const d = useMemo(() => {
    if (k === "add") { const a = ri(r, 1, 5), b = ri(r, 1, 5); return { a, b, ans: a + b, max: 10 }; }
    if (k === "sub") { const a = ri(r, 3, 10), b = ri(r, 1, a - 1); return { a, b, ans: a - b, max: 10 }; }
    if (k === "make10") { const a = ri(r, 6, 9), b = ri(r, 11 - a, 9); return { a, b, ans: a + b, max: 20 }; }
    if (k === "subline") { const a = ri(r, 5, 10), b = ri(r, 1, 4); return { a, b, ans: a - b, max: 10 }; }
    const a = ri(r, 0, 6), b = ri(r, 1, 4); return { a, b, ans: a + b, max: 10 };
  }, [r, k]);
  const [miss, setMiss] = useState(false);
  const wrong = () => { sfx.wrong(); setMiss(true); };
  const right = () => solve(!miss);
  const opts = useMemo(() => [...new Set([d.ans, d.ans + 1, Math.max(0, d.ans - 1), d.ans + 2])].sort(() => r() - 0.5).map(String), [d, r]);
  const [L, setL] = useState<number[]>([]), [Rt, setRt] = useState<number[]>([]), [crossed, setCrossed] = useState<number[]>([]), [frog, setFrog] = useState(d.a);
  if (k === "add") {
    const ready = L.length === d.a && Rt.length === d.b;
    return (
      <div>
        <Hint>{ready ? t({ ar: "رائع! كم إصبعًا مرفوعًا في المجموع؟", en: "Great! How many fingers are up in total?" }) : t({ ar: "انقر على الأصابع للعد: ارفع أصابع كل يد", en: "Click fingers to count: raise the fingers on each hand" })}</Hint>
        <Eq>{d.a} + {d.b} = ?</Eq>
        <div className="mb-4 flex justify-center gap-6" dir="ltr">
          <div><Hand up={L} color={B} onTap={(i) => { sfx.click(); setL((xs) => xs.includes(i) ? xs.filter((x) => x !== i) : [...xs, i]); }} /><p className="font-black text-primary">{L.length} / {d.a}</p></div>
          <div><Hand up={Rt} color={A} onTap={(i) => { sfx.click(); setRt((xs) => xs.includes(i) ? xs.filter((x) => x !== i) : [...xs, i]); }} /><p className="font-black text-amber-foreground">{Rt.length} / {d.b}</p></div>
        </div>
        {ready && <Cards options={opts} answer={`${d.ans}`} onRight={right} onWrong={wrong} />}
      </div>
    );
  }
  if (k === "sub") {
    const ready = crossed.length === d.b;
    return (
      <div>
        <Hint>{ready ? t({ ar: "كم تفاحة بقيت؟", en: "How many apples are left?" }) : t({ ar: `انقر على ${d.b} تفاحات لشطبها`, en: `Click ${d.b} apples to cross them out` })}</Hint>
        <Eq>{d.a} − {d.b} = ?</Eq>
        <div className="mx-auto mb-4 flex max-w-lg flex-wrap justify-center gap-2">
          {Array.from({ length: d.a }, (_, i) => {
            const x = crossed.includes(i);
            return (
              <GameButton key={i} aria-label={t({ ar: `تفاحة ${i + 1}`, en: `Apple ${i + 1}` })} onClick={() => { sfx.pop(); setCrossed((c) => (x ? c.filter((j) => j !== i) : c.length < d.b ? [...c, i] : c)); }} className="transition active:scale-90">
                <svg viewBox="0 0 40 44" className="h-14 w-14"><circle cx="20" cy="26" r="16" fill={x ? "var(--muted)" : C} /><rect x="19" y="4" width="3" height="9" fill={N} /><ellipse cx="27" cy="8" rx="6" ry="3" fill="var(--success)" />{x && <path d="M6 10 L34 40 M34 10 L6 40" stroke={N} strokeWidth="4" strokeLinecap="round" />}</svg>
              </GameButton>
            );
          })}
        </div>
        {ready && <Cards options={opts} answer={`${d.ans}`} onRight={right} onWrong={wrong} />}
      </div>
    );
  }
  const back = k === "subline", W = 600, step = (W - 40) / d.max, X = (n: number) => 20 + n * step;
  return (
    <div>
      <Hint>{t(back ? { ar: `الضفدع عند ${d.a}. انقر على الرقم الذي يصل إليه بعد ${d.b} قفزات للخلف`, en: `The frog is on ${d.a}. Click where it lands after ${d.b} hops back` } : { ar: `الضفدع عند ${d.a}. انقر على الرقم الذي يصل إليه بعد ${d.b} قفزات للأمام`, en: `The frog is on ${d.a}. Click where it lands after ${d.b} hops forward` })}</Hint>
      <Eq>{d.a} {back ? "−" : "+"} {d.b} = ?</Eq>
      <div dir="ltr" className="mx-auto max-w-2xl">
        <svg viewBox={`0 0 ${W} 120`} className="w-full">
          <line x1="10" y1="80" x2={W - 10} y2="80" stroke={N} strokeWidth="3" />
          <g className="game-hop" style={{ transform: `translateX(${X(frog) - 20}px)` }}>
            <ellipse cx="20" cy="56" rx="15" ry="11" fill="var(--success)" /><circle cx="13" cy="46" r="5" fill="var(--card)" /><circle cx="27" cy="46" r="5" fill="var(--card)" /><circle cx="13" cy="46" r="2" fill={N} /><circle cx="27" cy="46" r="2" fill={N} />
          </g>
          {Array.from({ length: d.max + 1 }, (_, n) => (
            <g key={n} role="button" aria-label={`${n}`} className="cursor-pointer" onClick={() => { sfx.click(); setFrog(n); if (n === d.ans) setTimeout(right, 400); else if (n !== d.a) wrong(); }}>
              <rect x={X(n) - step / 2} y="66" width={step} height="54" fill="transparent" />
              <line x1={X(n)} y1="72" x2={X(n)} y2="88" stroke={N} strokeWidth="2" />
              <circle cx={X(n)} cy="104" r="13" fill={n === frog ? A : "var(--card)"} stroke={B} strokeWidth="2" />
              <text x={X(n)} y="109" textAnchor="middle" fontSize="13" fontWeight="800" fill={N}>{n}</text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

/* Engine C */
const PIPS: Record<number, [number, number][]> = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
function Die({ n, color, rolling }: { n: number; color: string; rolling: boolean }) {
  return (
    <svg viewBox="0 0 70 70" className={`h-20 w-20 ${rolling ? "game-roll" : "game-pop"}`}>
      <rect x="6" y="10" width="56" height="56" rx="12" fill="var(--foreground)" opacity=".12" /><rect x="4" y="4" width="56" height="56" rx="12" fill={color} />
      {(PIPS[n] ?? []).map(([x, y], i) => <circle key={i} cx={16 + x * 16} cy={16 + y * 16} r="5" fill="var(--card)" />)}
    </svg>
  );
}
function MulDivRound({ r, grade, lesson, solve }: RoundProps) {
  const { t } = useApp();
  const div = lesson.kind === "div";
  const d = useMemo(() => { const g = ri(r, 2, grade >= 4 ? 6 : 5), e = ri(r, 2, grade >= 4 ? 6 : 5); return { g, e, rem: div && lesson.p === 1 ? ri(r, 1, g - 1) : 0 }; }, [r, grade, lesson.p, div]);
  const [rolled, setRolled] = useState(false), [rolling, setRolling] = useState(false);
  const [bk, setBk] = useState<number[]>(() => Array(d.g).fill(0));
  const [miss, setMiss] = useState(false);
  const total = d.g * d.e + d.rem, placed = bk.reduce((a, b) => a + b, 0);
  const ready = div ? placed === total - d.rem && bk.every((x) => x === d.e) : bk.every((x) => x === d.e);
  const ans = div ? d.e : total;
  const opts = useMemo(() => [...new Set([ans, ans + 1, ans + (div ? 2 : d.g), Math.max(1, ans - (div ? 1 : d.e))])].sort(() => r() - 0.5).map(String), [ans, div, d, r]);
  const roll = () => { sfx.click(); setRolling(true); setTimeout(() => { setRolling(false); setRolled(true); sfx.pop(); }, 700); };
  const drop = (i: number) => {
    if (div ? placed >= total - d.rem : (bk[i] ?? 0) >= d.e) { sfx.wrong(); setMiss(true); return; }
    sfx.pop(); setBk((b) => b.map((x, j) => (j === i ? x + 1 : x)));
  };
  return (
    <div>
      <Hint>{!rolled ? t({ ar: "ارمِ نرد حساب لتبدأ!", en: "Roll the HESAB dice to start!" }) : div ? t({ ar: `انقر على السلال لتوزيع ${total} نجمة على ${d.g} سلال${d.rem ? `، مع ترك ${d.rem} نجوم كباقٍ` : ""}`, en: `Click baskets to share ${total} stars into ${d.g} baskets${d.rem ? `, leaving ${d.rem} as the remainder` : ""}` }) : t({ ar: `انقر على كل سلة لتضع فيها ${d.e} نجوم`, en: `Click each basket to drop ${d.e} stars in it` })}</Hint>
      <div className="mb-3 flex items-center justify-center gap-4" dir="ltr">
        <Die n={rolled || rolling ? (rolling ? ((Date.now() / 100) % 6 | 0) + 1 : d.g) : 1} color={B} rolling={rolling} />
        <span className="text-3xl font-black text-foreground">{"×"}</span>
        <Die n={rolled || rolling ? (rolling ? 3 : d.e) : 1} color={A} rolling={rolling} />
      </div>
      {!rolled ? <GameButton onClick={roll} disabled={rolling} className="rounded-2xl bg-primary px-8 py-3 text-lg font-black text-primary-foreground shadow-brand active:scale-95">🎲 {t({ ar: "ارمِ النرد", en: "Roll Dice" })}</GameButton> : (
        <>
          <Eq>{div ? `${total} ÷ ${d.g} = ?${d.rem ? `  R ${d.rem}` : ""}` : `${d.g} × ${d.e} = ?`}</Eq>
          {div && <p className="mb-2 font-bold text-amber-foreground" dir="ltr">⭐ × {total - placed}</p>}
          <div className="mx-auto mb-4 flex max-w-2xl flex-wrap justify-center gap-3" dir="ltr">
            {bk.map((x, i) => (
              <GameButton key={i} aria-label={t({ ar: `سلة ${i + 1}`, en: `Basket ${i + 1}` })} onClick={() => drop(i)} className="w-24 rounded-2xl border-2 border-amber/60 bg-amber/10 p-2 transition active:scale-95 hover:border-primary">
                <div className="flex min-h-12 flex-wrap justify-center gap-0.5">{Array.from({ length: x }, (_, j) => <Star key={j} className="h-4 w-4 animate-in zoom-in fill-amber text-amber" />)}</div>
                <svg viewBox="0 0 80 30" className="w-full"><path d="M4 4 H76 L66 28 H14 Z" fill="var(--game-basket)" /><path d="M10 12 H70 M14 20 H66" stroke="var(--amber)" strokeWidth="2" /></svg>
                <p className="text-sm font-black text-foreground">{x}</p>
              </GameButton>
            ))}
          </div>
          {div && placed === total - d.rem && !ready && <GameButton onClick={() => { setBk(Array(d.g).fill(0)); setMiss(true); }} className="mb-3 rounded-xl bg-muted px-4 py-2 font-bold">{t({ ar: "غير متساوٍ — أعد التوزيع", en: "Not equal — share again" })}</GameButton>}
          {ready && <><Hint>{t(div ? { ar: "كم نجمة في كل سلة؟", en: "How many stars in each basket?" } : { ar: "كم نجمة في المجموع؟", en: "How many stars in total?" })}</Hint><Cards options={opts} answer={`${ans}`} onRight={() => solve(!miss)} onWrong={() => { sfx.wrong(); setMiss(true); }} /></>}
        </>
      )}
    </div>
  );
}

/* Engine D */
function ShadeRound({ r, grade, lesson, solve }: RoundProps) {
  const { t } = useApp();
  const k = lesson.kind;
  const d = useMemo(() => {
    if (k === "frac") { const den = ri(r, 2, 8); return { den, num: ri(r, 1, den - 1), pizza: grade < 4 || r() < 0.5, w: 0, h: 0 }; }
    if (k === "decimal" || k === "percent") return { den: 10, num: ri(r, 1, 9), pizza: false, w: 0, h: 0 };
    return { den: 0, num: 0, pizza: false, w: ri(r, 2, 7), h: ri(r, 2, 5) };
  }, [r, k, grade]);
  const [on, setOn] = useState<number[]>([]);
  const [miss, setMiss] = useState(false);
  const toggle = (i: number) => { sfx.pop(); setOn((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i])); };
  const wrong = () => { sfx.wrong(); setMiss(true); };
  const cardOpts = (ans: number) => [...new Set([ans, ans + 2, Math.max(1, ans - 1), ans + d.w])].sort(() => r() - 0.5).map(String);
  if (k === "area" || k === "perim") {
    const area = k === "area", ans = area ? d.w * d.h : 2 * (d.w + d.h), S = 40;
    const ready = area ? on.length === d.w * d.h : on.length === 4;
    const sides: [number, number, number, number, number][] = [[0, 0, d.w, 0, d.w], [d.w, 0, d.w, d.h, d.h], [d.w, d.h, 0, d.h, d.w], [0, d.h, 0, 0, d.h]];
    return (
      <div>
        <Hint>{ready ? t(area ? { ar: "كم مربعًا لوّنت؟ هذه هي المساحة", en: "How many squares did you shade? That's the area" } : { ar: "اجمع الأضلاع: ما المحيط؟", en: "Add the sides: what is the perimeter?" }) : t(area ? { ar: "انقر على كل مربع لتلوينه", en: "Click every square to shade it" } : { ar: "انقر على كل ضلع لتكشف طوله", en: "Click each side to reveal its length" })}</Hint>
        <div dir="ltr" className="mb-3">
          <svg viewBox={`-30 -30 ${d.w * S + 60} ${d.h * S + 60}`} className="mx-auto max-h-64 w-full max-w-md">
            {Array.from({ length: d.w * d.h }, (_, i) => <rect key={i} x={(i % d.w) * S} y={Math.floor(i / d.w) * S} width={S} height={S} fill={on.includes(i) && area ? (i % 2 ? A : B) : "var(--secondary)"} stroke="var(--game-sky)" onClick={area ? () => toggle(i) : undefined} className={area ? "cursor-pointer" : ""} role={area ? "button" : undefined} aria-label={area ? `square ${i + 1}` : undefined} />)}
            {!area && sides.map(([x1, y1, x2, y2, len], i) => (
              <g key={i} {...svgHit(t({ ar: `الضلع ${i + 1}`, en: `Side ${i + 1}` }), () => { if (!on.includes(i)) toggle(i); })} className="cursor-pointer">
                <line x1={x1 * S} y1={y1 * S} x2={x2 * S} y2={y2 * S} stroke={on.includes(i) ? A : N} strokeWidth="10" strokeLinecap="round" />
                {on.includes(i) && <text x={((x1 + x2) / 2) * S + (i === 1 ? 18 : i === 3 ? -18 : 0)} y={((y1 + y2) / 2) * S + (i === 0 ? -12 : i === 2 ? 24 : 5)} textAnchor="middle" fontSize="18" fontWeight="900" fill={B}>{len}</text>}
              </g>
            ))}
          </svg>
        </div>
        <p className="mb-3 font-bold text-primary" dir="ltr">{area ? `${on.length} / ${d.w * d.h}` : on.length === 4 ? `${d.w} + ${d.h} + ${d.w} + ${d.h} = ?` : ""}</p>
        {ready && <Cards options={cardOpts(ans)} answer={`${ans}`} onRight={() => solve(!miss)} onWrong={wrong} />}
      </div>
    );
  }
  const label = k === "decimal" ? `0.${d.num}` : k === "percent" ? `${d.num * 10}%` : `${d.num}/${d.den}`;
  const cx = 100, R0 = 90;
  const slice = (i: number) => { const a0 = (i / d.den) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / d.den) * 2 * Math.PI - Math.PI / 2; return `M${cx} ${cx} L${cx + R0 * Math.cos(a0)} ${cx + R0 * Math.sin(a0)} A${R0} ${R0} 0 0 1 ${cx + R0 * Math.cos(a1)} ${cx + R0 * Math.sin(a1)} Z`; };
  return (
    <div>
      <Hint>{t({ ar: `انقر على الأجزاء لتلوّن ${label}`, en: `Click the parts to shade ${label}` })}</Hint>
      <Eq>{label}</Eq>
      <div dir="ltr" className="mb-3">
        {d.pizza ? (
          <svg viewBox="0 0 200 200" className="mx-auto h-56 w-56">
            <circle cx={cx} cy={cx} r={R0 + 6} fill="var(--game-basket)" />
            {Array.from({ length: d.den }, (_, i) => <path key={i} d={slice(i)} {...svgHit(t({ ar: `شريحة ${i + 1}`, en: `Slice ${i + 1}` }), () => toggle(i))} fill={on.includes(i) ? (i % 2 ? A : B) : "var(--game-pizza)"} stroke="var(--card)" strokeWidth="3" className="cursor-pointer transition" />)}
          </svg>
        ) : (
          <svg viewBox={`0 0 ${d.den * 50} 70`} className="mx-auto w-full max-w-xl">
            {Array.from({ length: d.den }, (_, i) => <g key={i} {...svgHit(t({ ar: `جزء ${i + 1}`, en: `Part ${i + 1}` }), () => toggle(i))} className="cursor-pointer"><rect x={i * 50 + 2} y="4" width="46" height="62" rx="8" fill={on.includes(i) ? (i % 2 ? A : B) : "var(--secondary)"} stroke="var(--game-sky)" strokeWidth="2" />{k !== "frac" && <text x={i * 50 + 25} y="40" textAnchor="middle" fontSize="11" fontWeight="700" fill={on.includes(i) ? "var(--card)" : "var(--muted-foreground)"}>{k === "percent" ? "10%" : "0.1"}</text>}</g>)}
          </svg>
        )}
      </div>
      <p className="mb-3 font-bold text-primary" dir="ltr">{on.length} / {d.den}</p>
      <GameButton onClick={() => (on.length === d.num ? solve(!miss) : wrong())} className="rounded-2xl bg-amber px-8 py-3 text-lg font-black text-amber-foreground shadow-soft active:scale-95">{t({ ar: "تحقق ✓", en: "Check ✓" })}</GameButton>
      {miss && <p className="mt-3 font-bold text-coral">{t({ ar: `لوّن ${d.num} من ${d.den} أجزاء`, en: `Shade ${d.num} of ${d.den} parts` })}</p>}
    </div>
  );
}

/* Engine E */
function ArenaRound({ r, grade, lesson, solve }: RoundProps) {
  const { t } = useApp();
  const p = useMemo(() => withOptions(makeProblem(lesson.kind, lesson.p, grade, r), r), [r, grade, lesson]);
  const [miss, setMiss] = useState(false);
  return (
    <div>
      <Hint>{t(p.q)}</Hint>
      {p.v && <div className="mx-auto mb-3 max-w-md rounded-2xl bg-card p-3 shadow-soft"><VisualView v={p.v} /></div>}
      <Eq>{p.text}</Eq>
      <Cards options={p.options} answer={p.answer} onRight={() => solve(!miss)} onWrong={() => { sfx.wrong(); setMiss(true); }} />
    </div>
  );
}

/* Engine F */
function BalanceRound({ r, grade, solve }: RoundProps) {
  const { t } = useApp();
  const d = useMemo(() => { const a = ri(r, 1, grade >= 8 ? 4 : 3), x = ri(r, 1, 9), b = ri(r, 1, 9); return { a, x, b, c: a * x + b }; }, [r, grade]);
  const [coef, setCoef] = useState(d.a), [k, setK] = useState(d.b), [rt, setRt] = useState(d.c);
  const [miss, setMiss] = useState(false), [open, setOpen] = useState(false);
  const lhs = coef * d.x + k, tilt = Math.max(-14, Math.min(14, (rt - lhs) * 4));
  const balanced = lhs === rt;
  useEffect(() => { if (balanced && coef === 1 && k === 0 && !open) { setOpen(true); sfx.win(); setTimeout(() => solve(!miss), 900); } }, [balanced, coef, k, open, miss, solve]);
  const op = (f: () => void) => { sfx.click(); f(); };
  const canDiv = coef > 1 && k === 0 && balanced;
  const side = (txt: string, x: number) => <g><rect x={x - 46} y="-34" width="92" height="30" rx="8" fill="var(--card)" stroke={B} strokeWidth="2" /><text x={x} y="-13" textAnchor="middle" fontSize="16" fontWeight="900" fill={N}>{txt}</text></g>;
  const left = `${coef === 1 ? "" : coef}x${k ? (k > 0 ? ` + ${k}` : ` − ${-k}`) : ""}`;
  return (
    <div>
      <Hint>{t({ ar: "اجعل x وحدها في الكفة مع بقاء الميزان متوازنًا لتفتح الخزنة. افعل الشيء نفسه للكفتين!", en: "Get x alone while keeping the scale level to unlock the vault. Do the same to both sides!" })}</Hint>
      <Eq>{left} = {rt}</Eq>
      <div dir="ltr" className="mx-auto max-w-lg">
        <svg viewBox="0 0 400 200" className="w-full">
          <polygon points="200,90 180,190 220,190" fill={N} />
          <g className="game-balance-beam" style={{ transform: `rotate(${tilt}deg)` }}>
            <rect x="40" y="84" width="320" height="10" rx="5" fill={B} />
            <g transform="translate(0,120)">{side(left, 90)}{side(`${rt}`, 310)}</g>
            <path d="M50 94 L90 108 L130 94" fill="none" stroke={A} strokeWidth="5" /><path d="M270 94 L310 108 L350 94" fill="none" stroke={A} strokeWidth="5" />
          </g>
        </svg>
        <p className={`mb-2 font-bold ${balanced ? "text-success" : "text-coral"}`}>{balanced ? t({ ar: "⚖️ متوازن", en: "⚖️ Balanced" }) : t({ ar: "مائل! عدّل الكفة الأخرى أيضًا", en: "Tilted! Change the other side too" })}</p>
        <div className="mb-3 grid grid-cols-2 gap-3">
          {[{ lab: t({ ar: "الكفة اليسرى", en: "Left side" }), set: setK }, { lab: t({ ar: "الكفة اليمنى", en: "Right side" }), set: setRt }].map((s, i) => (
            <div key={i} className="rounded-2xl bg-card p-2 shadow-soft"><p className="mb-1 text-sm font-bold text-muted-foreground">{s.lab}</p>
              <div className="flex justify-center gap-2">
                <GameButton aria-label={`${s.lab} −1`} disabled={open} onClick={() => op(() => s.set((v) => v - 1))} className="rounded-xl bg-coral px-4 py-2 text-xl font-black text-coral-foreground active:scale-90">−1</GameButton>
                <GameButton aria-label={`${s.lab} +1`} disabled={open} onClick={() => op(() => s.set((v) => v + 1))} className="rounded-xl bg-primary px-4 py-2 text-xl font-black text-primary-foreground active:scale-90">+1</GameButton>
              </div>
            </div>
          ))}
        </div>
        {coef > 1 && <GameButton disabled={open} onClick={() => (canDiv ? op(() => { setRt((v) => v / coef); setCoef(1); }) : (sfx.wrong(), setMiss(true)))} className="mb-3 rounded-xl bg-amber px-5 py-2 text-lg font-black text-amber-foreground active:scale-95">÷ {coef} {t({ ar: "للكفتين", en: "both sides" })}</GameButton>}
        {miss && coef > 1 && !canDiv && <p className="mb-2 text-sm font-bold text-coral">{t({ ar: "أزل الأعداد أولًا ثم اقسم", en: "Remove the numbers first, then divide" })}</p>}
        <div className={`mx-auto flex w-48 items-center justify-center gap-2 rounded-2xl border-4 p-3 font-black transition ${open ? "border-success bg-success/15 text-success" : "border-foreground/30 bg-muted text-muted-foreground"}`}>
          {open ? <LockOpen className="h-6 w-6" /> : <Lock className="h-6 w-6" />}<span dir="ltr">{open ? `x = ${d.x}` : "x = ?"}</span>
        </div>
      </div>
    </div>
  );
}

const ROUND = { count: CountRound, addsub: AddSubRound, muldiv: MulDivRound, shade: ShadeRound, arena: ArenaRound, balance: BalanceRound };

export function ClickGame({ grade, lesson }: { grade: number; lesson: Lesson }) {
  const { t } = useApp();
  const engine = engineFor(lesson.kind);
  const basic = ["count", "zero", "add", "addline", "make10", "sub", "subline", "mul", "div", "frac", "perim", "area", "alg"].includes(lesson.kind);
  const Round = basic || engine === "arena" ? ROUND[engine] : TopicRound;
  const seed = useRef(grade * 101 + [...lesson.en].reduce((sum, c) => sum * 31 + c.charCodeAt(0), 1) % 100000);
  const [game, setGame] = useState(0), [round, setRound] = useState(0), [stars, setStars] = useState<boolean[]>([]), [solved, setSolved] = useState(false);
  const [mute, setMute] = useState(false), [streak, setStreak] = useState(0);
  useEffect(() => setMute(loadMuted()), []);
  const r = useMemo(() => rng(seed.current + game * 997 + round * 31), [game, round]);
  const completedRef = useRef(false);
  const solve = useMemo(() => (_clean: boolean) => { if (completedRef.current) return; completedRef.current = true; sfx.win(); setSolved(true); setStars((s) => [...s, true]); setStreak((x) => x + 1); }, []);
  const finished = stars.length >= ROUNDS && solved && round === ROUNDS - 1;
  const earned = stars.filter(Boolean).length;
  const next = () => { sfx.click(); completedRef.current = false; if (finished) { setGame((g) => g + 1); setRound(0); setStars([]); setStreak(0); } else setRound((x) => Math.min(ROUNDS - 1, advanceGame(x).completed)); setSolved(false); };
  return (
    <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary/10 via-card to-amber/15 p-5 text-center sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full bg-card px-3 py-1 text-sm font-black text-primary shadow-sm">🎮 {t(ENGINE_NAME[engine])}</span>
        <div className="flex items-center gap-2">
          {engine === "arena" && <span className="rounded-full bg-card px-3 py-1 text-sm font-bold text-coral shadow-sm">🔥 {streak}</span>}
          <GameButton aria-label={mute ? t({ ar: "تشغيل الصوت", en: "Unmute" }) : t({ ar: "كتم الصوت", en: "Mute" })} onClick={() => { setMuted(!mute); setMute(!mute); }} className="rounded-full bg-card p-2 text-foreground shadow-sm">{mute ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}</GameButton>
        </div>
      </div>
      <div className="mb-5 flex items-center gap-3" dir="ltr">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-card shadow-inner" role="progressbar" aria-valuemin={0} aria-valuemax={ROUNDS} aria-valuenow={stars.length}><div className="h-full rounded-full bg-linear-to-r from-primary to-amber transition-all" style={{ width: `${(stars.length / ROUNDS) * 100}%` }} /></div>
        <div className="flex gap-0.5">{Array.from({ length: ROUNDS }, (_, i) => <Star key={i} className={`h-5 w-5 ${stars[i] ? "fill-amber text-amber" : stars[i] === false ? "fill-amber/30 text-amber/50" : "text-muted-foreground/40"}`} />)}</div>
      </div>
      <p className="mb-2 text-sm font-bold text-muted-foreground">{t({ ar: "الجولة", en: "Round" })} <span dir="ltr">{round + 1} / {ROUNDS}</span></p>
      {finished ? (
        <div className="animate-in zoom-in-95 py-6">
          <p className="text-6xl">{earned === ROUNDS ? "🏆" : earned >= 3 ? "🌟" : "💪"}</p>
          <p className="mt-2 text-3xl font-black text-foreground" dir="ltr">⭐ {earned} / {ROUNDS}</p>
          <p className="mt-1 font-bold text-muted-foreground">{t(earned === ROUNDS ? { ar: "كل النجوم! أنت بطل حساب!", en: "All the stars! You're a HESAB hero!" } : { ar: "أحسنت! العب مرة أخرى لتجمع كل النجوم", en: "Well done! Play again to collect every star" })}</p>
          <GameButton onClick={next} className="mt-5 rounded-2xl bg-primary px-8 py-3 text-lg font-black text-primary-foreground shadow-brand">🔁 {t({ ar: "العب مرة أخرى", en: "Play Again" })}</GameButton>
        </div>
      ) : (
        <>
          <div inert={solved} className={solved ? "pointer-events-none opacity-80" : ""}><Round key={`${game}-${round}`} r={r} grade={grade} lesson={lesson} solve={solve} /></div>
          {solved && (
            <div className="mt-5 animate-in zoom-in">
              <p className="text-xl font-black text-success">🎉 {t({ ar: "رائع! ربحت نجمة", en: "Awesome! You earned a star" })}</p>
              <GameButton onClick={next} className="mt-3 rounded-2xl bg-primary px-8 py-3 text-lg font-black text-primary-foreground shadow-brand">{t(round === ROUNDS - 1 ? { ar: "النتيجة ←", en: "See result →" } : { ar: "الجولة التالية ←", en: "Next round →" })}</GameButton>
            </div>
          )}
        </>
      )}
      {solved && <div aria-hidden className="pointer-events-none absolute inset-0">{Array.from({ length: 14 }, (_, i) => <Star key={i} className="confetti absolute h-5 w-5 fill-amber text-amber" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 5) * 80}ms` }} />)}</div>}
    </div>
  );
}
