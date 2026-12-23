export interface Frac { n: number; d: number }

export function gcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b);
  while (b) { [a, b] = [b, a % b]; }
  return a || 1;
}
export function lcm(a: number, b: number): number { return Math.abs(a * b) / gcd(a, b); }
export function frac(n: number, d = 1): Frac {
  if (d === 0) throw new Error("zero denominator");
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}
export const add = (a: Frac, b: Frac) => frac(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Frac, b: Frac) => frac(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Frac, b: Frac) => frac(a.n * b.n, a.d * b.d);
export const div = (a: Frac, b: Frac) => frac(a.n * b.d, a.d * b.n);
export const eq = (a: Frac, b: Frac) => a.n * b.d === b.n * a.d;
export const cmp = (a: Frac, b: Frac) => Math.sign(a.n * b.d - b.n * a.d);
export const toNum = (a: Frac) => a.n / a.d;
export function show(a: Frac): string {
  const f = frac(a.n, a.d);
  if (f.d === 1) return String(f.n);
  return f.n + "/" + f.d;
}
/** Mixed-number string such as "1 1/2" */
export function showMixed(a: Frac): string {
  const f = frac(a.n, a.d);
  if (f.d === 1) return String(f.n);
  const whole = Math.trunc(f.n / f.d);
  const rem = Math.abs(f.n % f.d);
  if (whole === 0) return f.n + "/" + f.d;
  return whole + " " + rem + "/" + f.d;
}
/** Parses "3/4", "1 1/2", "0.75", "2" */
export function parseFrac(s: string): Frac | null {
  const t = s.trim();
  let m = t.match(/^(-?\d+)\s+(\d+)\/(\d+)$/);
  if (m) { const w = +m[1], n = +m[2], d = +m[3]; if (!d) return null; return frac(w * d + Math.sign(w || 1) * n, d); }
  m = t.match(/^(-?\d+)\/(\d+)$/);
  if (m) { if (!+m[2]) return null; return frac(+m[1], +m[2]); }
  m = t.match(/^-?\d+(\.\d+)?$/);
  if (m) { const dec = (t.split(".")[1] || "").length; const d = 10 ** dec; return frac(Math.round(parseFloat(t) * d), d); }
  return null;
}
