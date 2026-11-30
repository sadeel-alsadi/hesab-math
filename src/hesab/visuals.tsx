import type { ReactNode } from "react";
import type { Visual } from "./problems";

const B = "var(--primary)", A = "var(--amber)", C = "var(--coral)", F = "var(--foreground)", M = "var(--muted-foreground)";
const Svg = ({ w, h, children, label }: { w: number; h: number; children: ReactNode; label?: string }) => (
  <svg viewBox={`0 0 ${w} ${h}`} className="mx-auto h-auto w-full max-h-64" style={{ maxWidth: Math.min(w * 1.4, 560) }} role="img" aria-label={label ?? "illustration"} direction="ltr">{children}</svg>
);
const Apple = ({ x, y, crossed }: { x: number; y: number; crossed?: boolean }) => (
  <g transform={`translate(${x},${y})`}>
    <circle cx="20" cy="24" r="16" fill={crossed ? "#fca5a5" : "#ef4444"} opacity={crossed ? 0.5 : 1} />
    <rect x="19" y="2" width="3" height="9" rx="1.5" fill="#7c4a1e" /><ellipse cx="28" cy="7" rx="7" ry="3.5" fill="#22c55e" />
    {crossed && <g stroke={F} strokeWidth="4" strokeLinecap="round"><line x1="4" y1="8" x2="36" y2="40" /><line x1="36" y1="8" x2="4" y2="40" /></g>}
  </g>
);
const Pips: Record<number, [number, number][]> = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
const Die = ({ x, y, n, c }: { x: number; y: number; n: number; c: string }) => (
  <g transform={`translate(${x},${y})`}><rect width="54" height="54" rx="12" fill={c} />{(Pips[n] ?? []).map(([i, j], k) => <circle key={k} cx={13 + i * 14} cy={13 + j * 14} r="5" fill="#fff" />)}</g>
);
function Hand({ x, k, c }: { x: number; k: number; c: string }) {
  const fingers = [17, 35, 53, 71];
  return (
    <g transform={`translate(${x},0)`}>
      {fingers.map((fx, i) => { const up = i < Math.min(k, 4); return <rect key={i} x={fx} y={up ? 8 : 48} width="15" height={up ? 62 : 22} rx="7.5" fill="#fddcb5" stroke="#c98a55" strokeWidth="2" />; })}
      <rect x="15" y="58" width="74" height="58" rx="20" fill="#fddcb5" stroke="#c98a55" strokeWidth="2" />
      <rect x={k >= 5 ? -14 : 2} y={k >= 5 ? 58 : 70} width={k >= 5 ? 36 : 22} height="15" rx="7.5" fill="#fddcb5" stroke="#c98a55" strokeWidth="2" transform={k >= 5 ? "rotate(-30 4 66)" : undefined} />
      <text x="52" y="146" textAnchor="middle" fontSize="26" fontWeight="800" fill={c}>{k}</text>
    </g>
  );
}

export function VisualView({ v, guess }: { v: Visual; guess?: number | null }) {
  switch (v.t) {
    case "objects": {
      if (v.n === 0) return <Svg w={220} h={90} label="empty plate"><ellipse cx="110" cy="55" rx="95" ry="26" fill="#e2e8f0" stroke={M} strokeWidth="3" /><ellipse cx="110" cy="50" rx="65" ry="14" fill="#f8fafc" /></Svg>;
      const per = 5, rows = Math.ceil(v.n / per);
      return <Svg w={per * 48 + 8} h={rows * 50 + 6}>{Array.from({ length: v.n }, (_, i) => <Apple key={i} x={(i % per) * 48 + 4} y={Math.floor(i / per) * 50} crossed={v.cross ? i >= v.n - v.cross : false} />)}</Svg>;
    }
    case "hands": {
      const cubes = v.a + v.b;
      return <Svg w={330} h={200}><Hand x={10} k={v.a} c={B} /><text x="165" y="80" textAnchor="middle" fontSize="40" fontWeight="900" fill={F}>+</text><Hand x={205} k={v.b} c={A} />
        {Array.from({ length: cubes }, (_, i) => <rect key={i} x={165 - cubes * 13 + i * 26} y="165" width="22" height="22" rx="5" fill={i < v.a ? B : A} />)}</Svg>;
    }
    case "line": {
      const X = (i: number) => 20 + i * 40, y = 70, dir = Math.sign(v.jump);
      return <Svg w={440} h={110}><line x1="10" y1={y} x2="430" y2={y} stroke={F} strokeWidth="3" />
        {Array.from({ length: v.max + 1 }, (_, i) => <g key={i}><line x1={X(i)} y1={y - 8} x2={X(i)} y2={y + 8} stroke={F} strokeWidth="2" /><text x={X(i)} y={y + 30} textAnchor="middle" fontSize="16" fontWeight="700" fill={F}>{i}</text></g>)}
        {Array.from({ length: Math.abs(v.jump) }, (_, k) => { const a = X(v.start + k * dir), b = X(v.start + (k + 1) * dir); return <path key={k} d={`M${a} ${y - 4} Q${(a + b) / 2} ${y - 50} ${b} ${y - 4}`} fill="none" stroke={dir > 0 ? A : C} strokeWidth="3" />; })}
        <circle cx={X(v.start)} cy={y} r="8" fill={B} /></Svg>;
    }
    case "tenframe": {
      const cells = Array.from({ length: 20 }, (_, i) => i);
      return <Svg w={420} h={100}>{cells.map((i) => { const f = Math.floor(i / 10), j = i % 10, x = 10 + f * 210 + (j % 5) * 38, y = 10 + Math.floor(j / 5) * 40; return <g key={i}><rect x={x} y={y} width="36" height="38" fill="#fff" stroke={F} strokeWidth="2" />{i < v.a + v.b && <circle cx={x + 18} cy={y + 19} r="13" fill={i < v.a ? B : A} />}</g>; })}</Svg>;
    }
    case "fact": {
      const pts: [number, number, number][] = [[60, 130, v.a], [240, 130, v.b], [150, 40, v.c]];
      return <Svg w={300} h={175}><polygon points="60,130 240,130 150,40" fill="none" stroke={M} strokeWidth="3" strokeDasharray="6 6" />
        {pts.map(([x, y, n], i) => <g key={i}><circle cx={x} cy={y} r="30" fill={i === 2 ? B : i === 0 ? A : C} /><text x={x} y={y + 10} textAnchor="middle" fontSize="28" fontWeight="900" fill="#fff">{v.hide === i ? "?" : n}</text></g>)}</Svg>;
    }
    case "picto": {
      const icons = ["🍎", "⭐", "⚽"];
      return <Svg w={360} h={170}>{v.rows.map((n, i) => <g key={i}><rect x="4" y={6 + i * 54} width="352" height="48" rx="12" fill={i === v.ask ? "color-mix(in oklch, var(--amber) 30%, white)" : "#f1f5f9"} stroke={i === v.ask ? A : "none"} strokeWidth="3" />
        {Array.from({ length: n }, (_, k) => <text key={k} x={24 + k * 54} y={42 + i * 54} fontSize="30">{icons[i]}</text>)}</g>)}</Svg>;
    }
    case "groups": {
      const w = Math.max(v.g * 82 + 10, 200);
      return <Svg w={w} h={200}><Die x={w / 2 - 64} y={4} n={Math.min(v.g, 6)} c={B} /><Die x={w / 2 + 10} y={4} n={Math.min(v.each, 6)} c={A} />
        {Array.from({ length: v.g }, (_, i) => <g key={i} transform={`translate(${10 + i * 82},80)`}><path d="M4 30 L70 30 L62 100 L12 100 Z" fill="#d6a46b" stroke="#8b5a2b" strokeWidth="2" /><path d="M10 30 Q37 0 64 30" fill="none" stroke="#8b5a2b" strokeWidth="4" />
          {Array.from({ length: v.each }, (_, k) => <circle key={k} cx={22 + (k % 3) * 15} cy={48 + Math.floor(k / 3) * 16} r="6.5" fill={k % 2 ? A : B} />)}</g>)}</Svg>;
    }
    case "share": {
      const w = Math.max(v.g * 82 + 10, 300);
      return <Svg w={w} h={190}>{Array.from({ length: v.total }, (_, k) => <circle key={k} cx={20 + (k % 15) * 18} cy={16 + Math.floor(k / 15) * 18} r="7" fill={k % 2 ? A : B} />)}
        {Array.from({ length: v.g }, (_, i) => <g key={i} transform={`translate(${10 + i * 82},70)`}><path d="M4 30 L70 30 L62 110 L12 110 Z" fill="#d6a46b" stroke="#8b5a2b" strokeWidth="2" /><path d="M10 30 Q37 0 64 30" fill="none" stroke="#8b5a2b" strokeWidth="4" /></g>)}</Svg>;
    }
    case "frac": {
      if (v.bar) return <Svg w={400} h={70}>{Array.from({ length: v.den }, (_, i) => <rect key={i} x={10 + (i * 380) / v.den} y="10" width={380 / v.den} height="50" fill={i < v.num ? B : "#fff"} stroke={F} strokeWidth="2.5" />)}</Svg>;
      const c = 90, rr = 80;
      return <Svg w={180} h={180}>{Array.from({ length: v.den }, (_, i) => { const a0 = (i / v.den) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / v.den) * 2 * Math.PI - Math.PI / 2; return <path key={i} d={`M${c} ${c} L${c + rr * Math.cos(a0)} ${c + rr * Math.sin(a0)} A${rr} ${rr} 0 0 1 ${c + rr * Math.cos(a1)} ${c + rr * Math.sin(a1)} Z`} fill={i < v.num ? A : "#fff"} stroke={F} strokeWidth="2.5" />; })}</Svg>;
    }
    case "shape": {
      const pts = Array.from({ length: v.sides }, (_, i) => { const a = (i / v.sides) * 2 * Math.PI - Math.PI / 2; return [100 + 80 * Math.cos(a), 100 + 80 * Math.sin(a)] as const; });
      return <Svg w={200} h={200}><polygon points={pts.map((p) => p.join(",")).join(" ")} fill="color-mix(in oklch, var(--primary) 20%, white)" stroke={B} strokeWidth="5" strokeLinejoin="round" />{pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="7" fill={A} />)}</Svg>;
    }
    case "balance": {
      const left = guess == null ? null : v.a * guess + v.b;
      const tilt = left == null || left === v.c ? 0 : left > v.c ? -8 : 8;
      return <Svg w={420} h={220} label="balance scale">
        <polygon points="190,210 230,210 210,110" fill={F} />
        <g transform={`rotate(${tilt} 210 110)`}>
          <rect x="30" y="104" width="360" height="12" rx="6" fill={B} />
          <line x1="80" y1="110" x2="80" y2="150" stroke={F} strokeWidth="2" /><line x1="340" y1="110" x2="340" y2="150" stroke={F} strokeWidth="2" />
          <path d="M20 150 L140 150 L125 168 L35 168 Z" fill={A} /><path d="M280 150 L400 150 L385 168 L295 168 Z" fill={A} />
          {Array.from({ length: v.a }, (_, i) => <g key={i}><rect x={25 + i * 23} y="122" width="21" height="26" rx="4" fill={B} /><text x={35.5 + i * 23} y="141" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">x</text></g>)}
          {v.b > 0 && <g><circle cx={30 + v.a * 23 + 16} cy="134" r="14" fill={C} /><text x={30 + v.a * 23 + 16} y="139" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">{v.b}</text></g>}
          <rect x="315" y="118" width="50" height="30" rx="6" fill={C} /><text x="340" y="139" textAnchor="middle" fontSize="18" fontWeight="900" fill="#fff">{v.c}</text>
        </g>
        <text x="210" y="40" textAnchor="middle" fontSize="18" fontWeight="800" fill={tilt === 0 && left != null ? "var(--success)" : M}>{left == null ? "x = ?" : tilt === 0 ? "⚖️ =" : left > v.c ? "▼ >" : "▲ <"}</text>
      </Svg>;
    }
    case "place": {
      const n = v.digits.length, names = ["1", "10", "100", "1000", "10000", "100000"];
      return <Svg w={n * 64 + 10} h={110}>{[...v.digits].map((d, i) => <g key={i}><text x={37 + i * 64} y="20" textAnchor="middle" fontSize="12" fill={M}>{names[n - 1 - i]}</text><rect x={10 + i * 64} y="28" width="56" height="70" rx="12" fill={i === v.idx ? A : "#f1f5f9"} /><text x={38 + i * 64} y="78" textAnchor="middle" fontSize="38" fontWeight="900" fill={F}>{d}</text></g>)}</Svg>;
    }
    case "clock": {
      const ha = ((v.h % 12) + v.m / 60) * 30 - 90, ma = v.m * 6 - 90, r = (d: number) => (d * Math.PI) / 180;
      return <Svg w={200} h={200}><circle cx="100" cy="100" r="90" fill="#fff" stroke={B} strokeWidth="8" />
        {Array.from({ length: 12 }, (_, i) => { const a = r((i + 1) * 30 - 90); return <text key={i} x={100 + 70 * Math.cos(a)} y={107 + 70 * Math.sin(a)} textAnchor="middle" fontSize="18" fontWeight="800" fill={F}>{i + 1}</text>; })}
        <line x1="100" y1="100" x2={100 + 42 * Math.cos(r(ha))} y2={100 + 42 * Math.sin(r(ha))} stroke={F} strokeWidth="7" strokeLinecap="round" />
        <line x1="100" y1="100" x2={100 + 62 * Math.cos(r(ma))} y2={100 + 62 * Math.sin(r(ma))} stroke={A} strokeWidth="4" strokeLinecap="round" /><circle cx="100" cy="100" r="6" fill={F} /></Svg>;
    }
    case "ruler": {
      const u = 30;
      return <Svg w={14 * u} h={110}><rect x="10" y="14" width={v.len * u - 18} height="26" fill={A} /><polygon points={`${v.len * u - 8},14 ${v.len * u + 10},27 ${v.len * u - 8},40`} fill="#fddcb5" /><rect x="10" y="14" width="14" height="26" fill={C} />
        <rect x="10" y="50" width={13 * u} height="50" fill="#fef9c3" stroke={F} strokeWidth="1.5" />{Array.from({ length: 14 }, (_, i) => <g key={i}><line x1={10 + i * u} y1="50" x2={10 + i * u} y2="68" stroke={F} strokeWidth="2" /><text x={10 + i * u} y="88" textAnchor="middle" fontSize="13" fill={F}>{i}</text></g>)}</Svg>;
    }
    case "grid": {
      const s = 34;
      return <Svg w={v.w * s + 60} h={v.h * s + 50}>{Array.from({ length: v.w * v.h }, (_, i) => <rect key={i} x={30 + (i % v.w) * s} y={10 + Math.floor(i / v.w) * s} width={s} height={s} fill={v.perim ? "#fff" : (i + Math.floor(i / v.w)) % 2 ? B : "color-mix(in oklch, var(--primary) 55%, white)"} stroke={v.perim ? "#e2e8f0" : "#fff"} strokeWidth="2" />)}
        {v.perim && <rect x="30" y="10" width={v.w * s} height={v.h * s} fill="none" stroke={A} strokeWidth="5" />}
        <text x={30 + (v.w * s) / 2} y={v.h * s + 38} textAnchor="middle" fontSize="18" fontWeight="800" fill={F}>{v.w}</text><text x="14" y={16 + (v.h * s) / 2} textAnchor="middle" fontSize="18" fontWeight="800" fill={F}>{v.h}</text></Svg>;
    }
    case "angle": {
      const a = (-v.deg * Math.PI) / 180;
      return <Svg w={300} h={190}><line x1="100" y1="160" x2="280" y2="160" stroke={B} strokeWidth="6" strokeLinecap="round" /><line x1="100" y1="160" x2={100 + 150 * Math.cos(a)} y2={160 + 150 * Math.sin(a)} stroke={B} strokeWidth="6" strokeLinecap="round" />
        <path d={`M140 160 A40 40 0 ${v.deg > 180 ? 1 : 0} 0 ${100 + 40 * Math.cos(a)} ${160 + 40 * Math.sin(a)}`} fill="none" stroke={A} strokeWidth="4" /><circle cx="100" cy="160" r="6" fill={F} /></Svg>;
    }
    case "tri": return <Svg w={300} h={190}><polygon points="30,170 270,170 160,25" fill="color-mix(in oklch, var(--amber) 25%, white)" stroke={B} strokeWidth="5" strokeLinejoin="round" />
      <text x="62" y="160" fontSize="18" fontWeight="800" fill={F}>{v.a}°</text><text x="205" y="160" fontSize="18" fontWeight="800" fill={F}>{v.b}°</text><text x="160" y="70" textAnchor="middle" fontSize="22" fontWeight="900" fill={C}>?</text></Svg>;
    case "right": return <Svg w={300} h={200}><polygon points="40,170 260,170 40,30" fill="color-mix(in oklch, var(--primary) 15%, white)" stroke={B} strokeWidth="5" strokeLinejoin="round" /><rect x="40" y="150" width="20" height="20" fill="none" stroke={F} strokeWidth="2" />
      <text x="20" y="105" textAnchor="middle" fontSize="20" fontWeight="800" fill={F}>{v.a}</text><text x="150" y="194" textAnchor="middle" fontSize="20" fontWeight="800" fill={F}>{v.b}</text><text x="165" y="92" fontSize="24" fontWeight="900" fill={C}>?</text></Svg>;
    case "coord": {
      const s = 30, X = (x: number) => 30 + x * s, Y = (y: number) => 200 - y * s;
      return <Svg w={240} h={225}>{Array.from({ length: 7 }, (_, i) => <g key={i}><line x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(6)} stroke="#e2e8f0" /><line x1={X(0)} y1={Y(i)} x2={X(6)} y2={Y(i)} stroke="#e2e8f0" /><text x={X(i)} y="218" textAnchor="middle" fontSize="12" fill={F}>{i}</text><text x="14" y={Y(i) + 4} textAnchor="middle" fontSize="12" fill={F}>{i}</text></g>)}
        <line x1={X(0)} y1={Y(0)} x2={X(6)} y2={Y(0)} stroke={F} strokeWidth="2" /><line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(6)} stroke={F} strokeWidth="2" /><circle cx={X(v.x)} cy={Y(v.y)} r="8" fill={A} stroke={B} strokeWidth="3" /></Svg>;
    }
    case "bag": {
      const cols = [B, A, C], balls = v.counts.flatMap((n, c) => Array.from({ length: n }, () => c));
      return <Svg w={260} h={200}><path d="M40 60 Q20 190 130 190 Q240 190 220 60 Z" fill="#fef3c7" stroke="#b45309" strokeWidth="3" /><rect x="70" y="40" width="120" height="22" rx="10" fill="#b45309" />
        {balls.map((c, i) => <circle key={i} cx={70 + (i % 6) * 24} cy={90 + Math.floor(i / 6) * 26} r="10" fill={cols[c]} stroke={c === v.ask ? F : "none"} strokeWidth="2.5" />)}</Svg>;
    }
    case "circle": return <Svg w={200} h={200}><circle cx="100" cy="100" r="85" fill="color-mix(in oklch, var(--primary) 15%, white)" stroke={B} strokeWidth="5" /><line x1="100" y1="100" x2="185" y2="100" stroke={A} strokeWidth="5" /><circle cx="100" cy="100" r="5" fill={F} /><text x="142" y="90" textAnchor="middle" fontSize="20" fontWeight="800" fill={F}>r = {v.r}</text></Svg>;
    case "box": {
      const s = 26, dx = 13, dy = 10, W = v.l * s, H = v.h * s, ox = 20 + v.w * dx, oy = 20 + v.w * dy;
      return <Svg w={W + v.w * dx + 50} h={H + v.w * dy + 50}>
        <polygon points={`${ox - v.w * dx},${oy - v.w * dy + v.w * dy} ${ox},${oy - v.w * dy} ${ox + W},${oy - v.w * dy} ${ox + W - v.w * dx},${oy}`} fill={A} stroke="#fff" />
        {Array.from({ length: v.l * v.h }, (_, i) => <rect key={i} x={20 + (i % v.l) * s} y={oy + Math.floor(i / v.l) * s} width={s} height={s} fill={B} stroke="#fff" strokeWidth="2" />)}
        <polygon points={`${20 + W},${oy} ${ox + W},${oy - v.w * dy} ${ox + W},${oy - v.w * dy + H} ${20 + W},${oy + H}`} fill="color-mix(in oklch, var(--primary) 60%, black)" stroke="#fff" />
        <text x={20 + W / 2} y={oy + H + 22} textAnchor="middle" fontSize="16" fontWeight="800" fill={F}>{v.l}</text><text x={8} y={oy + H / 2} textAnchor="middle" fontSize="16" fontWeight="800" fill={F}>{v.h}</text><text x={ox + W + 14} y={oy - (v.w * dy) / 2 + 8} fontSize="16" fontWeight="800" fill={F}>{v.w}</text>
      </Svg>;
    }
  }
}
