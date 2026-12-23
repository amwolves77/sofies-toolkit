import type { AppData } from "./store";
import { EXERCISES } from "../content/exercises";
import { ACHIEVEMENTS } from "../content/achievements";
import { SKILL_AREAS } from "../content/skills";

export function dayKey(ts: number): string { const d = new Date(ts); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
export function activeDays(d: AppData): Set<string> {
  const s = new Set<string>();
  d.attempts.forEach((a) => s.add(dayKey(a.ts)));
  d.sessions.forEach((x) => s.add(dayKey(x.ts)));
  d.challengesDone.forEach((x) => s.add(dayKey(x.ts)));
  (d.toolChallengesDone || []).forEach((x) => s.add(dayKey(x.ts)));
  return s;
}
export function unlocked(d: AppData): Set<string> {
  const u = new Set<string>();
  const tried = new Set(d.attempts.map((a) => a.ex));
  if (tried.size >= 1) u.add("first-step");
  if (tried.size >= 5) u.add("explorer");
  if (EXERCISES.every((e) => tried.has(e.id))) u.add("lab-tour");
  if (d.favStrategies.length) u.add("strategy-found");
  if (d.myStrategies.length) u.add("own-strategy");
  if (d.challengesDone.length >= 1) u.add("real-life");
  if (new Set(d.challengesDone.map((c) => c.id)).size >= 5) u.add("real-life-5");
  const done = d.sessions.filter((s) => s.completed).length;
  if (done >= 1) u.add("session-1");
  if (done >= 8) u.add("session-8");
  const hard = SKILL_AREAS.filter((s) => d.ratings[s.id] === "difficult").flatMap((s) => s.exercises);
  if (d.attempts.some((a) => hard.includes(a.ex))) u.add("brave");
  if (d.events.includes("another-way")) u.add("another-way");
  if (d.attempts.some((a) => a.level === 3)) u.add("stretch");
  if (d.lessonsRead.length >= 3) u.add("reader");
  if (d.journal.length) u.add("reflector");
  if (d.strengths.length + d.customStrengths.length > 0 && Object.keys(d.ratings).length > 0) u.add("self-aware");
  if (d.timeLogs.length >= 5) u.add("time-detective");
  if (d.questions.selected.length + d.questions.custom.length > 0) u.add("questions-ready");
  return u;
}
export const ACH = ACHIEVEMENTS;
/** Accuracy by exercise: earliest attempts versus most recent attempts (first tries only). */
export function earlyVsRecent(d: AppData, ex: string, n = 5): { early: number | null; recent: number | null; count: number } {
  const xs = d.attempts.filter((a) => a.ex === ex);
  if (xs.length < 2) return { early: null, recent: null, count: xs.length };
  const k = Math.min(n, Math.floor(xs.length / 2));
  const acc = (arr: typeof xs) => Math.round((arr.filter((a) => a.correct).length / arr.length) * 100);
  return { early: acc(xs.slice(0, k)), recent: acc(xs.slice(-k)), count: xs.length };
}
/** Time Detective summary: average difference (actual minus predicted) in minutes and as a percentage. */
export function timeStats(logs: { predicted: number; actual: number; activity: string }[]) {
  if (!logs.length) return null;
  const diffs = logs.map((l) => l.actual - l.predicted);
  const avg = diffs.reduce((a, b) => a + b, 0) / logs.length;
  const pct = logs.reduce((a, l) => a + (l.predicted ? Math.abs(l.actual - l.predicted) / l.predicted : 0), 0) / logs.length * 100;
  const within = logs.filter((l) => Math.abs(l.actual - l.predicted) <= Math.max(2, l.predicted * 0.2)).length;
  return { avg: Math.round(avg * 10) / 10, avgPct: Math.round(pct), within, count: logs.length };
}
