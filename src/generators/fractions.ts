import { Rng, Level, int, pick } from "../lib/rng";
import { Frac, frac, add, sub, cmp, show, toNum, lcm, eq } from "../lib/fraction";

export interface EquivTask { target: Frac; denom: number; answer: number; explain: string }
export function genEquivalent(rng: Rng, level: Level): EquivTask {
  for (;;) {
    const d = level === 1 ? pick(rng, [2, 3, 4]) : level === 2 ? pick(rng, [2, 3, 4, 5]) : pick(rng, [3, 4, 5, 6]);
    const n = int(rng, 1, d - 1);
    const target = frac(n, d);
    const mult = level === 1 ? 2 : pick(rng, [2, 3, 4]);
    const denom = target.d * mult;
    if (denom > 16) continue;
    return { target, denom, answer: target.n * mult, explain: show(target) + " = " + target.n * mult + "/" + denom + " because both the top and bottom are multiplied by " + mult + "." };
  }
}
export interface CompareFracTask { a: Frac; b: Frac; answer: "a" | "b"; explain: string }
export function genCompareFrac(rng: Rng, level: Level): CompareFracTask {
  for (;;) {
    const da = level === 1 ? pick(rng, [2, 3, 4, 5, 6, 8]) : pick(rng, [3, 4, 5, 6, 8, 10, 12]);
    const db = level === 1 ? da : pick(rng, [3, 4, 5, 6, 8, 10, 12]);
    const a = frac(int(rng, 1, da - 1), da), b = frac(int(rng, 1, db - 1), db);
    if (cmp(a, b) === 0) continue;
    if (level === 1 && a.d !== b.d) continue;
    const L = lcm(a.d, b.d);
    const answer = cmp(a, b) > 0 ? "a" : "b";
    return { a, b, answer, explain: "With a common denominator of " + L + ": " + show(a) + " = " + (a.n * L) / a.d + "/" + L + " and " + show(b) + " = " + (b.n * L) / b.d + "/" + L + ". So " + show(answer === "a" ? a : b) + " is larger." };
  }
}
export interface PercentTask { f: Frac; percent: number; decimal: number; explain: string }
export function genPercent(rng: Rng, level: Level): PercentTask {
  const d = level === 1 ? pick(rng, [2, 4, 10]) : level === 2 ? pick(rng, [4, 5, 10, 20]) : pick(rng, [8, 20, 25, 40, 50]);
  const n = int(rng, 1, d - 1);
  const f = frac(n, d);
  const percent = (f.n * 100) / f.d;
  return { f, percent, decimal: percent / 100, explain: show(f) + " = " + percent + "/100 = " + percent + "% = " + percent / 100 + "." };
}
export interface FracAddTask { a: Frac; b: Frac; op: "+" | "-"; answer: Frac; explain: string }
export function genFracAdd(rng: Rng, level: Level): FracAddTask {
  for (;;) {
    let a: Frac, b: Frac;
    if (level === 1) { const d = pick(rng, [3, 4, 5, 6, 8]); a = { n: int(rng, 1, d - 1), d }; b = { n: int(rng, 1, d - 1), d }; }
    else if (level === 2) { const d = pick(rng, [2, 3, 4]); const m = pick(rng, [2, 3]); a = frac(int(rng, 1, d - 1), d); b = { n: int(rng, 1, d * m - 1), d: d * m }; }
    else { a = frac(int(rng, 1, 4), pick(rng, [3, 4, 5])); b = frac(int(rng, 1, 5), pick(rng, [2, 6, 7])); }
    const op = rng() < 0.6 ? "+" : "-";
    if (op === "-" && cmp(a, b) <= 0) continue;
    const answer = op === "+" ? add(a, b) : sub(a, b);
    if (toNum(answer) <= 0) continue;
    const L = lcm(a.d, b.d);
    const an = (a.n * L) / a.d, bn = (b.n * L) / b.d;
    return { a, b, op, answer, explain: (a.d === b.d ? "The denominators match, so " + op + " the numerators: " : "Use a common denominator of " + L + ": ") + an + "/" + L + " " + op + " " + bn + "/" + L + " = " + (op === "+" ? an + bn : an - bn) + "/" + L + (show(answer) !== (op === "+" ? an + bn : an - bn) + "/" + L ? " = " + show(answer) : "") + "." };
  }
}
export const fracEq = eq;
