import { Rng, Level, int, pick } from "../lib/rng";
import { norm, to12, to24, clockFace, duration } from "../lib/time";

export function words(m: number): string {
  m = norm(m) % 720;
  const h = Math.floor(m / 60) || 12, min = m % 60;
  const next = (h % 12) + 1;
  if (min === 0) return h + " o'clock";
  if (min === 15) return "quarter past " + h;
  if (min === 30) return "half past " + h;
  if (min === 45) return "quarter to " + next;
  if (min < 30) return min + " minutes past " + h;
  return (60 - min) + " minutes to " + next;
}
/** A clock-face time (0..719 minutes). */
export function genClockTime(rng: Rng, level: Level): number {
  const h = int(rng, 0, 11);
  const m = level === 1 ? pick(rng, [0, 15, 30, 45]) : level === 2 ? int(rng, 0, 11) * 5 : int(rng, 0, 59);
  return h * 60 + m;
}
export interface SetTask { target: number; prompt: string; snap: number }
export function genSetTime(rng: Rng, level: Level): SetTask {
  const target = genClockTime(rng, level);
  const prompt = level === 1 || rng() < 0.4 ? words(target) : clockFace(target);
  return { target, prompt, snap: level === 3 ? 1 : 5 };
}
/** Clock positions match regardless of am or pm. */
export const sameOnFace = (a: number, b: number) => norm(a) % 720 === norm(b) % 720;

export interface ConvertTask { minutes: number; from: "24" | "12"; prompt: string; answer: string; accepted: string[] }
export function gen24h(rng: Rng, level: Level): ConvertTask {
  const h = level === 1 ? int(rng, 13, 22) : int(rng, 0, 23);
  const m = level === 1 ? pick(rng, [0, 30]) : level === 2 ? int(rng, 0, 11) * 5 : int(rng, 0, 59);
  const minutes = h * 60 + m;
  const from = level === 1 || rng() < 0.5 ? "24" : "12";
  if (from === "24") {
    const ans = to12(minutes);
    return { minutes, from, prompt: "What is " + to24(minutes) + " in 12-hour time?", answer: ans, accepted: [ans, ans.replace(" ", ""), ans.replace(/^(\d+):00 /, "$1 ").trim()] };
  }
  const ans = to24(minutes);
  return { minutes, from, prompt: "What is " + to12(minutes) + " in 24-hour time?", answer: ans, accepted: [ans, ans.replace(":", "")] };
}
export function normaliseTimeInput(s: string): string {
  return s.toLowerCase().replace(/\s+/g, "").replace(/\./g, ":").replace(/a\.?m\.?$/, "am").replace(/p\.?m\.?$/, "pm");
}
export function checkConvert(t: ConvertTask, input: string): boolean {
  const v = normaliseTimeInput(input);
  return t.accepted.some((a) => normaliseTimeInput(a) === v);
}

export interface Scenario { kind: "leave" | "finish" | "until" | "ready"; text: string; answerType: "time" | "duration"; answer: number; given: number; explain: string[] }
const EVENTS = [
  { name: "Horse riding", verb: "starts", range: [15 * 60, 17 * 60 + 30] },
  { name: "Netball training", verb: "starts", range: [16 * 60, 18 * 60] },
  { name: "Your dentist appointment", verb: "is", range: [9 * 60, 16 * 60] },
  { name: "The movie", verb: "starts", range: [10 * 60, 19 * 60] },
  { name: "Swimming lessons", verb: "start", range: [7 * 60, 17 * 60] },
  { name: "Piano lesson", verb: "starts", range: [15 * 60 + 30, 18 * 60] },
  { name: "Your friend's party", verb: "starts", range: [11 * 60, 15 * 60] },
  { name: "The bus to the city", verb: "leaves", range: [7 * 60, 9 * 60] },
];
const TASKS = [
  { name: "a dog walk", range: [20, 45] }, { name: "homework", range: [25, 70] }, { name: "baking a cake", range: [45, 95] },
  { name: "a board game", range: [30, 80] }, { name: "a drawing", range: [20, 60] }, { name: "a bike ride", range: [30, 90] },
];
function step(level: Level) { return level === 1 ? 15 : 5; }
function roundTo(n: number, s: number) { return Math.round(n / s) * s; }

export function genScenario(rng: Rng, level: Level): Scenario {
  const s = step(level);
  const kind = pick(rng, ["leave", "finish", "until", "ready"] as const);
  const fmtT = (m: number) => (level === 3 && rng() < 0.4 ? to24(m) : to12(m));
  if (kind === "leave" || kind === "ready") {
    const ev = kind === "ready" ? { name: "School", verb: "starts", range: [8 * 60 + 15, 8 * 60 + 45] } : pick(rng, EVENTS);
    const start = roundTo(int(rng, ev.range[0], ev.range[1]), s);
    const need = kind === "ready" ? roundTo(int(rng, 30, level === 3 ? 95 : 60), s) : roundTo(int(rng, 15, level === 1 ? 45 : level === 2 ? 55 : 85), s) || s;
    const answer = norm(start - need);
    const text = kind === "ready"
      ? ev.name + " starts at " + fmtT(start) + ". You need " + duration(need) + " to get ready and travel. When should you start?"
      : ev.name + " " + ev.verb + " at " + fmtT(start) + ". It takes " + duration(need) + " to get there. When should you leave?";
    return { kind, text, answerType: "time", answer, given: start, explain: ["Work backwards from " + to12(start) + ".", "Take away " + duration(need) + ".", "You should leave by " + to12(answer) + "."] };
  }
  if (kind === "finish") {
    const t = pick(rng, TASKS);
    const start = roundTo(int(rng, 9 * 60, 17 * 60), s);
    const d = roundTo(int(rng, t.range[0], t.range[1]), s) || s;
    const answer = norm(start + d);
    return { kind, text: "You start " + t.name + " at " + fmtT(start) + ". It takes about " + duration(d) + ". What time will you finish?", answerType: "time", answer, given: start,
      explain: ["Start at " + to12(start) + ".", "Count on " + duration(d) + ", jumping to the next full hour if it helps.", "You finish at " + to12(answer) + "."] };
  }
  const ev = pick(rng, EVENTS);
  const start = roundTo(int(rng, ev.range[0], ev.range[1]), s);
  const gap = roundTo(int(rng, 10, level === 1 ? 60 : level === 2 ? 95 : 170), s) || s;
  const now = norm(start - gap);
  const toHour = (60 - (now % 60)) % 60;
  return { kind, text: "It is " + fmtT(now) + ". " + ev.name + " " + ev.verb + " at " + fmtT(start) + ". How many minutes away is that?", answerType: "duration", answer: gap, given: now,
    explain: toHour > 0 && toHour < gap ? ["From " + to12(now) + " to " + to12(now + toHour) + " is " + toHour + " min.", "Then to " + to12(start) + " is another " + (gap - toHour) + " min.", "Altogether " + gap + " minutes."] : ["Count on from " + to12(now) + " to " + to12(start) + ".", "That is " + gap + " minutes."] };
}
