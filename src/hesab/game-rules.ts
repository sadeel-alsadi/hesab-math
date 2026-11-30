import type { Kind } from "./data";

export const GAME_ROUNDS = 5;
export type Engine = "count" | "addsub" | "muldiv" | "shade" | "arena" | "balance";
// Exhaustive so a newly added lesson kind cannot silently fall into a generic game.
export const TOPIC_ENGINE: Record<Kind, Engine> = {
  count: "count", zero: "count", picto: "count",
  add: "addsub", addline: "addsub", make10: "addsub", sub: "addsub", subline: "addsub", fact: "addsub", multi: "addsub", int: "addsub", money: "addsub",
  mul: "muldiv", mul10: "muldiv", mul1d: "muldiv", div: "muldiv", ratio: "muldiv",
  frac: "shade", fracop: "shade", decimal: "shade", percent: "shade", geo: "shade", angle: "shade", perim: "shade", area: "shade", volume: "shade", measure: "shade", clock: "shade", coord: "shade", pyth: "shade", tri: "shade", circle: "shade", prob: "shade",
  compare: "arena", place: "arena", round: "arena", divis: "arena", prime: "arena", pattern: "arena", mean: "arena",
  alg: "balance", expr: "balance", pow: "balance", sqrt: "balance", sci: "balance", slope: "balance", quad: "balance", order: "balance",
};
export const engineFor = (kind: Kind): Engine => TOPIC_ENGINE[kind];

export function advanceGame(completed: number) {
  return { completed: Math.min(GAME_ROUNDS, completed + 1), finished: completed + 1 >= GAME_ROUNDS };
}