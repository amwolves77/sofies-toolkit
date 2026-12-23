import { Rng, Level, int, pick } from "../lib/rng";
import { Frac, frac, add, sub, mul, div, show } from "../lib/fraction";

/* ---------- Target maker ---------- */
type Expr = { v: Frac; s: string; used: number };
/** All distinct expressions using two or more of the cards (each at most once) that hit the target. */
export function solveTarget(cards: number[], target: number, limit = 200): string[] {
  const n = cards.length;
  const full = (1 << n) - 1;
  const memo: Map<number, Expr[]> = new Map();
  function build(mask: number): Expr[] {
    if (memo.has(mask)) return memo.get(mask)!;
    const out: Expr[] = [];
    const bits = [...Array(n).keys()].filter((i) => mask & (1 << i));
    if (bits.length === 1) out.push({ v: frac(cards[bits[0]]), s: String(cards[bits[0]]), used: mask });
    else {
      for (let sub1 = (mask - 1) & mask; sub1 > 0; sub1 = (sub1 - 1) & mask) {
        const sub2 = mask ^ sub1;
        if (sub1 < sub2) continue;
        for (const a of build(sub1)) for (const b of build(sub2)) {
          out.push({ v: add(a.v, b.v), s: "(" + a.s + " + " + b.s + ")", used: mask });
          out.push({ v: mul(a.v, b.v), s: "(" + a.s + " × " + b.s + ")", used: mask });
          out.push({ v: sub(a.v, b.v), s: "(" + a.s + " - " + b.s + ")", used: mask });
          out.push({ v: sub(b.v, a.v), s: "(" + b.s + " - " + a.s + ")", used: mask });
          if (b.v.n !== 0) out.push({ v: div(a.v, b.v), s: "(" + a.s + " ÷ " + b.s + ")", used: mask });
          if (a.v.n !== 0) out.push({ v: div(b.v, a.v), s: "(" + b.s + " ÷ " + a.s + ")", used: mask });
        }
      }
    }
    if (out.length > 4000) out.length = 4000;
    memo.set(mask, out);
    return out;
  }
  const sols = new Set<string>();
  for (let m = 1; m <= full; m++) {
    if ((m & (m - 1)) === 0) continue;
    for (const e of build(m)) if (e.v.d === 1 && e.v.n === target) { sols.add(e.s.replace(/^\((.*)\)$/, "$1")); if (sols.size >= limit) return [...sols]; }
  }
  return [...sols];
}
export interface TargetTask { cards: number[]; target: number; solutions: string[] }
export function genTarget(rng: Rng, level: Level): TargetTask {
  for (;;) {
    const cards = Array.from({ length: level === 1 ? 3 : 4 }, () => int(rng, 1, level === 3 ? 12 : 9));
    const target = level === 1 ? int(rng, 5, 20) : level === 2 ? int(rng, 10, 40) : int(rng, 20, 99);
    const solutions = solveTarget(cards, target);
    if (solutions.length >= 1) return { cards, target, solutions };
  }
}
/** Evaluates a tapped expression with + - × ÷ and brackets, exactly, using fractions. */
export function evaluate(tokens: string[]): Frac | null {
  let i = 0;
  const peek = () => tokens[i];
  function primary(): Frac | null {
    const t = tokens[i];
    if (t === "(") { i++; const v = expr(); if (tokens[i] !== ")") return null; i++; return v; }
    if (t !== undefined && /^\d+$/.test(t)) { i++; return frac(+t); }
    return null;
  }
  function term(): Frac | null {
    let v = primary(); if (!v) return null;
    while (peek() === "×" || peek() === "÷") { const op = tokens[i++]; const r = primary(); if (!r) return null; if (op === "÷" && r.n === 0) return null; v = op === "×" ? mul(v, r) : div(v, r); }
    return v;
  }
  function expr(): Frac | null {
    let v = term(); if (!v) return null;
    while (peek() === "+" || peek() === "-") { const op = tokens[i++]; const r = term(); if (!r) return null; v = op === "+" ? add(v, r) : sub(v, r); }
    return v;
  }
  const v = expr();
  return v && i === tokens.length ? v : null;
}
/* ---------- Dice ---------- */
export function waysTwoDice(sum: number): number { return sum < 2 || sum > 12 ? 0 : 6 - Math.abs(sum - 7); }
export interface DiceQ { text: string; answer: Frac; explain: string }
export function genDice(rng: Rng, level: Level): DiceQ {
  if (level === 1) {
    const kind = pick(rng, ["even", "atleast", "exact"] as const);
    if (kind === "even") return { text: "You roll one die. What is the chance of an even number?", answer: frac(1, 2), explain: "3 of the 6 faces are even (2, 4, 6), so 3/6 = 1/2." };
    if (kind === "exact") { const f = int(rng, 1, 6); return { text: "You roll one die. What is the chance of rolling a " + f + "?", answer: frac(1, 6), explain: "1 face out of 6, so 1/6." }; }
    const k = int(rng, 2, 6);
    return { text: "You roll one die. What is the chance of rolling " + k + " or more?", answer: frac(7 - k, 6), explain: (7 - k) + " faces (" + Array.from({ length: 7 - k }, (_, j) => k + j).join(", ") + ") out of 6, so " + (7 - k) + "/6" + (show(frac(7 - k, 6)) !== (7 - k) + "/6" ? " = " + show(frac(7 - k, 6)) : "") + "." };
  }
  if (level === 2) {
    const s = int(rng, 2, 12);
    const w = waysTwoDice(s);
    return { text: "You roll two dice and add them. What is the chance the total is " + s + "?", answer: frac(w, 36), explain: "There are 36 equally likely pairs. " + w + " of them add to " + s + ", so " + w + "/36" + (show(frac(w, 36)) !== w + "/36" ? " = " + show(frac(w, 36)) : "") + "." };
  }
  const kind = pick(rng, ["double", "atleast", "odd"] as const);
  if (kind === "double") return { text: "You roll two dice. What is the chance of a double (both the same)?", answer: frac(1, 6), explain: "6 doubles out of 36 pairs, so 6/36 = 1/6." };
  if (kind === "odd") return { text: "You roll two dice and add them. What is the chance the total is odd?", answer: frac(1, 2), explain: "Odd totals happen when one die is odd and the other even: 18 of 36 pairs, so 1/2." };
  const k = int(rng, 8, 11);
  let w = 0; for (let s = k; s <= 12; s++) w += waysTwoDice(s);
  return { text: "You roll two dice and add them. What is the chance the total is " + k + " or more?", answer: frac(w, 36), explain: "Count the pairs: " + Array.from({ length: 13 - k }, (_, j) => waysTwoDice(k + j)).join(" + ") + " = " + w + " out of 36, so " + show(frac(w, 36)) + "." };
}
/* ---------- Patterns ---------- */
export interface PatternTask { seq: number[]; answer: number; rule: string }
export function genPattern(rng: Rng, level: Level): PatternTask {
  const kind = level === 1 ? "add" : level === 2 ? pick(rng, ["add", "mul", "square", "alt"] as const) : pick(rng, ["mul", "square", "alt", "fib", "twostep"] as const);
  if (kind === "add") { const a = int(rng, 1, 30), d = pick(rng, [2, 3, 4, 5, 6, 7, 9, 11, -3, -4]) * (level === 1 ? 1 : 1); const seq = Array.from({ length: 5 }, (_, i) => a + d * i + (d < 0 ? 60 : 0)); return { seq, answer: seq[4] + d, rule: (d > 0 ? "Add " + d : "Subtract " + -d) + " each time." }; }
  if (kind === "mul") { const a = int(rng, 1, 5), r = pick(rng, [2, 3]); const seq = Array.from({ length: 5 }, (_, i) => a * r ** i); return { seq, answer: seq[4] * r, rule: "Multiply by " + r + " each time." }; }
  if (kind === "square") { const s = int(rng, 1, 5); const seq = Array.from({ length: 5 }, (_, i) => (s + i) ** 2); return { seq, answer: (s + 5) ** 2, rule: "Square numbers: " + s + "², " + (s + 1) + "², and so on. The gaps grow by 2 each time." }; }
  if (kind === "alt") { const a = int(rng, 5, 20), p = int(rng, 3, 9), q = int(rng, 1, p - 1); const seq = [a]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + (i % 2 ? p : -q)); return { seq: seq.slice(0, 5), answer: seq[5], rule: "Add " + p + ", then take away " + q + ", and repeat." }; }
  if (kind === "fib") { const a = int(rng, 1, 4), b = int(rng, 2, 6); const seq = [a, b]; while (seq.length < 6) seq.push(seq[seq.length - 1] + seq[seq.length - 2]); return { seq: seq.slice(0, 5), answer: seq[5], rule: "Each number is the sum of the two before it." }; }
  const a = int(rng, 1, 5); const seq = [a]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] * 2 + 1); return { seq: seq.slice(0, 5), answer: seq[5], rule: "Double, then add 1." };
}
