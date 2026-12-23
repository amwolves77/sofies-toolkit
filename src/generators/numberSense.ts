import { Rng, Level, int, pick, shuffle } from "../lib/rng";
import { frac, show, toNum } from "../lib/fraction";

export interface Quantity { label: string; value: number; dots?: number }
export interface CompareTask { a: Quantity; b: Quantity; ask: "larger" | "smaller"; answer: "a" | "b"; explain: string }

function fracQuantity(rng: Rng): Quantity {
  const kind = pick(rng, ["frac", "dec", "pct"] as const);
  if (kind === "frac") { const d = pick(rng, [2, 3, 4, 5, 8, 10]); const n = int(rng, 1, d - 1); const f = frac(n, d); return { label: show(f), value: toNum(f) }; }
  if (kind === "dec") { const v = int(rng, 1, 99) / 100; return { label: String(v), value: v }; }
  const p = int(rng, 1, 99); return { label: p + "%", value: p / 100 };
}

export function genCompare(rng: Rng, level: Level): CompareTask {
  let a: Quantity, b: Quantity;
  do {
    if (level === 1) { const x = int(rng, 3, 20), y = int(rng, 3, 20); a = { label: String(x), value: x, dots: x }; b = { label: String(y), value: y, dots: y }; }
    else if (level === 2) { const x = int(rng, 100, 999); const y = x + pick(rng, [-1, 1]) * int(rng, 1, 90); a = { label: String(x), value: x }; b = { label: String(y), value: y }; }
    else { a = fracQuantity(rng); b = fracQuantity(rng); }
  } while (Math.abs(a.value - b.value) < 1e-9 || (level === 2 && (b.value < 10 || b.value > 9999)));
  const ask = rng() < 0.7 ? "larger" : "smaller";
  const aBig = a.value > b.value;
  const answer = ask === "larger" ? (aBig ? "a" : "b") : (aBig ? "b" : "a");
  const big = aBig ? a : b, small = aBig ? b : a;
  let explain = big.label + " is larger than " + small.label + ".";
  if (level === 3) explain += " As decimals: " + round3(big.value) + " is more than " + round3(small.value) + ".";
  if (level === 2) explain += " Compare the hundreds first, then the tens, then the ones.";
  return { a, b, ask, answer, explain };
}
const round3 = (n: number) => String(Math.round(n * 1000) / 1000);

export interface ClosestTask { target: number; options: number[]; answerIndex: number; explain: string }
export function genClosest(rng: Rng, level: Level): ClosestTask {
  const max = level === 1 ? 20 : level === 2 ? 100 : 1000;
  const spread = level === 1 ? 6 : level === 2 ? 25 : 250;
  for (;;) {
    const target = int(rng, Math.round(max * 0.2), Math.round(max * 0.8));
    const set = new Set<number>();
    while (set.size < 4) { const o = target + int(rng, -spread, spread); if (o !== target && o >= 0) set.add(o); }
    const options = shuffle(rng, [...set]);
    const dists = options.map((o) => Math.abs(o - target));
    const best = Math.min(...dists);
    if (dists.filter((d) => d === best).length !== 1) continue;
    const answerIndex = dists.indexOf(best);
    return { target, options, answerIndex, explain: options[answerIndex] + " is only " + best + " away from " + target + ". " + options.map((o, i) => o + " is " + dists[i] + " away").join(", ") + "." };
  }
}

export interface OrderTask { items: Quantity[]; answer: number[]; explain: string }
export function genOrder(rng: Rng, level: Level): OrderTask {
  for (;;) {
    const items: Quantity[] = [];
    for (let i = 0; i < 4; i++) {
      if (level === 1) { const v = int(rng, 1, 50); items.push({ label: String(v), value: v }); }
      else if (level === 2) { const v = int(rng, 10, 9999); items.push({ label: v.toLocaleString("en-AU"), value: v }); }
      else items.push(fracQuantity(rng));
    }
    const vals = items.map((q) => q.value);
    if (new Set(vals.map((v) => Math.round(v * 1e6))).size !== 4) continue;
    const answer = [0, 1, 2, 3].sort((x, y) => items[x].value - items[y].value);
    return { items, answer, explain: "Smallest to largest: " + answer.map((i) => items[i].label).join(", ") + "." };
  }
}

export interface SplitTask { a: number; b: number; base: number; answerK: number; total: number; explain: string }
/** Break b into (k + rest) so that a + k reaches a friendly multiple of base. */
export function genSplit(rng: Rng, level: Level): SplitTask {
  for (;;) {
    const base = level === 3 ? 100 : 10;
    const a = level === 1 ? int(rng, 11, 89) : level === 2 ? int(rng, 21, 89) : int(rng, 120, 880);
    const b = level === 1 ? int(rng, 3, 9) : level === 2 ? int(rng, 12, 59) : int(rng, 25, 99);
    const k = (base - (a % base)) % base;
    if (k === 0 || k >= b) continue;
    return { a, b, base, answerK: k, total: a + b,
      explain: a + " + " + b + " = " + a + " + " + k + " + " + (b - k) + " = " + (a + k) + " + " + (b - k) + " = " + (a + b) + "." };
  }
}
