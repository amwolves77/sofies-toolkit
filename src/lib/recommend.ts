import { SKILL_AREAS } from "../content/skills";
import { EXERCISES } from "../content/exercises";
import type { AppData, Attempt } from "./store";
import type { Level } from "./rng";

export interface Rec { id: string; score: number; reasons: string[] }
export interface Recs { exercises: Rec[]; levelTips: { id: string; tip: string; suggest: Level }[]; moodTip?: string; strategySkills: string[] }

const W = { practise: 3, difficult: 2, sometimes: 1, easy: 0, na: 0 } as const;

/** Accuracy on the last n first-try answers for an exercise at a level. */
export function recentAccuracy(attempts: Attempt[], ex: string, level?: Level, n = 6): { acc: number; count: number } {
  const xs = attempts.filter((a) => a.ex === ex && (level === undefined || a.level === level)).slice(-n);
  if (!xs.length) return { acc: 0, count: 0 };
  return { acc: xs.filter((a) => a.correct).length / xs.length, count: xs.length };
}

/** Transparent, rule-based recommendations. Never infers any condition. */
export function recommend(d: AppData, mood?: string, now = Date.now()): Recs {
  const score: Record<string, Rec> = {};
  const add = (id: string, s: number, why: string) => {
    if (!score[id]) score[id] = { id, score: 0, reasons: [] };
    score[id].score += s;
    if (why && !score[id].reasons.includes(why)) score[id].reasons.push(why);
  };
  const strategySkills = new Set<string>();
  for (const area of SKILL_AREAS) {
    const r = d.ratings[area.id];
    const pri = d.routine.priorities.includes(area.id);
    const w = (r ? W[r] : 0) + (pri ? 3 : 0);
    if (w <= 0) continue;
    strategySkills.add(area.strategySkill);
    area.exercises.forEach((ex, i) => add(ex, w - i * 0.5, pri ? "You chose " + area.name.toLowerCase() + " as a priority." : "You said you would like " + area.name.toLowerCase() + " to feel easier."));
  }
  for (const id of d.favExercises) add(id, 1.5, "It is one of your favourites.");
  const weekAgo = now - 7 * 86400000;
  for (const e of EXERCISES) {
    const tried = d.attempts.some((a) => a.ex === e.id);
    if (!tried) add(e.id, 0.6, "You have not tried it yet.");
    else if (!d.attempts.some((a) => a.ex === e.id && a.ts > weekAgo)) add(e.id, 0.4, "You have not practised it this week.");
  }
  if (mood === "frustrated" || mood === "unsure") {
    for (const id of ["numberline", "estimate", "games", "fractions"]) add(id, 0.8, mood === "frustrated" ? "It is visual and low pressure." : "It is a gentle place to start.");
  }
  const levelTips: Recs["levelTips"] = [];
  for (const e of EXERCISES) {
    const lv = (d.levels[e.id] || 1) as Level;
    const { acc, count } = recentAccuracy(d.attempts, e.id, lv);
    if (count >= 5 && acc >= 0.9 && lv < 3) levelTips.push({ id: e.id, tip: "You have found " + e.name + " easy lately. Want to try a higher level?", suggest: (lv + 1) as Level });
    if (count >= 5 && acc < 0.4 && lv > 1) levelTips.push({ id: e.id, tip: e.name + " has been tricky at this level. A gentler level with hints on might feel better.", suggest: (lv - 1) as Level });
  }
  const moodTip = mood === "frustrated" ? "Frustration is normal. Try a gentle level with hints and visual aids on, pick something visual, or take a break. A break counts too."
    : mood === "unsure" ? "Start with something short and familiar. Hints are always there if you want them."
    : mood === "not today" ? "That is completely fine. Maybe read a story or try a real-life challenge later, or just rest."
    : mood === "confident" ? "Nice. You could try the Stretch level of something you like."
    : mood === "curious" ? "Great day to explore a lesson in Understand My Brain or an exercise you have not tried." : undefined;
  const exercises = Object.values(score).sort((a, b) => b.score - a.score);
  return { exercises, levelTips, moodTip, strategySkills: [...strategySkills] };
}
