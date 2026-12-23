import { Rng, Level, int, pick } from "../lib/rng";
import { Frac, frac, mul, showMixed, toNum } from "../lib/fraction";

export type KUnit = "cup" | "tbsp" | "tsp" | "g" | "mL" | "egg";
export interface Ingredient { name: string; qty: Frac; unit: KUnit }
export interface Recipe { name: string; serves: number; ingredients: Ingredient[]; steps: { name: string; mins: number }[] }
const f = frac;
export const RECIPES: Recipe[] = [
  { name: "Fluffy pancakes", serves: 4, ingredients: [{ name: "Self-raising flour", qty: f(3, 2), unit: "cup" }, { name: "Milk", qty: f(5, 4), unit: "cup" }, { name: "Eggs", qty: f(1), unit: "egg" }, { name: "Sugar", qty: f(2), unit: "tbsp" }, { name: "Vanilla", qty: f(1), unit: "tsp" }], steps: [{ name: "Mix the batter", mins: 10 }, { name: "Rest the batter", mins: 5 }, { name: "Cook the pancakes", mins: 20 }] },
  { name: "Banana bread", serves: 8, ingredients: [{ name: "Plain flour", qty: f(2), unit: "cup" }, { name: "Mashed banana", qty: f(3, 2), unit: "cup" }, { name: "Brown sugar", qty: f(2, 3), unit: "cup" }, { name: "Eggs", qty: f(2), unit: "egg" }, { name: "Butter", qty: f(125), unit: "g" }, { name: "Baking powder", qty: f(2), unit: "tsp" }], steps: [{ name: "Mash and mix", mins: 15 }, { name: "Bake", mins: 55 }, { name: "Cool", mins: 20 }] },
  { name: "Choc-chip cookies", serves: 12, ingredients: [{ name: "Butter", qty: f(125), unit: "g" }, { name: "Brown sugar", qty: f(1, 2), unit: "cup" }, { name: "Plain flour", qty: f(3, 2), unit: "cup" }, { name: "Choc chips", qty: f(3, 4), unit: "cup" }, { name: "Eggs", qty: f(1), unit: "egg" }, { name: "Vanilla", qty: f(1, 2), unit: "tsp" }], steps: [{ name: "Cream butter and sugar", mins: 10 }, { name: "Mix in the rest", mins: 5 }, { name: "Bake", mins: 12 }, { name: "Cool", mins: 10 }] },
  { name: "Fruit smoothie", serves: 2, ingredients: [{ name: "Milk", qty: f(1), unit: "cup" }, { name: "Frozen berries", qty: f(3, 4), unit: "cup" }, { name: "Banana", qty: f(1), unit: "egg" }, { name: "Honey", qty: f(1), unit: "tbsp" }, { name: "Yoghurt", qty: f(100), unit: "g" }], steps: [{ name: "Chop and measure", mins: 5 }, { name: "Blend", mins: 2 }] },
  { name: "Pasta bake", serves: 4, ingredients: [{ name: "Pasta", qty: f(400), unit: "g" }, { name: "Pasta sauce", qty: f(500), unit: "mL" }, { name: "Grated cheese", qty: f(3, 4), unit: "cup" }, { name: "Olive oil", qty: f(1), unit: "tbsp" }, { name: "Dried herbs", qty: f(1, 2), unit: "tsp" }], steps: [{ name: "Boil the pasta", mins: 12 }, { name: "Mix with sauce", mins: 5 }, { name: "Bake", mins: 20 }] },
  { name: "Muffins", serves: 12, ingredients: [{ name: "Self-raising flour", qty: f(5, 2), unit: "cup" }, { name: "Milk", qty: f(1), unit: "cup" }, { name: "Sugar", qty: f(2, 3), unit: "cup" }, { name: "Eggs", qty: f(2), unit: "egg" }, { name: "Oil", qty: f(1, 3), unit: "cup" }, { name: "Blueberries", qty: f(1), unit: "cup" }], steps: [{ name: "Mix dry and wet", mins: 10 }, { name: "Fill the tray", mins: 5 }, { name: "Bake", mins: 22 }] },
];
export function unitLabel(u: KUnit, q: Frac, name = ""): string {
  const one = toNum(q) <= 1;
  if (u === "egg") return name.toLowerCase().includes("banana") ? (one ? "banana" : "bananas") : (one ? "egg" : "eggs");
  if (u === "cup") return one ? "cup" : "cups";
  return u;
}
/** Australian metric measures: 1 cup = 250 mL, 1 tablespoon = 20 mL, 1 teaspoon = 5 mL. */
export const ML_PER: Record<"cup" | "tbsp" | "tsp", number> = { cup: 250, tbsp: 20, tsp: 5 };

export interface KitchenTask { kind: "double" | "halve" | "serves" | "convert" | "time"; recipe: Recipe; ingredient?: Ingredient; factor: Frac; question: string; answer: Frac; unit: string; explain: string[] }
export function genKitchen(rng: Rng, level: Level): KitchenTask {
  const recipe = pick(rng, RECIPES);
  const kinds = level === 1 ? (["double", "halve"] as const) : level === 2 ? (["double", "halve", "serves", "time"] as const) : (["serves", "convert", "time"] as const);
  const kind = pick(rng, kinds);
  if (kind === "time") {
    const total = recipe.steps.reduce((s, x) => s + x.mins, 0);
    return { kind, recipe, factor: f(1), question: "How many minutes does the whole " + recipe.name.toLowerCase() + " recipe take, from start to finish?", answer: f(total), unit: "minutes",
      explain: [recipe.steps.map((s) => s.name + " " + s.mins).join(" + ") + " = " + total + " minutes."] };
  }
  const measurable = recipe.ingredients.filter((i) => (kind === "convert" ? ["cup", "tbsp", "tsp"].includes(i.unit) : true));
  const ingredient = pick(rng, measurable);
  if (kind === "convert") {
    const ml = toNum(ingredient.qty) * ML_PER[ingredient.unit as "cup" | "tbsp" | "tsp"];
    return { kind, recipe, ingredient, factor: f(1), question: "The recipe needs " + showMixed(ingredient.qty) + " " + unitLabel(ingredient.unit, ingredient.qty) + " of " + ingredient.name.toLowerCase() + ". How many millilitres is that? (Australian measures: 1 cup = 250 mL, 1 tablespoon = 20 mL, 1 teaspoon = 5 mL.)", answer: frac(Math.round(ml * 1000), 1000), unit: "mL",
      explain: [showMixed(ingredient.qty) + " × " + ML_PER[ingredient.unit as "cup"] + " mL = " + Math.round(ml * 100) / 100 + " mL."] };
  }
  let factor: Frac, label: string, newServes: number;
  if (kind === "double") { factor = f(2); newServes = recipe.serves * 2; label = "double the recipe"; }
  else if (kind === "halve") { factor = f(1, 2); newServes = recipe.serves / 2; label = "halve the recipe"; }
  else {
    const options = [2, 3, 4, 6, 8, 10, 12, 16, 18].filter((n) => n !== recipe.serves && (n * 4) % recipe.serves === 0);
    newServes = pick(rng, options.length ? options : [recipe.serves * 2]);
    factor = f(newServes, recipe.serves); label = "make it for " + newServes + " people instead of " + recipe.serves;
  }
  const answer = mul(ingredient.qty, factor);
  return { kind, recipe, ingredient, factor, question: "The recipe uses " + showMixed(ingredient.qty) + " " + unitLabel(ingredient.unit, ingredient.qty, ingredient.name) + " of " + ingredient.name.toLowerCase() + ". You want to " + label + ". How much do you need?", answer, unit: unitLabel(ingredient.unit, answer, ingredient.name),
    explain: ["Multiply by " + showMixed(factor) + (kind === "serves" ? " (that is " + newServes + " ÷ " + recipe.serves + ")" : "") + ".", showMixed(ingredient.qty) + " × " + showMixed(factor) + " = " + showMixed(answer) + "."] };
}
