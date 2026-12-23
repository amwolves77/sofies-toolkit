/** Minutes since midnight helpers. All times are whole minutes in [0, 1440). */
export const norm = (m: number) => ((m % 1440) + 1440) % 1440;
export function to12(m: number): string {
  m = norm(m);
  const h = Math.floor(m / 60), min = m % 60;
  const ap = h < 12 ? "am" : "pm";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return h12 + ":" + String(min).padStart(2, "0") + " " + ap;
}
export function to24(m: number): string {
  m = norm(m);
  return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
}
export function clockFace(m: number): string {
  m = norm(m) % 720;
  const h = Math.floor(m / 60), min = m % 60;
  return (h === 0 ? 12 : h) + ":" + String(min).padStart(2, "0");
}
export function duration(mins: number): string {
  const h = Math.floor(Math.abs(mins) / 60), m = Math.abs(mins) % 60;
  if (h === 0) return m + " min";
  if (m === 0) return h + (h === 1 ? " hour" : " hours");
  return h + " h " + m + " min";
}
/** minutes from a to b going forward (same day or next day) */
export const elapsed = (a: number, b: number) => norm(b - a);
/** Angles in degrees, clockwise from 12 */
export const minuteAngle = (m: number) => (norm(m) % 60) * 6;
export const hourAngle = (m: number) => ((norm(m) % 720) / 720) * 360;
export function money(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  return sign + "$" + (Math.abs(cents) / 100).toFixed(2);
}
/** Australian cash rounding to nearest 5 cents (1,2 down; 3,4 up; 6,7 down; 8,9 up) */
export function cashRound(cents: number): number { return Math.round(cents / 5) * 5; }
