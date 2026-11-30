import { rng, type Bi, type Kind, type Lesson } from "./data";

export type Visual =
  | { t: "objects"; n: number; cross?: number }
  | { t: "hands"; a: number; b: number }
  | { t: "line"; start: number; jump: number; max: number }
  | { t: "tenframe"; a: number; b: number }
  | { t: "fact"; a: number; b: number; c: number; hide: number }
  | { t: "picto"; rows: number[]; ask: number }
  | { t: "groups"; g: number; each: number }
  | { t: "share"; total: number; g: number }
  | { t: "frac"; num: number; den: number; bar: boolean }
  | { t: "shape"; sides: number }
  | { t: "balance"; a: number; b: number; c: number }
  | { t: "place"; digits: string; idx: number }
  | { t: "clock"; h: number; m: number }
  | { t: "ruler"; len: number }
  | { t: "grid"; w: number; h: number; perim?: boolean }
  | { t: "angle"; deg: number }
  | { t: "tri"; a: number; b: number }
  | { t: "right"; a: number; b: number }
  | { t: "coord"; x: number; y: number }
  | { t: "bag"; counts: number[]; ask: number }
  | { t: "circle"; r: number }
  | { t: "box"; l: number; w: number; h: number };

export type Problem = { q: Bi; text: string; answer: string; choices?: string[] | undefined; v?: Visual | undefined };

type R = () => number;
const ri = (r: R, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const pick = <T,>(r: R, xs: T[]) => xs[Math.floor(r() * xs.length)]!;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const fr = (n: number, d: number) => { const g = gcd(n, d) || 1; const [a, b] = [n / g, d / g]; return b === 1 ? `${a}` : `${a}/${b}`; };
const neg = (n: number) => (n < 0 ? `(${n})` : `${n}`);
const shuffle = <T,>(r: R, xs: T[]) => xs.map((x) => [r(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const opts = (r: R, ans: string, make: () => string) => {
  const s = new Set([ans]);
  for (let i = 0; s.size < 4 && i < 50; i++) s.add(make());
  return shuffle(r, [...s]);
};
const YESNO = ["✓", "✗"];
const SUP: Record<string, string> = { "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶" };
const COLORS: Bi[] = [{ ar: "الأزرق", en: "blue" }, { ar: "البرتقالي", en: "orange" }, { ar: "الوردي", en: "pink" }];

const Q = (ar: string, en: string): Bi => ({ ar, en });
const SOLVE = Q("احسب الناتج", "Find the answer");

export function makeProblem(kind: Kind, p: number | undefined, grade: number, r: R): Problem {
  switch (kind) {
    case "count": { const n = ri(r, 1, p ?? 5); return { q: Q("كم تفاحة ترى؟ عُدّها", "How many apples? Count them"), text: "= ?", answer: `${n}`, v: { t: "objects", n } }; }
    case "zero": { const n = r() < 0.5 ? 0 : ri(r, 1, 3); return { q: Q("كم تفاحة في الطبق؟", "How many apples are on the plate?"), text: "= ?", answer: `${n}`, v: { t: "objects", n } }; }
    case "add": { const a = ri(r, 1, 5), b = ri(r, 1, 5); return { q: Q("عُدّ الأصابع المرفوعة في اليدين", "Count the raised fingers on both hands"), text: `${a} + ${b} = ?`, answer: `${a + b}`, v: { t: "hands", a, b } }; }
    case "addline": { const a = ri(r, 0, 6), b = ri(r, 1, 4); return { q: Q("ابدأ من العدد الأول واقفز إلى الأمام", "Start at the first number and jump forward"), text: `${a} + ${b} = ?`, answer: `${a + b}`, v: { t: "line", start: a, jump: b, max: 10 } }; }
    case "make10": { const a = ri(r, 6, 9), b = ri(r, 11 - a, 9); return { q: Q("أكمل الإطار إلى 10 ثم أضف الباقي", "Fill the frame to 10, then add the rest"), text: `${a} + ${b} = ?`, answer: `${a + b}`, v: { t: "tenframe", a, b } }; }
    case "sub": { const a = ri(r, 3, 10), b = ri(r, 1, a - 1); return { q: Q("عُدّ التفاحات التي لم تُشطب", "Count the apples that are not crossed out"), text: `${a} − ${b} = ?`, answer: `${a - b}`, v: { t: "objects", n: a, cross: b } }; }
    case "subline": { const a = ri(r, 5, 10), b = ri(r, 1, 4); return { q: Q("ابدأ من العدد الأول واقفز إلى الخلف", "Start at the first number and jump back"), text: `${a} − ${b} = ?`, answer: `${a - b}`, v: { t: "line", start: a, jump: -b, max: 10 } }; }
    case "fact": {
      const a = ri(r, 1, 6), b = ri(r, 1, 6), c = a + b, hide = ri(r, 0, 2);
      const text = hide === 0 ? `? + ${b} = ${c}` : hide === 1 ? `${c} − ${a} = ?` : `${a} + ${b} = ?`;
      return { q: Q("أكمل عائلة الحقائق", "Complete the fact family"), text, answer: `${[a, b, c][hide]}`, v: { t: "fact", a, b, c, hide } };
    }
    case "picto": { const rows = [ri(r, 1, 6), ri(r, 1, 6), ri(r, 1, 6)], ask = ri(r, 0, 2); return { q: Q("كم صورة في الصف المظلّل؟", "How many pictures are in the highlighted row?"), text: "= ?", answer: `${rows[ask]}`, v: { t: "picto", rows, ask } }; }
    case "compare": {
      const max = grade <= 1 ? 10 : grade <= 3 ? 1000 : 999999;
      const a = ri(r, 0, max), b = r() < 0.2 ? a : ri(r, 0, max);
      return { q: Q("اختر الرمز الصحيح", "Choose the correct sign"), text: `${a}  ?  ${b}`, answer: a < b ? "<" : a > b ? ">" : "=", choices: ["<", "=", ">"] };
    }
    case "place": {
      const len = p ?? 3; let d = `${ri(r, 1, 9)}`; for (let i = 1; i < len; i++) d += ri(r, 0, 9);
      const idx = ri(r, 0, len - 1); const val = Number(d[idx]) * 10 ** (len - 1 - idx);
      return { q: Q("ما قيمة الرقم المظلّل؟", "What is the value of the highlighted digit?"), text: "= ?", answer: `${val}`, v: { t: "place", digits: d, idx } };
    }
    case "round": {
      const to = grade <= 3 ? pick(r, [10, 100]) : pick(r, [10, 100, 1000]); const n = ri(r, to + 1, to * 99);
      return { q: Q(`قرّب إلى أقرب ${to}`, `Round to the nearest ${to}`), text: `${n} ≈ ?`, answer: `${Math.round(n / to) * to}` };
    }
    case "multi": {
      const [lo, hi] = grade <= 2 ? [10, 99] : grade <= 3 ? [100, 9999] : [1000, 99999];
      let a = ri(r, lo, hi), b = ri(r, lo, hi); const op = p ?? (r() < 0.5 ? 1 : 2);
      if (op === 2 && b > a) [a, b] = [b, a];
      return { q: SOLVE, text: `${a} ${op === 1 ? "+" : "−"} ${b} = ?`, answer: `${op === 1 ? a + b : a - b}` };
    }
    case "mul": { const a = ri(r, 2, 6), b = ri(r, 2, 6); return { q: Q(`${a} سلال، في كل سلة ${b}. كم المجموع؟`, `${a} baskets with ${b} in each. How many in total?`), text: `${a} × ${b} = ?`, answer: `${a * b}`, v: { t: "groups", g: a, each: b } }; }
    case "mul10": { const a = ri(r, 2, 12), m = pick(r, [10, 100, 1000]); return { q: SOLVE, text: `${a} × ${m} = ?`, answer: `${a * m}` }; }
    case "mul1d": { const a = p === 2 ? ri(r, 11, 49) : ri(r, 12, 999), b = p === 2 ? ri(r, 11, 29) : ri(r, 2, 9); return { q: SOLVE, text: `${a} × ${b} = ?`, answer: `${a * b}` }; }
    case "div": {
      const big = grade >= 4; const g = ri(r, 2, big ? 9 : 5), q = ri(r, 2, big ? 12 : 6), rem = p === 1 ? ri(r, 0, g - 1) : 0, total = g * q + rem;
      return { q: rem ? Q(`وزّع بالتساوي على ${g} سلال. كم في كل سلة؟ (والباقي ${rem})`, `Share equally into ${g} baskets. How many in each? (remainder ${rem})`) : Q(`وزّع بالتساوي على ${g} سلال. كم في كل سلة؟`, `Share equally into ${g} baskets. How many in each?`), text: `${total} ÷ ${g} = ?${rem ? `  R ${rem}` : ""}`, answer: `${q}`, v: total <= 30 ? { t: "share", total, g } : undefined };
    }
    case "divis": { const d = pick(r, [2, 3, 5, 10]), n = r() < 0.5 ? d * ri(r, 3, 60) : ri(r, 10, 300); return { q: Q(`هل يقبل العدد القسمة على ${d} بدون باقٍ؟`, `Is it divisible by ${d} with no remainder?`), text: `${n} ÷ ${d}`, answer: n % d === 0 ? "✓" : "✗", choices: YESNO }; }
    case "prime": { const n = ri(r, 2, 50); const pr = n > 1 && [...Array(n).keys()].slice(2).every((k) => n % k); return { q: Q("هل العدد أولي؟", "Is this a prime number?"), text: `${n}`, answer: pr ? "✓" : "✗", choices: YESNO }; }
    case "frac": {
      const den = ri(r, 2, 8), num = ri(r, 1, den - 1), ans = `${num}/${den}`;
      return { q: Q("ما الكسر الذي يمثّل الجزء المظلّل؟", "Which fraction is shaded?"), text: "= ?", answer: ans, choices: opts(r, ans, () => { const d = ri(r, 2, 8); return `${ri(r, 1, d - 1)}/${d}`; }), v: { t: "frac", num, den, bar: r() < 0.5 } };
    }
    case "fracop": {
      const op = p ?? (r() < 0.5 ? 1 : 2); const d = ri(r, 3, 9); let a = ri(r, 1, d - 1), b = ri(r, 1, d - 1), c = ri(r, 2, 6);
      if (op === 2 && b > a) [a, b] = [b, a];
      const [text, ans] = op === 1 ? [`${a}/${d} + ${b}/${d}`, fr(a + b, d)] : op === 2 ? [`${a}/${d} − ${b}/${d}`, fr(a - b, d)] : op === 3 ? [`${a}/${d} × ${b}/${c}`, fr(a * b, d * c)] : [`${a}/${d} ÷ ${b}/${c}`, fr(a * c, d * b)];
      return { q: SOLVE, text: `${text} = ?`, answer: ans, choices: opts(r, ans, () => fr(ri(r, 1, 12), ri(r, 2, 12))) };
    }
    case "decimal": { let a = ri(r, 1, 99), b = ri(r, 1, 99); const add = r() < 0.5; if (!add && b > a) [a, b] = [b, a]; return { q: SOLVE, text: `${a / 10} ${add ? "+" : "−"} ${b / 10} = ?`, answer: `${(add ? a + b : a - b) / 10}` }; }
    case "percent": { const pc = pick(r, [10, 20, 25, 50, 75]), n = ri(r, 1, 10) * 20; return { q: SOLVE, text: `${pc}% × ${n} = ?`, answer: `${(pc * n) / 100}` }; }
    case "geo": { const sides = ri(r, 3, 8); return { q: Q("كم ضلعًا لهذا الشكل؟", "How many sides does this shape have?"), text: "= ?", answer: `${sides}`, v: { t: "shape", sides } }; }
    case "angle": { const deg = ri(r, 2, 16) * 10; const ans = `${deg}°`; return { q: Q("كم قياس هذه الزاوية تقريبًا؟", "About how big is this angle?"), text: "= ?", answer: ans, choices: opts(r, ans, () => `${ri(r, 2, 16) * 10}°`), v: { t: "angle", deg } }; }
    case "perim": { const w = ri(r, 2, 9), h = ri(r, 2, 6); return { q: Q("احسب محيط المستطيل", "Find the perimeter of the rectangle"), text: `${w} + ${h} + ${w} + ${h} = ?`, answer: `${2 * (w + h)}`, v: { t: "grid", w, h, perim: true } }; }
    case "area": { const w = ri(r, 2, 8), h = ri(r, 2, 6); return { q: Q("كم مربعًا يغطي الشكل؟ (المساحة)", "How many squares cover the shape? (area)"), text: `${w} × ${h} = ?`, answer: `${w * h}`, v: { t: "grid", w, h } }; }
    case "volume": { const l = ri(r, 2, 5), w = ri(r, 2, 4), h = ri(r, 2, 4); return { q: Q("احسب حجم الصندوق بالمكعبات", "Find the volume of the box in cubes"), text: `${l} × ${w} × ${h} = ?`, answer: `${l * w * h}`, v: { t: "box", l, w, h } }; }
    case "measure": { const len = ri(r, 2, 12); return { q: Q("كم طول القلم بالسنتيمتر؟", "How long is the pencil in centimetres?"), text: "= ? cm", answer: `${len}`, v: { t: "ruler", len } }; }
    case "clock": {
      const ms = grade <= 1 ? [0] : grade <= 2 ? [0, 30] : [0, 15, 30, 45]; const h = ri(r, 1, 12), m = pick(r, ms);
      const f = (hh: number, mm: number) => `${hh}:${String(mm).padStart(2, "0")}`; const ans = f(h, m);
      return { q: Q("كم الساعة؟", "What time is it?"), text: "= ?", answer: ans, choices: opts(r, ans, () => f(ri(r, 1, 12), pick(r, ms))), v: { t: "clock", h, m } };
    }
    case "pattern": { const a = ri(r, 1, 20), d = ri(r, 2, grade <= 2 ? 5 : 10); return { q: Q("ما العدد التالي في النمط؟", "What comes next in the pattern?"), text: `${[0, 1, 2, 3].map((i) => a + i * d).join(", ")}, ?`, answer: `${a + 4 * d}` }; }
    case "coord": {
      const x = ri(r, 0, 6), y = ri(r, 0, 6), f = (a: number, b: number) => `(${a}, ${b})`; const ans = f(x, y);
      return { q: Q("ما إحداثيات النقطة؟", "What are the point's coordinates?"), text: "= ?", answer: ans, choices: opts(r, ans, () => (r() < 0.4 ? f(y, x) : f(ri(r, 0, 6), ri(r, 0, 6)))), v: { t: "coord", x, y } };
    }
    case "mean": { const m = ri(r, 3, 20), k = ri(r, 1, Math.min(3, m)), j = ri(r, 0, m - 1); const xs = shuffle(r, [m - k, m + k, m, m - j, m + j]); return { q: Q("احسب المتوسط الحسابي", "Find the mean"), text: `(${xs.join(" + ")}) ÷ 5 = ?`, answer: `${m}` }; }
    case "int": { const a = ri(r, -9, 9), b = ri(r, -9, 9), add = r() < 0.5; return { q: SOLVE, text: `${neg(a)} ${add ? "+" : "−"} ${neg(b)} = ?`, answer: `${add ? a + b : a - b}` }; }
    case "ratio": { const a = ri(r, 1, 5), b = ri(r, 2, 9), k = ri(r, 2, 5); return { q: Q("أكمل التناسب", "Complete the proportion"), text: `${a} : ${b} = ${a * k} : ?`, answer: `${b * k}` }; }
    case "expr": { const a = ri(r, 2, 6), b = ri(r, 1, 9), x = ri(r, 1, 6); return { q: Q(`عوّض x = ${x}`, `Substitute x = ${x}`), text: `${a}x + ${b} = ?`, answer: `${a * x + b}` }; }
    case "alg": { const a = ri(r, 1, grade >= 8 ? 5 : 3), x = ri(r, 1, 9), b = ri(r, 0, 9), c = a * x + b; return { q: Q("وازن الميزان: ما قيمة x؟", "Balance the scale: what is x?"), text: `${a === 1 ? "" : a}x${b ? ` + ${b}` : ""} = ${c}`, answer: `${x}`, v: { t: "balance", a, b, c } }; }
    case "pow": { const b = ri(r, 2, grade >= 8 ? 9 : 5), e = ri(r, 2, 3); return { q: SOLVE, text: `${b}${SUP[e]} = ?`, answer: `${b ** e}` }; }
    case "sqrt": { const n = ri(r, 2, 15); return { q: SOLVE, text: `√${n * n} = ?`, answer: `${n}` }; }
    case "sci": { const a = ri(r, 11, 99) / 10, e = ri(r, 2, 5); return { q: Q("اكتب العدد بالصورة العادية", "Write the number in standard form"), text: `${a} × 10${SUP[e]} = ?`, answer: `${Math.round(a * 10 ** e)}` }; }
    case "pyth": { const [a, b, c] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]] as const); return { q: Q("أوجد طول الوتر", "Find the hypotenuse"), text: `√(${a}² + ${b}²) = ?`, answer: `${c}`, v: { t: "right", a, b } }; }
    case "tri": { const a = ri(r, 3, 8) * 10, b = ri(r, 3, 8) * 10; return { q: Q("مجموع زوايا المثلث 180°. أوجد الزاوية المجهولة", "Triangle angles add to 180°. Find the missing angle"), text: `180 − ${a} − ${b} = ?`, answer: `${180 - a - b}`, v: { t: "tri", a, b } }; }
    case "prob": {
      const counts = [ri(r, 1, 5), ri(r, 1, 5), ri(r, 1, 5)], ask = ri(r, 0, 2), tot = counts[0]! + counts[1]! + counts[2]!; const ans = fr(counts[ask]!, tot);
      return { q: Q(`ما احتمال سحب كرة باللون ${COLORS[ask]!.ar}؟`, `What is the probability of picking ${COLORS[ask]!.en}?`), text: "P = ?", answer: ans, choices: opts(r, ans, () => fr(ri(r, 1, tot), tot)), v: { t: "bag", counts, ask } };
    }
    case "circle": { const rr = ri(r, 1, 9); return { q: Q("القطر = 2 × نصف القطر. أوجد القطر", "Diameter = 2 × radius. Find the diameter"), text: `d = 2 × ${rr} = ?`, answer: `${2 * rr}`, v: { t: "circle", r: rr } }; }
    case "slope": { const x1 = ri(r, -3, 3), y1 = ri(r, -3, 3), dx = ri(r, 1, 4), m = pick(r, [-3, -2, -1, 1, 2, 3]); return { q: Q("أوجد ميل المستقيم المار بالنقطتين", "Find the slope through the two points"), text: `(${x1}, ${y1}), (${x1 + dx}, ${y1 + m * dx})  →  m = ?`, answer: `${m}` }; }
    case "quad": { const x = ri(r, 2, 12); return { q: Q("أوجد الحل الموجب", "Find the positive solution"), text: `x² = ${x * x}  →  x = ?`, answer: `${x}` }; }
    case "order": { const a = ri(r, 1, 9), b = ri(r, 2, 9), c = ri(r, 2, 9); return { q: Q("الضرب قبل الجمع", "Multiply before adding"), text: `${a} + ${b} × ${c} = ?`, answer: `${a + b * c}` }; }
    case "money": { const cs = Array.from({ length: ri(r, 2, 4) }, () => pick(r, [5, 10, 25, 50])); return { q: Q("كم قرشًا في المجموع؟", "How many piasters in total?"), text: `${cs.join(" + ")} = ?`, answer: `${cs.reduce((x, y) => x + y, 0)}` }; }
  }
}

export const problemsFor = (lesson: Lesson, grade: number, seed: number, n: number): Problem[] => {
  const r = rng(seed);
  return Array.from({ length: n }, () => makeProblem(lesson.kind, lesson.p, grade, r));
};

export const sameAnswer = (given: string, answer: string) => {
  const a = given.trim().replace(/\s+/g, ""), b = answer.replace(/\s+/g, "");
  return a === b || (a !== "" && !Number.isNaN(Number(a)) && Number(a) === Number(b));
};

export type QuizQ = Problem & { options: string[] };
export function quizFor(lesson: Lesson, grade: number, seed: number): QuizQ[] {
  const r = rng(seed + 7);
  return problemsFor(lesson, grade, seed, 5).map((p) => withOptions(p, r));
}

/** Adds 4 answer cards to a problem (its own choices, or nearby numbers). */
export function withOptions(p: Problem, r: R): QuizQ {
  if (p.choices) return { ...p, options: p.choices };
  const n = Number(p.answer), step = Math.max(1, Math.round(Math.abs(n) / 10));
  return { ...p, options: opts(r, p.answer, () => { const d = n + (ri(r, 1, 4) * step) * (r() < 0.5 ? -1 : 1); return `${Number.isInteger(n) ? (n >= 0 ? Math.max(0, d) : d) : Math.round(Math.max(0, d) * 10) / 10}`; }) };
}

export { engineFor, type Engine } from "./game-rules";
