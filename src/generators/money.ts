import { Rng, Level, int, pick } from "../lib/rng";
import { money } from "../lib/time";

/** Weeks needed to reach a goal (all values in cents). Parent matching doubles each week's saving. */
export function weeksToGoal(goal: number, saved: number, weekly: number, match = false): number {
  const left = goal - saved;
  if (left <= 0) return 0;
  const perWeek = weekly * (match ? 2 : 1);
  if (perWeek <= 0) return Infinity;
  return Math.ceil(left / perWeek);
}
export function projection(weeks: number, saved: number, weekly: number, match: boolean): { week: number; balance: number }[] {
  const out = [];
  for (let w = 0; w <= weeks; w++) out.push({ week: w, balance: saved + w * weekly * (match ? 2 : 1) });
  return out;
}
export interface MoneyQ { text: string; answer: number; unit: "cents" | "weeks"; explain: string[] }
const GOALS = ["new sketchbook and pens", "a concert ticket", "a pair of sneakers", "a pet bed for the dog", "a craft kit", "a book series", "a scooter"];
export function genMoneyQ(rng: Rng, level: Level): MoneyQ {
  const kind = pick(rng, ["weeks", "after", "jobs", "left"] as const);
  if (kind === "weeks") {
    const weekly = int(rng, level === 1 ? 2 : 3, level === 3 ? 25 : 12) * 100;
    const goal = int(rng, 4, level === 1 ? 10 : 30) * 1000 + (level === 3 ? int(rng, 0, 3) * 250 : 0);
    const match = level === 3 && rng() < 0.5;
    const w = weeksToGoal(goal, 0, weekly, match);
    return { text: "You want " + pick(rng, GOALS) + " for " + money(goal) + ". You save " + money(weekly) + " a week" + (match ? " and a parent matches every dollar you save" : "") + ". How many weeks until you can buy it?", answer: w, unit: "weeks",
      explain: [(match ? "With matching you add " + money(weekly * 2) + " a week. " : "") + money(goal) + " ÷ " + money(weekly * (match ? 2 : 1)) + " = " + (goal / (weekly * (match ? 2 : 1))).toFixed(2).replace(/\.00$/, "") + ".", Number.isInteger(goal / (weekly * (match ? 2 : 1))) ? "That is exactly " + w + " weeks." : "You cannot buy it part-way through a week, so round up to " + w + " weeks."] };
  }
  if (kind === "after") {
    const weekly = int(rng, 2, 15) * 100 + (level === 3 ? 50 : 0), weeks = int(rng, 3, level === 1 ? 6 : 12), start = level === 1 ? 0 : int(rng, 0, 8) * 500;
    return { text: "You have " + money(start) + " saved and add " + money(weekly) + " every week. How much will you have after " + weeks + " weeks?", answer: start + weekly * weeks, unit: "cents",
      explain: [money(weekly) + " × " + weeks + " = " + money(weekly * weeks) + ".", "Add the " + money(start) + " you already have: " + money(start + weekly * weeks) + "."] };
  }
  if (kind === "jobs") {
    const rate = pick(rng, level === 1 ? [500, 1000, 1500] : [1200, 1500, 1800, 2000, 2500]), n = int(rng, 2, level === 1 ? 5 : 9);
    const job = pick(rng, ["dog walks", "pet-sitting visits", "lawn-mowing jobs", "car washes", "plant-watering visits"]);
    const fee = level === 3 ? pick(rng, [200, 300, 500]) : 0;
    const ans = rate * n - fee;
    return { text: "You do " + n + " " + job + " at " + money(rate) + " each" + (fee ? ", then spend " + money(fee) + " on supplies" : "") + ". How much do you earn" + (fee ? " after supplies" : "") + "?", answer: ans, unit: "cents",
      explain: [money(rate) + " × " + n + " = " + money(rate * n) + "."].concat(fee ? ["Take away " + money(fee) + " for supplies: " + money(ans) + "."] : []) };
  }
  const budget = int(rng, 2, 8) * 1000, a = int(rng, 3, 15) * (level === 1 ? 100 : 50), b = int(rng, 3, 15) * (level === 1 ? 100 : 50), c = level === 3 ? int(rng, 2, 9) * 95 : 0;
  if (a + b + c > budget) return genMoneyQ(rng, level);
  return { text: "Your budget for the weekend is " + money(budget) + ". You spend " + money(a) + " on a movie snack" + ", " + money(b) + " on a gift" + (c ? " and " + money(c) + " on stickers" : "") + ". How much is left?", answer: budget - a - b - c, unit: "cents",
    explain: ["Spent: " + [a, b, c].filter(Boolean).map(money).join(" + ") + " = " + money(a + b + c) + ".", money(budget) + " - " + money(a + b + c) + " = " + money(budget - a - b - c) + "."] };
}
