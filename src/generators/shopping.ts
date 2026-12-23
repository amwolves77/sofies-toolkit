import { Rng, Level, int, pick, shuffle } from "../lib/rng";
import { money, cashRound } from "../lib/time";

export interface Product { id: string; name: string; icon: string; base: number; size?: string }
/** Typical Australian supermarket shelf prices in cents (approximate, for practice only). */
export const PRODUCTS: Product[] = [
  { id: "milk", name: "Milk, 2 L", icon: "Milk", base: 340 },
  { id: "bread", name: "Wholemeal bread", icon: "Wheat", base: 380 },
  { id: "eggs", name: "Free-range eggs, 12", icon: "Egg", base: 690 },
  { id: "bananas", name: "Bananas, 1 kg", icon: "Banana", base: 390 },
  { id: "apples", name: "Apples, 1 kg", icon: "Apple", base: 550 },
  { id: "cheese", name: "Cheese block, 500 g", icon: "Pizza", base: 850 },
  { id: "pasta", name: "Pasta, 500 g", icon: "Soup", base: 180 },
  { id: "sauce", name: "Pasta sauce", icon: "Soup", base: 320 },
  { id: "yoghurt", name: "Greek yoghurt, 1 kg", icon: "IceCreamBowl", base: 500 },
  { id: "cereal", name: "Breakfast cereal", icon: "Wheat", base: 600 },
  { id: "juice", name: "Orange juice, 2 L", icon: "Citrus", base: 550 },
  { id: "choc", name: "Chocolate block", icon: "Candy", base: 550 },
  { id: "biscuits", name: "Biscuits", icon: "Cookie", base: 350 },
  { id: "strawberries", name: "Strawberries, punnet", icon: "Cherry", base: 450 },
  { id: "carrots", name: "Carrots, 1 kg", icon: "Carrot", base: 250 },
  { id: "chicken", name: "Chicken breast, 500 g", icon: "Drumstick", base: 750 },
  { id: "rice", name: "Rice, 1 kg", icon: "Wheat", base: 300 },
  { id: "peas", name: "Frozen peas, 1 kg", icon: "Salad", base: 320 },
  { id: "icecream", name: "Ice cream, 2 L", icon: "IceCreamCone", base: 700 },
  { id: "bars", name: "Muesli bars, 6 pack", icon: "Cookie", base: 450 },
  { id: "popcorn", name: "Popcorn", icon: "Popcorn", base: 350 },
  { id: "grapes", name: "Grapes, 1 kg", icon: "Grape", base: 600 },
  { id: "salad", name: "Salad mix", icon: "Salad", base: 400 },
  { id: "fish", name: "Salmon fillets", icon: "Fish", base: 1200 },
];
export interface ShelfItem extends Product { price: number }
export function priced(rng: Rng, p: Product, level: Level): ShelfItem {
  const wiggle = int(rng, -4, 4) * (level === 1 ? 50 : 10);
  let price = Math.max(100, p.base + wiggle);
  if (level === 1) price = Math.round(price / 50) * 50;
  if (level === 3) price = price - pick(rng, [0, 1, 5, 9, 1]);
  return { ...p, price };
}
export const total = (items: { price: number }[]) => items.reduce((s, i) => s + i.price, 0);

export interface BudgetTask { shelf: ShelfItem[]; count: number; budget: number }
export function genBudget(rng: Rng, level: Level): BudgetTask {
  const count = level === 1 ? 3 : level === 2 ? 5 : 6;
  const budget = level === 1 ? 2000 : level === 2 ? 2500 : 3500;
  for (;;) {
    const shelf = shuffle(rng, PRODUCTS).slice(0, 9).map((p) => priced(rng, p, level));
    const cheapest = [...shelf].sort((a, b) => a.price - b.price).slice(0, count);
    const priciest = [...shelf].sort((a, b) => b.price - a.price).slice(0, count);
    if (total(cheapest) <= budget && total(priciest) > budget) return { shelf, count, budget };
  }
}
export function checkBudget(t: BudgetTask, basket: ShelfItem[]): { ok: boolean; reason: string } {
  const sum = total(basket);
  if (basket.length !== t.count) return { ok: false, reason: "You need exactly " + t.count + " items. You have " + basket.length + "." };
  if (sum > t.budget) return { ok: false, reason: "Your basket comes to " + money(sum) + ", which is " + money(sum - t.budget) + " over the " + money(t.budget) + " budget." };
  return { ok: true, reason: "Your basket comes to " + money(sum) + ", leaving " + money(t.budget - sum) + " of your budget." };
}

export interface ChangeTask { items: ShelfItem[]; paid: number; total: number; rounded: number; answer: number; cash: boolean }
export function genChange(rng: Rng, level: Level): ChangeTask {
  for (;;) {
    const items = shuffle(rng, PRODUCTS).slice(0, level === 1 ? 2 : level === 2 ? 3 : 4).map((p) => priced(rng, p, level));
    const t = total(items);
    const paid = t < 1000 ? 1000 : t < 2000 ? 2000 : t < 5000 ? 5000 : 10000;
    if (level === 1 && t % 50 !== 0) continue;
    const rounded = level === 3 ? cashRound(t) : t;
    if (rounded > paid) continue;
    return { items, paid, total: t, rounded, answer: paid - rounded, cash: level === 3 };
  }
}

export interface DiscountTask { name: string; price: number; pct: number; answer: number; saving: number }
export function genDiscount(rng: Rng, level: Level): DiscountTask {
  const pcts = level === 1 ? [10, 25, 50] : level === 2 ? [15, 20, 30, 40] : [12, 35, 45, 60, 15];
  for (;;) {
    const pct = pick(rng, pcts);
    const price = level === 1 ? int(rng, 4, 40) * 100 : level === 2 ? int(rng, 8, 120) * 50 : int(rng, 30, 300) * 25;
    if ((price * pct) % 100 !== 0) continue;
    const saving = (price * pct) / 100;
    const name = pick(rng, ["Hoodie", "Sketchbook set", "Headphones", "Sneakers", "Board game", "Art markers", "Backpack", "Phone case", "Book", "Water bottle"]);
    return { name, price, pct, saving, answer: price - saving };
  }
}

export interface UnitTask { name: string; unit: "g" | "mL"; a: { size: number; price: number }; b: { size: number; price: number }; better: "a" | "b"; per100: [number, number] }
export function genUnit(rng: Rng, level: Level): UnitTask {
  const opts = [{ name: "Cereal", unit: "g" as const, sizes: [300, 500, 750, 1000] }, { name: "Yoghurt", unit: "g" as const, sizes: [170, 500, 1000] },
    { name: "Orange juice", unit: "mL" as const, sizes: [300, 1000, 2000, 3000] }, { name: "Rice", unit: "g" as const, sizes: [500, 1000, 2000, 5000] }, { name: "Shampoo", unit: "mL" as const, sizes: [250, 400, 900] }];
  for (;;) {
    const o = pick(rng, opts);
    const [sa, sb] = shuffle(rng, o.sizes).slice(0, 2);
    const perA = int(rng, 30, 120), perB = int(rng, 30, 120);
    const pa = Math.round((sa / 100) * perA / 5) * 5, pb = Math.round((sb / 100) * perB / 5) * 5;
    const ua = pa / sa, ub = pb / sb;
    if (Math.abs(ua - ub) / Math.min(ua, ub) < (level === 1 ? 0.25 : level === 2 ? 0.1 : 0.04)) continue;
    // Level 1 keeps it intuitive: the bigger pack is cheaper per unit or clearly not
    return { name: o.name, unit: o.unit, a: { size: sa, price: pa }, b: { size: sb, price: pb }, better: ua < ub ? "a" : "b", per100: [(pa / sa) * 100, (pb / sb) * 100] };
  }
}
/** Parses "$12.50", "12.5", "12" into cents. */
export function parseMoney(s: string): number | null {
  const t = s.replace(/[$,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  return Math.round(parseFloat(t) * 100);
}
