import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { CREDITS_PER_JOD, isValidCode, TEST_CODE, type Bi, type Lang } from "./data";

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (b: Bi) => string;
  credits: number;
  unlocked: string[];
  redeem: (code: string) => "ok" | "invalid" | "used";
  unlock: (key: string) => boolean;
  topUpOpen: boolean;
  setTopUpOpen: (o: boolean) => void;
  adminOpen: boolean;
  setAdminOpen: (o: boolean) => void;
};
const AppCtx = createContext<Ctx | null>(null);
const KEY = "hesab-state-v1";

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("ar");
  const [credits, setCredits] = useState(0);
  const [unlocked, setUnlocked] = useState<string[]>([]);
  const [used, setUsed] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      if (s.lang === "en" || s.lang === "ar") setLang(s.lang);
      if (typeof s.credits === "number") setCredits(s.credits);
      if (Array.isArray(s.unlocked)) setUnlocked(s.unlocked.map((k: string) => (k.split("-").length === 2 ? k.replace("-", "-1-") : k)));
      if (Array.isArray(s.used)) setUsed(s.used);
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify({ lang, credits, unlocked, used }));
  }, [loaded, lang, credits, unlocked, used]);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const redeem: Ctx["redeem"] = (raw) => {
    const c = raw.trim().toUpperCase();
    if (!isValidCode(c)) return "invalid";
    if (c !== TEST_CODE && used.includes(c)) return "used";
    if (c !== TEST_CODE) setUsed((u) => [...u, c]);
    setCredits((n) => n + CREDITS_PER_JOD);
    return "ok";
  };
  const unlock = (key: string) => {
    if (unlocked.includes(key)) return true;
    if (credits < 1) return false;
    setCredits((n) => n - 1);
    setUnlocked((u) => [...u, key]);
    return true;
  };

  return (
    <AppCtx.Provider value={{ lang, setLang, t: (b) => b[lang], credits, unlocked, redeem, unlock, topUpOpen, setTopUpOpen, adminOpen, setAdminOpen }}>
      {children}
    </AppCtx.Provider>
  );
}
export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp outside provider");
  return c;
}
