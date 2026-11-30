export type Lang = "ar" | "en";
export type Bi = { ar: string; en: string };
export type Tier = 1 | 2 | 3;

export const WHATSAPP_NUMBER = "962795545965";
export const CLIQ_ALIAS = "HESABMATH";
export const FREE_LESSONS = 4;
export const CREDITS_PER_JOD = 4;

export const tierOf = (grade: number): Tier => (grade <= 3 ? 1 : grade <= 7 ? 2 : 3);

export const tiers: { tier: Tier; grades: number[]; name: Bi; desc: Bi }[] = [
  { tier: 1, grades: [1, 2, 3], name: { ar: "الصفوف 1–3", en: "Grades 1–3" }, desc: { ar: "اكتشاف مرح وملوّن بالصور والألعاب", en: "Bright, playful visual discovery" } },
  { tier: 2, grades: [4, 5, 6, 7], name: { ar: "الصفوف 4–7", en: "Grades 4–7" }, desc: { ar: "بناء المهارات وتحديات ممتعة", en: "Dynamic skill-building & challenges" } },
  { tier: 3, grades: [8, 9, 10], name: { ar: "الصفوف 8–10", en: "Grades 8–10" }, desc: { ar: "منطق حديث وألغاز ذكية", en: "Sleek modern logic & puzzles" } },
];

const ordAr = ["", "الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر"];
export const gradeName = (g: number): Bi => ({ ar: `الصف ${ordAr[g] ?? g}`, en: `Grade ${g}` });

export type Kind =
  | "count" | "zero" | "add" | "addline" | "make10" | "sub" | "subline" | "fact" | "picto" | "compare" | "place" | "round"
  | "multi" | "mul" | "mul10" | "mul1d" | "div" | "divis" | "prime" | "frac" | "fracop" | "decimal" | "percent" | "geo"
  | "angle" | "perim" | "area" | "volume" | "measure" | "clock" | "pattern" | "coord" | "mean" | "int" | "ratio" | "expr"
  | "alg" | "pow" | "sqrt" | "sci" | "pyth" | "tri" | "prob" | "circle" | "slope" | "quad" | "order" | "money";
export type Lesson = Bi & { kind: Kind; p?: number | undefined };
const L = (ar: string, en: string, kind: Kind, p?: number): Lesson => ({ ar, en, kind, p });

/** lessons[grade][semester-1] = 8 lessons. */
export const lessons: Record<number, [Lesson[], Lesson[]]> = {
  1: [
    [L("الأعداد 1، 2، 3", "Counting 1, 2, 3", "count", 3), L("الأعداد 4، 5", "Counting 4, 5", "count", 5), L("العدد 0", "The Number Zero", "zero"), L("الجمع باستعمال خط الأعداد", "Addition Using a Number Line", "addline"), L("الجمع بالإكمال إلى 10", "Making 10 to Add", "make10"), L("الطرح باستعمال خط الأعداد", "Subtraction Using a Number Line", "subline"), L("العلاقة بين الجمع والطرح", "Fact Families", "fact"), L("تمثيل البيانات بالصور", "Pictographs", "picto")],
    [L("الأعداد حتى 10", "Numbers up to 10", "count", 10), L("الجمع ضمن 10", "Addition within 10", "add"), L("الطرح ضمن 10", "Subtraction within 10", "sub"), L("مقارنة الأعداد", "Comparing numbers", "compare"), L("الأشكال الهندسية", "Geometric shapes", "geo"), L("الأنماط", "Patterns", "pattern"), L("قياس الطول", "Measuring length", "measure"), L("الساعة والوقت", "Telling time", "clock")],
  ],
  2: [
    [L("القيمة المنزلية", "Place value", "place", 2), L("الجمع مع إعادة التجميع", "Addition with regrouping", "multi", 1), L("الطرح مع الاستلاف", "Subtraction with borrowing", "multi", 2), L("العملة الأردنية", "Jordanian money", "money"), L("الأعداد حتى 1000", "Numbers up to 1000", "place", 3), L("مدخل إلى الضرب", "Intro to multiplication", "mul"), L("الكسور البسيطة", "Simple fractions", "frac"), L("التمثيل بالصور", "Picture graphs", "picto")],
    [L("الجمع والطرح ضمن 1000", "Add & subtract within 1000", "multi"), L("الضرب في 2 و5 و10", "Multiplying by 2, 5 and 10", "mul"), L("القسمة كتوزيع", "Division as sharing", "div"), L("مقارنة الأعداد حتى 1000", "Comparing numbers to 1000", "compare"), L("القياس بالسنتيمتر", "Measuring in centimetres", "measure"), L("الساعة والوقت", "Telling time", "clock"), L("الأشكال المستوية", "Flat shapes", "geo"), L("الأنماط العددية", "Number patterns", "pattern")],
  ],
  3: [
    [L("جداول الضرب 2–5", "Times tables 2–5", "mul"), L("جداول الضرب 6–10", "Times tables 6–10", "mul"), L("القسمة كتوزيع", "Division as sharing", "div"), L("الجمع والطرح حتى 10000", "Add & subtract to 10,000", "multi"), L("المحيط", "Perimeter", "perim"), L("الكسور المتكافئة", "Equivalent fractions", "frac"), L("قياس الطول", "Measuring length", "measure"), L("الأنماط العددية", "Number patterns", "pattern")],
    [L("القسمة مع باقٍ", "Division with remainders", "div", 1), L("الضرب في عدد من منزلة واحدة", "Multiplying by a 1-digit number", "mul1d"), L("الكسور على خط الأعداد", "Fractions on a number line", "frac"), L("الزوايا", "Angles", "angle"), L("المساحة بالمربعات", "Area with squares", "area"), L("الوقت والمدة", "Time and duration", "clock"), L("تمثيل البيانات", "Representing data", "picto"), L("التقريب", "Rounding", "round")],
  ],
  4: [
    [L("القيمة المنزلية ضمن مئات الألوف", "Place Value within Hundred Thousands", "place", 6), L("مقارنة الأعداد وترتيبها", "Comparing and Ordering Numbers", "compare"), L("تقريب الأعداد", "Rounding Numbers", "round"), L("جمع الأعداد وطرحها", "Adding and Subtracting Multi-digit Numbers", "multi"), L("الضرب في مضاعفات 10, 100, 1000", "Multiplying by Multiples of 10, 100, 1000", "mul10"), L("الضرب في عدد من منزلة واحدة", "Multiplying by a 1-Digit Number", "mul1d"), L("القسمة مع باقٍ وبدون باقٍ", "Division with and without Remainders", "div", 1), L("قابلية القسمة على 2، 3، 5، 10", "Divisibility Rules", "divis")],
    [L("الضرب في عدد من منزلتين", "Multiplying by 2 digits", "mul1d", 2), L("القسمة الطويلة", "Long division", "div", 1), L("العوامل والمضاعفات", "Factors and multiples", "divis"), L("الكسور المتكافئة", "Equivalent fractions", "frac"), L("جمع الكسور وطرحها", "Adding & subtracting fractions", "fracop"), L("الكسور العشرية", "Decimals", "decimal"), L("الزوايا", "Angles", "angle"), L("المساحة", "Area", "area")],
  ],
  5: [
    [L("الأعداد الأولية", "Prime numbers", "prime"), L("ضرب الكسور", "Multiplying fractions", "fracop", 3), L("قسمة الكسور", "Dividing fractions", "fracop", 4), L("العمليات على الكسور العشرية", "Decimal operations", "decimal"), L("النسبة المئوية", "Percentages", "percent"), L("الحجم", "Volume", "volume"), L("المتوسط الحسابي", "The mean", "mean"), L("المستوى الإحداثي", "The coordinate plane", "coord")],
    [L("القواسم والمضاعفات المشتركة", "Common factors & multiples", "divis"), L("تبسيط الكسور", "Simplifying fractions", "frac"), L("جمع الكسور وطرحها", "Adding & subtracting fractions", "fracop"), L("التناسب", "Proportion", "ratio"), L("الأشكال الرباعية", "Quadrilaterals", "geo"), L("المحيط", "Perimeter", "perim"), L("تمثيل البيانات", "Representing data", "picto"), L("الأنماط والقواعد", "Patterns and rules", "pattern")],
  ],
  6: [
    [L("الأعداد الصحيحة", "Integers", "int"), L("النسبة والتناسب", "Ratio and proportion", "ratio"), L("المقادير الجبرية", "Algebraic expressions", "expr"), L("المعادلات البسيطة", "Simple equations", "alg"), L("مساحة المضلعات", "Area of polygons", "area"), L("الدائرة", "The circle", "circle"), L("الإحصاء والتمثيلات", "Statistics & charts", "mean"), L("الاحتمالات", "Probability", "prob")],
    [L("القوى", "Powers", "pow"), L("ترتيب العمليات", "Order of operations", "order"), L("الكسور العشرية", "Decimals", "decimal"), L("النسبة المئوية", "Percentages", "percent"), L("الزوايا", "Angles", "angle"), L("الحجم", "Volume", "volume"), L("المستوى الإحداثي", "The coordinate plane", "coord"), L("معادلات بخطوة واحدة", "One-step equations", "alg")],
  ],
  7: [
    [L("الأعداد النسبية", "Rational numbers", "int"), L("القوى والأسس", "Powers and exponents", "pow"), L("حل المعادلات الخطية", "Solving linear equations", "alg"), L("المقادير الجبرية", "Algebraic expressions", "expr"), L("التناسب الطردي", "Direct proportion", "ratio"), L("زوايا المثلث", "Triangle angles", "tri"), L("الحجم ومساحة السطح", "Volume & surface area", "volume"), L("الاحتمال التجريبي", "Experimental probability", "prob")],
    [L("العمليات على الأعداد الصحيحة", "Operations on integers", "int"), L("المعادلات بخطوتين", "Two-step equations", "alg"), L("التناسب العكسي", "Inverse proportion", "ratio"), L("الدائرة", "The circle", "circle"), L("الزوايا والمستقيمات", "Angles and lines", "angle"), L("التحويلات الهندسية", "Transformations", "coord"), L("الإحصاء", "Statistics", "mean"), L("الاحتمالات", "Probability", "prob")],
  ],
  8: [
    [L("الجذور التربيعية", "Square roots", "sqrt"), L("قوانين الأسس", "Laws of exponents", "pow"), L("الصيغة العلمية", "Scientific notation", "sci"), L("المعادلات الخطية", "Linear equations", "alg"), L("الاقترانات", "Functions", "expr"), L("نظرية فيثاغورس", "Pythagorean theorem", "pyth"), L("التحويلات الهندسية", "Transformations", "coord"), L("تحليل البيانات", "Data analysis", "mean")],
    [L("المعادلات متعددة الخطوات", "Multi-step equations", "alg"), L("الميل", "Slope", "slope"), L("الأعداد غير النسبية", "Irrational numbers", "sqrt"), L("زوايا المضلعات", "Polygon angles", "tri"), L("الحجم", "Volume", "volume"), L("الدائرة", "The circle", "circle"), L("الاحتمالات", "Probability", "prob"), L("المقادير الجبرية", "Algebraic expressions", "expr")],
  ],
  9: [
    [L("الأعداد الحقيقية", "Real numbers", "sqrt"), L("كثيرات الحدود", "Polynomials", "expr"), L("حل المعادلات", "Solving equations", "alg"), L("المعادلات التربيعية", "Quadratic equations", "quad"), L("أنظمة المعادلات", "Systems of equations", "alg"), L("التشابه والتناسب", "Similarity", "ratio"), L("المثلث القائم", "Right triangles", "pyth"), L("الإحصاء", "Statistics", "mean")],
    [L("الميل والمستقيم", "Slope and lines", "slope"), L("قوانين الأسس", "Laws of exponents", "pow"), L("الصيغة العلمية", "Scientific notation", "sci"), L("المسافة بين نقطتين", "Distance between points", "pyth"), L("الدائرة", "The circle", "circle"), L("الاحتمالات", "Probability", "prob"), L("المتباينات والمعادلات", "Equations & inequalities", "alg"), L("المضلعات", "Polygons", "tri")],
  ],
  10: [
    [L("الاقترانات التربيعية", "Quadratic functions", "quad"), L("الاقترانات الأسية", "Exponential functions", "pow"), L("المتتاليات", "Sequences", "pattern"), L("الهندسة الإحداثية", "Coordinate geometry", "slope"), L("الدائرة وخصائصها", "Circle properties", "circle"), L("النسب المثلثية", "Trigonometric ratios", "pyth"), L("الاحتمال", "Probability", "prob"), L("المقادير والاقترانات", "Expressions & functions", "expr")],
    [L("المعادلات الخطية", "Linear equations", "alg"), L("المعادلات التربيعية", "Quadratic equations", "quad"), L("المتتاليات الحسابية", "Arithmetic sequences", "pattern"), L("الجذور والأسس", "Roots and exponents", "sqrt"), L("المسافة بين نقطتين", "Distance between points", "pyth"), L("الميل", "Slope", "slope"), L("الإحصاء", "Statistics", "mean"), L("الاحتمالات", "Probability", "prob")],
  ],
};
export const getLesson = (g: number, s: number, n: number) => lessons[g]?.[s - 1]?.[n - 1];
export const lessonKey = (g: number, s: number, n: number) => `${g}-${s}-${n}`;
export const isFree = (n: number) => n <= FREE_LESSONS;

// Put a YouTube video id here per "grade-semester-lesson" key, e.g. "1-1-1": "abc123XYZ".
export const videos: Record<string, string> = {};

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}


// Voucher codes: HSB-XXXXXX-CC where CC is a checksum of XXXXXX.
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function checksum(body: string) {
  let h = 7;
  for (const ch of body) h = (h * 31 + ch.charCodeAt(0) * 13) % 1021;
  return ALPHA[h % 32]! + ALPHA[Math.floor(h / 32) % 32]!;
}
export function makeCode() {
  let body = "";
  for (let i = 0; i < 6; i++) body += ALPHA[Math.floor(Math.random() * 32)]!;
  return `HSB-${body}-${checksum(body)}`;
}
export const TEST_CODE = "HESAB100";
export function isValidCode(raw: string) {
  const c = raw.trim().toUpperCase();
  if (c === TEST_CODE) return true;
  const m = /^HSB-([A-Z0-9]{6})-([A-Z0-9]{2})$/.exec(c);
  return !!m && checksum(m[1]!) === m[2];
}
