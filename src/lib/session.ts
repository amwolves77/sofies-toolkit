import { Rng, pick, shuffle } from "./rng";
import type { AppData } from "./store";
import { recommend } from "./recommend";
import { CHALLENGES } from "../content/challenges";
import { STRATEGIES } from "../content/strategies";
import { pickToolChallenge, MATHS_TOOLS } from "../content/tools";

export const FOCUS: Record<string, { label: string; exercises: string[] }> = {
  numbers: { label: "Number sense and mental maths", exercises: ["numberline", "numbersense", "mental", "multiply"] },
  time: { label: "Time, clocks and estimation", exercises: ["clock", "timedetective", "estimate"] },
  practical: { label: "Practical maths: money or cooking", exercises: ["shopping", "money", "kitchen", "fractions"] },
  games: { label: "Games, puzzles or a real-life challenge", exercises: ["games", "directions", "map", "planner"] },
  mine: { label: "My priorities", exercises: [] },
};
export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export interface SessionItem { kind: "exercise" | "strategy" | "challenge" | "tool"; id: string; questions?: number; why: string }
export interface SessionPlan { length: number; focus: string; items: SessionItem[] }

export function focusFor(d: AppData, date = new Date()): string {
  const key = String(date.getDay());
  return d.routine.focus[key] || (d.routine.priorities.length ? "mine" : "numbers");
}
/** Builds a guided session: Quick 5 min = 1 exercise, Regular 10 = 2, Extended 15 = 3, plus a strategy and (extended or offline) a real-life challenge. */
export function buildSession(d: AppData, length: 5 | 10 | 15, rng: Rng, focusKey?: string, mood?: string, tools?: boolean): SessionPlan {
  const focus = focusKey || focusFor(d);
  const recs = recommend(d, mood).exercises.map((r) => r.id);
  const pool = focus === "mine" || !FOCUS[focus] ? recs : FOCUS[focus].exercises;
  const ranked = [...pool].sort((a, b) => (recs.indexOf(a) === -1 ? 99 : recs.indexOf(a)) - (recs.indexOf(b) === -1 ? 99 : recs.indexOf(b)));
  const n = length === 5 ? 1 : length === 10 ? 2 : 3;
  const chosen: string[] = [];
  const top = ranked.slice(0, Math.min(ranked.length, n + 1));
  for (const id of shuffle(rng, top)) if (chosen.length < n && !chosen.includes(id)) chosen.push(id);
  for (const id of recs) if (chosen.length < n && !chosen.includes(id)) chosen.push(id);
  const items: SessionItem[] = chosen.map((id) => ({ kind: "exercise", id, questions: length === 5 ? 5 : 4, why: FOCUS[focus] ? "Today's focus: " + FOCUS[focus].label.toLowerCase() + "." : "Picked from your priorities." }));
  const r = recommend(d, mood);
  const stratPool = STRATEGIES.filter((s) => !r.strategySkills.length || r.strategySkills.includes(s.skill));
  items.push({ kind: "strategy", id: pick(rng, stratPool.length ? stratPool : STRATEGIES).id, why: "A strategy to try this week." });
  if (length === 15 || (d.routine.offline && focus === "games")) {
    const done = new Set(d.challengesDone.map((c) => c.id));
    const fresh = CHALLENGES.filter((c) => !done.has(c.id));
    items.push({ kind: "challenge", id: pick(rng, fresh.length ? fresh : CHALLENGES).id, why: "Something to try away from the screen." });
  }
  const useTools = tools ?? d.routine.tools !== false;
  if (useTools) {
    const doneIds = (d.toolChallengesDone || []).map((x) => x.id);
    const t = pickToolChallenge(focus, doneIds, rng, d.routine.toolIds);
    if (t) {
      const item: SessionItem = { kind: "tool", id: t.id, why: "A guided challenge with a visual maths tool, so you know exactly what to practise." };
      const at = items.findIndex((x) => x.kind === "strategy");
      items.splice(at === -1 ? items.length : at, 0, item);
    }
  }
  return { length, focus, items };
}
export function replaceItem(plan: SessionPlan, index: number, d: AppData, rng: Rng): SessionPlan {
  const used = plan.items.map((i) => i.id);
  const it = plan.items[index];
  let id = it.id;
  if (it.kind === "exercise") { const opts = recommend(d).exercises.map((x) => x.id).filter((x) => !used.includes(x)); id = opts.length ? pick(rng, opts.slice(0, 6)) : id; }
  if (it.kind === "strategy") id = pick(rng, STRATEGIES.filter((s) => !used.includes(s.id))).id;
  if (it.kind === "challenge") id = pick(rng, CHALLENGES.filter((c) => !used.includes(c.id))).id;
  if (it.kind === "tool") { const t = pickToolChallenge(plan.focus, [...used, ...(d.toolChallengesDone || []).map((x) => x.id)], rng, d.routine.toolIds) || pickToolChallenge(plan.focus, used, rng, d.routine.toolIds); if (t) id = t.id; }
  const items = [...plan.items]; items[index] = { ...it, id, why: "Swapped in for you." };
  return { ...plan, items };
}
