import { useState, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";

export function GameButton(props: ComponentProps<typeof Button>) {
  return <Button variant="ghost" {...props} className={`h-auto whitespace-normal font-bold [&_svg]:pointer-events-auto [&_svg]:size-auto ${props.className ?? ""}`} />;
}

export function Cards({ options, answer, onRight, onWrong }: { options: string[]; answer: string; onRight: () => void; onWrong: () => void }) {
  const [bad, setBad] = useState<string[]>([]);
  const [ok, setOk] = useState(false);
  const colors = ["bg-primary text-primary-foreground", "bg-amber text-amber-foreground", "bg-coral text-coral-foreground", "bg-foreground text-background"];
  return <div className="mx-auto grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4" dir="ltr">
    {options.map((o, i) => <GameButton key={o} aria-pressed={ok && o === answer} disabled={ok || bad.includes(o)} onClick={() => {
      if (o === answer) { setOk(true); onRight(); } else { setBad((b) => [...b, o]); onWrong(); }
    }} className={`min-h-16 min-w-0 break-words rounded-2xl px-2 py-4 text-xl font-black shadow-soft transition active:scale-95 hover:-translate-y-0.5 ${ok && o === answer ? "bg-success text-success-foreground ring-4 ring-success/30" : bad.includes(o) ? "bg-muted text-muted-foreground line-through" : colors[i % colors.length]}`}>
      {o}
    </GameButton>)}
  </div>;
}

// SVG hits are operable by keyboard as well as touch, without changing their illustration.
export function svgHit(label: string, action: () => void) {
  return { role: "button", tabIndex: 0, "aria-label": label, onClick: action,
    onKeyDown: (event: React.KeyboardEvent<SVGElement>) => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); action(); }
    },
  };
}