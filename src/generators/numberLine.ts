import { Rng, Level, int, pick } from "../lib/rng";
import { frac, show, toNum } from "../lib/fraction";

export type NLMode = "whole" | "fraction" | "negative";
export interface NLTask {
  mode: NLMode; min: number; max: number; target: number; label: string;
  tolerance: number; minorStep: number; labelStep: number; explain: string;
}

function explainFor(t: Omit<NLTask, "explain">): string {
  const pct = Math.round(((t.target - t.min) / (t.max - t.min)) * 100);
  const half = (t.min + t.max) / 2;
  const side = t.target === half ? "exactly at" : t.target < half ? "before" : "after";
  return t.label + " sits about " + pct + "% of the way from " + t.min + " to " + t.max + ". The halfway point is " + fmt(half) + ", so it is " + side + " the middle.";
}
export function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 1000) / 1000);
}

export function genNumberLine(rng: Rng, level: Level, mode: NLMode = "whole"): NLTask {
  let t: Omit<NLTask, "explain">;
  if (mode === "whole") {
    const max = level === 1 ? 20 : level === 2 ? 100 : 1000;
    const target = level === 1 ? int(rng, 1, 19) : level === 2 ? int(rng, 3, 97) : int(rng, 20, 980);
    t = { mode, min: 0, max, target, label: String(target), tolerance: level === 1 ? 0.5 : level === 2 ? 4 : 40,
      minorStep: level === 1 ? 1 : level === 2 ? 10 : 100, labelStep: level === 1 ? 5 : level === 2 ? 50 : 500 };
  } else if (mode === "fraction") {
    if (level === 1) {
      const d = pick(rng, [2, 4]); const n = int(rng, 1, d - 1); const f = frac(n, d);
      t = { mode, min: 0, max: 1, target: toNum(f), label: show(f), tolerance: 0.04, minorStep: 0.25, labelStep: 1 };
    } else if (level === 2) {
      if (rng() < 0.5) {
        const d = pick(rng, [3, 5, 8, 10]); const n = int(rng, 1, d - 1); const f = frac(n, d);
        t = { mode, min: 0, max: 1, target: toNum(f), label: show(f), tolerance: 0.04, minorStep: 0.1, labelStep: 1 };
      } else {
        const v = int(rng, 1, 9) / 10;
        t = { mode, min: 0, max: 1, target: v, label: v.toFixed(1), tolerance: 0.04, minorStep: 0.1, labelStep: 1 };
      }
    } else {
      if (rng() < 0.5) {
        const d = pick(rng, [2, 3, 4, 5]); const n = int(rng, d + 1, 2 * d - 1); const f = frac(n, d);
        t = { mode, min: 0, max: 2, target: toNum(f), label: show(f), tolerance: 0.07, minorStep: 0.25, labelStep: 1 };
      } else {
        const v = int(rng, 5, 39) * 5 / 100;
        t = { mode, min: 0, max: 2, target: v, label: String(v), tolerance: 0.07, minorStep: 0.25, labelStep: 1 };
      }
    }
  } else {
    const range = level === 1 ? 10 : level === 2 ? 50 : 100;
    let target = 0;
    while (target === 0) target = int(rng, -range + 1, range - 1);
    t = { mode, min: -range, max: range, target, label: String(target), tolerance: level === 1 ? 0.5 : level === 2 ? 3 : 6,
      minorStep: level === 1 ? 1 : 10, labelStep: level === 1 ? 5 : level === 2 ? 25 : 50 };
  }
  return { ...t, explain: explainFor(t) };
}
export const checkNumberLine = (t: NLTask, v: number) => Math.abs(v - t.target) <= t.tolerance + 1e-9;
