import { Rng, Level, int, pick } from "../lib/rng";

export function factorPairs(n: number, maxSide: number): [number, number][] {
  const out: [number, number][] = [];
  for (let r = 1; r <= maxSide; r++) if (n % r === 0 && n / r <= maxSide) out.push([r, n / r]);
  return out;
}
export interface BuildTask { target: number; gridMax: number; pairs: [number, number][] }
export function genArrayBuild(rng: Rng, level: Level): BuildTask {
  const gridMax = level === 1 ? 10 : 12;
  for (;;) {
    const target = level === 1 ? int(rng, 6, 40) : level === 2 ? int(rng, 12, 72) : int(rng, 36, 144);
    const pairs = factorPairs(target, gridMax).filter(([r, c]) => r > 1 && c > 1);
    if (pairs.length >= 2) return { target, gridMax, pairs };
  }
}
export const checkArray = (t: BuildTask, r: number, c: number) => r * c === t.target && r <= t.gridMax && c <= t.gridMax;

export interface ReadTask { rows: number; cols: number; product: number; related: string[] }
export function genArrayRead(rng: Rng, level: Level): ReadTask {
  const rows = level === 1 ? pick(rng, [2, 5, 10, 3]) : int(rng, 3, level === 2 ? 9 : 12);
  const cols = level === 1 ? int(rng, 2, 6) : int(rng, 3, level === 2 ? 9 : 12);
  const p = rows * cols;
  return { rows, cols, product: p, related: [cols + " × " + rows + " = " + p, p + " ÷ " + rows + " = " + cols, p + " ÷ " + cols + " = " + rows] };
}

/** Leitner-style spaced repetition. Box 1 to 5. No timers, a miss just moves the fact back to box 1. */
export const BOX_DAYS = [0, 0, 1, 3, 7, 14];
export interface FactCard { a: number; b: number; box: number; due: number }
export function review(card: FactCard, correct: boolean, now: number): FactCard {
  const box = correct ? Math.min(5, card.box + 1) : 1;
  return { ...card, box, due: now + BOX_DAYS[box] * 86400000 };
}
export function dueCards(cards: FactCard[], now: number): FactCard[] {
  return cards.filter((c) => c.due <= now).sort((x, y) => x.box - y.box || x.due - y.due);
}
