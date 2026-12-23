import { Rng, Level, int, pick } from "../lib/rng";

export type MentalKind = "addsub" | "muldiv" | "bonds" | "doubles";
export interface Strategy { name: string; lines: string[] }
export interface MentalTask { kind: MentalKind; prompt: string; answer: number; strategies: Strategy[]; visual?: { whole: number; part: number } }

const X = " × ";
function addStrategies(a: number, b: number): Strategy[] {
  const s: Strategy[] = [];
  const k = (10 - (a % 10)) % 10;
  if (k > 0 && k < b) s.push({ name: "Make a ten", lines: [a + " + " + b, "= " + a + " + " + k + " + " + (b - k), "= " + (a + k) + " + " + (b - k), "= " + (a + b)] });
  const bt = b - (b % 10), bo = b % 10;
  if (bt > 0 && bo > 0) s.push({ name: "Split into tens and ones", lines: [a + " + " + b, "= " + a + " + " + bt + " + " + bo, "= " + (a + bt) + " + " + bo, "= " + (a + b)] });
  const r = Math.ceil(b / 10) * 10;
  if (r !== b) s.push({ name: "Round and adjust", lines: [a + " + " + b, "= " + a + " + " + r + " - " + (r - b), "= " + (a + r) + " - " + (r - b), "= " + (a + b)] });
  if (s.length === 0) s.push({ name: "Count on in tens", lines: [a + " + " + b, "count on " + b / 10 + " tens from " + a, "= " + (a + b)] });
  return s;
}
function subStrategies(a: number, b: number): Strategy[] {
  const s: Strategy[] = [];
  const r = Math.ceil(b / 10) * 10;
  if (r !== b && r <= a) s.push({ name: "Round and adjust", lines: [a + " - " + b, "= " + a + " - " + r + " + " + (r - b), "= " + (a - r) + " + " + (r - b), "= " + (a - b)] });
  const bt = b - (b % 10), bo = b % 10;
  if (bt > 0 && bo > 0) s.push({ name: "Split into tens and ones", lines: [a + " - " + b, "= " + a + " - " + bt + " - " + bo, "= " + (a - bt) + " - " + bo, "= " + (a - b)] });
  const up = Math.ceil(b / 10) * 10;
  if (up > b && up < a) s.push({ name: "Count up from the smaller number", lines: [b + " to " + up + " is " + (up - b), up + " to " + a + " is " + (a - up), "so the gap is " + (up - b) + " + " + (a - up), "= " + (a - b)] });
  if (s.length === 0) s.push({ name: "Count back in tens", lines: [a + " - " + b, "count back " + b / 10 + " tens from " + a, "= " + (a - b)] });
  return s;
}
function mulStrategies(a: number, b: number): Strategy[] {
  const s: Strategy[] = [];
  if (b > 10) { const t = b - (b % 10), o = b % 10; if (o > 0) s.push({ name: "Split a factor", lines: [a + X + b, "= " + a + X + t + " + " + a + X + o, "= " + a * t + " + " + a * o, "= " + a * b] }); }
  if (b === 9 || a === 9) { const other = b === 9 ? a : b; s.push({ name: "Times ten, then adjust", lines: [other + X + "9", "= " + other + X + "10 - " + other, "= " + other * 10 + " - " + other, "= " + other * 9] }); }
  if (b % 2 === 0 && b >= 4) s.push({ name: "Double and halve", lines: [a + X + b, "= " + (a * 2) + X + (b / 2), "= " + a * b] });
  if (s.length === 0) s.push({ name: "Use a fact you know", lines: [a + X + b, "= " + a + X + (b - 1) + " + " + a, "= " + a * (b - 1) + " + " + a, "= " + a * b] });
  return s;
}

export function genMental(rng: Rng, level: Level, kind: MentalKind): MentalTask {
  if (kind === "addsub") {
    const isAdd = rng() < 0.55;
    let a: number, b: number;
    if (level === 1) { a = int(rng, 11, 89); b = int(rng, 3, 9); }
    else if (level === 2) { a = int(rng, 23, 89); b = int(rng, 12, 59); }
    else { a = int(rng, 120, 899); b = int(rng, 25, 299); }
    if (!isAdd && b > a) [a, b] = [b, a];
    if (!isAdd && a === b) a += 7;
    return isAdd ? { kind, prompt: a + " + " + b, answer: a + b, strategies: addStrategies(a, b) }
      : { kind, prompt: a + " - " + b, answer: a - b, strategies: subStrategies(a, b) };
  }
  if (kind === "muldiv") {
    let a: number, b: number;
    if (level === 1) { a = pick(rng, [2, 5, 10]); b = int(rng, 2, 10); }
    else if (level === 2) { a = int(rng, 3, 9); b = int(rng, 3, 10); }
    else { a = int(rng, 3, 9); b = int(rng, 12, 29); }
    if (rng() < 0.6) return { kind, prompt: a + X + b, answer: a * b, strategies: mulStrategies(a, b) };
    const p = a * b;
    return { kind, prompt: p + " ÷ " + a, answer: b, strategies: [{ name: "Think multiplication", lines: [p + " ÷ " + a + " asks: " + a + X + "? = " + p, a + X + b + " = " + p, "so " + p + " ÷ " + a + " = " + b] }] };
  }
  if (kind === "bonds") {
    const whole = level === 1 ? 10 : level === 2 ? 100 : 1000;
    const part = level === 1 ? int(rng, 1, 9) : level === 2 ? int(rng, 11, 89) : int(rng, 105, 895);
    const ans = whole - part;
    const lines = level === 1 ? [part + " + ? = 10", "= " + part + " + " + ans] :
      level === 2 ? [part + " + ? = 100", "first jump to the next ten: " + part + " + " + ((10 - (part % 10)) % 10) + " = " + (part + ((10 - (part % 10)) % 10)), "then to 100: " + (100 - part - ((10 - (part % 10)) % 10)) + " more", "so ? = " + ans] :
      [part + " + ? = 1000", "next hundred: " + part + " + " + ((100 - (part % 100)) % 100) + " = " + (part + ((100 - (part % 100)) % 100)), "then to 1000: " + (1000 - part - ((100 - (part % 100)) % 100)) + " more", "so ? = " + ans];
    return { kind, prompt: part + " + ? = " + whole, answer: ans, strategies: [{ name: "Jump to a friendly number", lines }], visual: { whole, part } };
  }
  const doubling = rng() < 0.5;
  let n: number;
  if (level === 1) n = doubling ? int(rng, 6, 49) : int(rng, 3, 49) * 2;
  else if (level === 2) n = doubling ? int(rng, 51, 249) : int(rng, 26, 249) * 2;
  else n = doubling ? int(rng, 251, 999) : int(rng, 251, 999) * 2;
  const tens = n - (n % 10), ones = n % 10;
  if (doubling) return { kind, prompt: "Double " + n, answer: n * 2, strategies: [{ name: "Double the parts", lines: ["double " + tens + " = " + tens * 2, "double " + ones + " = " + ones * 2, tens * 2 + " + " + ones * 2 + " = " + n * 2] }] };
  const ht = tens / 2, ho = ones / 2;
  return { kind, prompt: "Halve " + n, answer: n / 2, strategies: [{ name: "Halve the parts", lines: ["half of " + tens + " = " + ht, "half of " + ones + " = " + ho, ht + " + " + ho + " = " + n / 2] }] };
}
