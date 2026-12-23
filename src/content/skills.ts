export const STRENGTHS = ["Creativity", "Writing", "Reading", "Problem-solving", "Understanding complex ideas", "Art", "Communication", "Science", "Mathematics", "Caring for animals", "Memory", "Curiosity", "Organisation"];
export type Rating = "easy" | "sometimes" | "difficult" | "practise" | "na";
export const RATINGS: { id: Rating; label: string }[] = [
  { id: "easy", label: "I find this easy" }, { id: "sometimes", label: "Sometimes I struggle" }, { id: "difficult", label: "I find this quite difficult" },
  { id: "practise", label: "I would like to practise this" }, { id: "na", label: "Not relevant to me" },
];
export interface SkillArea { id: string; name: string; exercises: string[]; strategySkill: string; challengeCats: string[] }
export const SKILL_AREAS: SkillArea[] = [
  { id: "mental", name: "Mental arithmetic", exercises: ["mental", "numbersense", "games"], strategySkill: "mental", challengeCats: ["supermarket", "family"] },
  { id: "times", name: "Multiplication facts", exercises: ["multiply", "games"], strategySkill: "mental", challengeCats: ["home"] },
  { id: "estimating", name: "Estimating quantities", exercises: ["estimate", "numberline", "numbersense"], strategySkill: "mental", challengeCats: ["kitchen", "home"] },
  { id: "fractions", name: "Understanding fractions", exercises: ["fractions", "kitchen", "numberline"], strategySkill: "fractions", challengeCats: ["kitchen"] },
  { id: "clocks", name: "Reading analogue clocks", exercises: ["clock"], strategySkill: "time", challengeCats: ["home", "family"] },
  { id: "elapsed", name: "Calculating elapsed time", exercises: ["clock", "timedetective", "map"], strategySkill: "time", challengeCats: ["travelling"] },
  { id: "duration", name: "Estimating how long activities take", exercises: ["timedetective", "planner", "estimate"], strategySkill: "time", challengeCats: ["home", "projects"] },
  { id: "instructions", name: "Remembering multiple instructions", exercises: ["directions", "planner"], strategySkill: "memory", challengeCats: ["home", "kitchen"] },
  { id: "money", name: "Working with money", exercises: ["shopping", "money", "estimate"], strategySkill: "money", challengeCats: ["money", "supermarket"] },
  { id: "change", name: "Calculating change", exercises: ["shopping", "mental"], strategySkill: "money", challengeCats: ["supermarket"] },
  { id: "discounts", name: "Understanding discounts", exercises: ["shopping", "fractions"], strategySkill: "money", challengeCats: ["supermarket", "money"] },
  { id: "leftright", name: "Distinguishing left and right", exercises: ["directions"], strategySkill: "directions", challengeCats: ["travelling"] },
  { id: "following", name: "Following directions", exercises: ["directions", "map"], strategySkill: "directions", challengeCats: ["travelling"] },
  { id: "maps", name: "Reading maps", exercises: ["map", "directions"], strategySkill: "directions", challengeCats: ["travelling"] },
  { id: "planning", name: "Planning activities", exercises: ["planner", "timedetective"], strategySkill: "planning", challengeCats: ["projects", "family"] },
];
export const skillById = (id: string) => SKILL_AREAS.find((s) => s.id === id);
