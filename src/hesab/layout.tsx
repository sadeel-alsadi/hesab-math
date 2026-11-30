import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Coins, Copy, Lock, MessageCircle, Plus, X } from "lucide-react";
import logo from "@/assets/hesab_logo.png.asset.json";
import dice from "@/assets/hesab_dice.png.asset.json";
import { useApp } from "./app";
import { CLIQ_ALIAS, CREDITS_PER_JOD, makeCode, WHATSAPP_NUMBER } from "./data";

export function Header() {
  const { lang, setLang, t, credits, setTopUpOpen } = useApp();
  return (
    <header className="sticky top-0 z-40 border-b bg-card/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <img src={dice.url} alt="HESAB" className="h-10 w-10 rounded-xl mix-blend-multiply" />
          <span className="text-lg font-extrabold text-primary">HESAB <span className="text-foreground">| حساب</span></span>
        </Link>
        <div className="flex items-center gap-2">
          <button onClick={() => setTopUpOpen(true)} className="flex items-center gap-1.5 rounded-full bg-amber/15 px-3 py-2 text-sm font-bold text-amber-foreground ring-1 ring-amber/40 transition hover:bg-amber/25">
            <Coins className="h-4 w-4 shrink-0 text-amber" />
            <span className="hidden sm:inline">{t({ ar: "رصيد الدروس:", en: "Lesson Credits:" })}</span>
            <span>{credits}</span>
            <Plus className="h-3.5 w-3.5 shrink-0" />
          </button>
          <div className="flex rounded-full bg-muted p-1 text-sm font-bold" role="group" aria-label="Language">
            {(["ar", "en"] as const).map((l) => (
              <button key={l} onClick={() => setLang(l)} className={`rounded-full px-3 py-1.5 transition ${lang === l ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground"}`}>
                {l === "ar" ? "عربي" : "EN"}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const { t, setAdminOpen } = useApp();
  return (
    <footer className="mt-20 border-t bg-card">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-10 text-center">
        <img src={logo.url} alt="HESAB | حساب" className="h-24 w-auto mix-blend-multiply" loading="lazy" />
        <p className="font-semibold text-foreground">{t({ ar: "الرياضيات... بطريقة تُفهم فورًا", en: "Math, Made to Click." })}</p>
        <p className="text-sm text-muted-foreground">{t({ ar: "متوافق مع المنهاج الأردني للصفوف 1–10", en: "Aligned with the Jordanian curriculum, Grades 1–10" })}</p>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} HESAB</span>
          <button onClick={() => setAdminOpen(true)} className="underline-offset-2 opacity-60 hover:underline hover:opacity-100">{t({ ar: "إدارة الأكواد", en: "Admin" })}</button>
        </div>
      </div>
    </footer>
  );
}

export function Modal({ open, onClose, children, title }: { open: boolean; onClose: () => void; children: ReactNode; title: string }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4 animate-in fade-in" onClick={onClose}>
      <div role="dialog" aria-label={title} className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-card p-6 shadow-2xl animate-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} aria-label="Close" className="absolute end-4 top-4 rounded-full p-1.5 text-muted-foreground hover:bg-muted"><X className="h-5 w-5" /></button>
        <h2 className="mb-4 pe-8 text-xl font-extrabold text-foreground">{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function TopUpModal() {
  const { t, topUpOpen, setTopUpOpen, redeem, credits } = useApp();
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`مرحبًا HESAB، قمت بتحويل 1 دينار عبر CliQ إلى HESABMATH لشحن ${CREDITS_PER_JOD} دروس. / Hi HESAB, I sent 1 JOD via CliQ to HESABMATH for ${CREDITS_PER_JOD} lessons.`)}`;
  const submit = () => {
    const r = redeem(code);
    setMsg(r === "ok" ? { ok: true, text: t({ ar: `تمت إضافة ${CREDITS_PER_JOD} دروس إلى رصيدك! 🎉`, en: `+${CREDITS_PER_JOD} lesson credits added! 🎉` }) } : r === "used" ? { ok: false, text: t({ ar: "هذا الكود مستخدم مسبقًا.", en: "This code was already used." }) } : { ok: false, text: t({ ar: "الكود غير صحيح، تأكد منه.", en: "Invalid code, please check it." }) });
    if (r === "ok") setCode("");
  };
  return (
    <Modal open={topUpOpen} onClose={() => { setTopUpOpen(false); setMsg(null); }} title={t({ ar: `اشحن ${CREDITS_PER_JOD} دروس بـ 1 دينار`, en: `Top Up ${CREDITS_PER_JOD} Lessons for 1 JOD` })}>
      <p className="mb-4 text-sm text-muted-foreground">{t({ ar: "رصيدك الحالي:", en: "Current balance:" })} <b className="text-foreground">{credits}</b></p>
      <ol className="space-y-3 text-sm">
        <li className="rounded-2xl bg-secondary p-4">
          <b className="block text-foreground">1. {t({ ar: "ادفع عبر CliQ", en: "Pay via CliQ" })}</b>
          <span className="text-muted-foreground">{t({ ar: "حوّل 1 دينار أردني إلى الاسم المستعار:", en: "Send 1 JOD to the CliQ alias:" })}</span>
          <div className="mt-2 flex items-center justify-between rounded-xl bg-card px-3 py-2 font-mono text-lg font-bold text-primary" dir="ltr">
            {CLIQ_ALIAS}
            <button onClick={() => navigator.clipboard?.writeText(CLIQ_ALIAS)} aria-label="Copy" className="text-muted-foreground hover:text-primary"><Copy className="h-4 w-4" /></button>
          </div>
        </li>
        <li className="rounded-2xl bg-secondary p-4">
          <b className="mb-2 block text-foreground">2. {t({ ar: "أرسل إثبات الدفع", en: "Send your payment proof" })}</b>
          <a href={wa} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-xl bg-success px-4 py-2.5 font-bold text-success-foreground hover:opacity-90"><MessageCircle className="h-5 w-5" />{t({ ar: "تأكيد عبر واتساب", en: "Confirm on WhatsApp" })}</a>
        </li>
        <li className="rounded-2xl bg-secondary p-4">
          <label htmlFor="code" className="mb-2 block font-bold text-foreground">3. {t({ ar: "أدخل كود التفعيل", en: "Enter Activation Code" })}</label>
          <div className="flex gap-2">
            <input id="code" dir="ltr" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="HSB-XXXXXX-XX" className="min-w-0 flex-1 rounded-xl border bg-card px-3 py-2 font-mono uppercase outline-hidden focus:ring-2 focus:ring-primary" />
            <button onClick={submit} className="shrink-0 rounded-xl bg-primary px-4 font-bold text-primary-foreground hover:opacity-90">{t({ ar: "تفعيل", en: "Activate" })}</button>
          </div>
          {msg && <p className={`mt-2 font-semibold ${msg.ok ? "text-success" : "text-destructive"}`}>{msg.text}</p>}
        </li>
      </ol>
    </Modal>
  );
}

export function AdminModal() {
  const { t, adminOpen, setAdminOpen } = useApp();
  const [codes, setCodes] = useState<string[]>([]);
  return (
    <Modal open={adminOpen} onClose={() => setAdminOpen(false)} title={t({ ar: "إدارة الأكواد", en: "Voucher Code Generator" })}>
      <p className="mb-4 text-sm text-muted-foreground">{t({ ar: `كل كود يضيف ${CREDITS_PER_JOD} دروس ويُستخدم مرة واحدة على كل جهاز.`, en: `Each code adds ${CREDITS_PER_JOD} lessons and can be used once per device.` })}</p>
      <button onClick={() => setCodes((c) => [makeCode(), ...c])} className="mb-4 w-full rounded-xl bg-primary py-2.5 font-bold text-primary-foreground hover:opacity-90">{t({ ar: "إنشاء كود جديد", en: "Generate new code" })}</button>
      <ul className="space-y-2" dir="ltr">
        {codes.map((c) => (
          <li key={c} className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2 font-mono font-bold text-foreground">
            {c}
            <button onClick={() => navigator.clipboard?.writeText(c)} aria-label="Copy" className="text-muted-foreground hover:text-primary"><Copy className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

export function LockBadge() {
  const { t } = useApp();
  return <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-bold text-muted-foreground"><Lock className="h-3.5 w-3.5" />{t({ ar: "نقطة واحدة", en: "1 Credit" })}</span>;
}
export function FreeBadge() {
  const { t } = useApp();
  return <span className="inline-flex items-center rounded-full bg-amber px-2.5 py-1 text-xs font-extrabold text-amber-foreground">{t({ ar: "مجاني", en: "FREE" })}</span>;
}
