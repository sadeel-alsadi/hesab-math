/** Tiny Web Audio sound effects (click, pop, wrong, win). Browser-only; safe to import on the server. */
let ctx: AudioContext | null = null;
let muted = false;
export const isMuted = () => muted;
export function setMuted(m: boolean) {
  muted = m;
  try { localStorage.setItem("hesab-mute", m ? "1" : "0"); } catch { /* ignore */ }
}
export function loadMuted() {
  try { muted = localStorage.getItem("hesab-mute") === "1"; } catch { /* ignore */ }
  return muted;
}
function tone(freq: number, dur: number, type: OscillatorType = "sine", delay = 0, vol = 0.12) {
  if (muted || typeof window === "undefined") return;
  try {
    ctx ??= new AudioContext();
    const o = ctx.createOscillator(), g = ctx.createGain(), t0 = ctx.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + dur);
  } catch { /* audio unavailable */ }
}
export const sfx = {
  click: () => tone(660, 0.07, "triangle"),
  pop: () => { tone(520, 0.06, "sine"); tone(880, 0.08, "sine", 0.04); },
  wrong: () => tone(180, 0.22, "sawtooth", 0, 0.06),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, "triangle", i * 0.09)),
};
