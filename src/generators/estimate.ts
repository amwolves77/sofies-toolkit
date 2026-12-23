import { Rng, Level, int, pick } from "../lib/rng";

export type EstKind = "jar" | "length" | "capacity" | "cost" | "distance" | "time";
export interface EstTask { kind: EstKind; prompt: string; answer: number; unit: string; tolerancePct: number; min: number; max: number; step: number; strategy: string; dots?: { x: number; y: number; r: number; c: number }[]; ref?: { refLen: number; times: number; refName: string }; items?: { name: string; price: number }[] }

export function inRange(t: EstTask, guess: number) { return Math.abs(guess - t.answer) <= (t.answer * t.tolerancePct) / 100 + 1e-9; }

export function genEstimate(rng: Rng, level: Level, kind?: EstKind): EstTask {
  const k = kind ?? pick(rng, ["jar", "length", "capacity", "cost", "distance", "time"] as const);
  if (k === "jar") {
    const n = level === 1 ? int(rng, 12, 30) : level === 2 ? int(rng, 35, 120) : int(rng, 120, 320);
    const r = level === 1 ? 5.5 : level === 2 ? 3.6 : 2.4;
    const dots: EstTask["dots"] = [];
    let guard = 0;
    while (dots.length < n && guard < 20000) {
      guard++;
      const x = 22 + rng() * 116, y = 40 + rng() * 150;
      if (dots.every((d) => (d.x - x) ** 2 + (d.y - y) ** 2 > (2 * r + 0.6) ** 2)) dots.push({ x, y, r, c: int(rng, 0, 4) });
    }
    return { kind: k, prompt: "Roughly how many marbles are in the jar?", answer: dots.length, unit: "marbles", tolerancePct: level === 1 ? 20 : 25, min: 0, max: level === 1 ? 50 : level === 2 ? 200 : 500, step: 1, dots,
      strategy: "Count a small patch, say 10 marbles, then see how many patches of that size fit in the jar." };
  }
  if (k === "length") {
    const refName = pick(rng, ["30 cm ruler", "pencil (about 18 cm)", "A4 page (about 30 cm long)"]);
    const refLen = refName.startsWith("pencil") ? 18 : 30;
    const times = level === 1 ? int(rng, 2, 5) : level === 2 ? int(rng, 4, 8) + 0.5 : int(rng, 5, 10) + pick(rng, [0.25, 0.5, 0.75]);
    return { kind: k, prompt: "The " + refName.split(" (")[0] + " is " + refLen + " cm long. About how long is the desk in the picture, in centimetres?", answer: Math.round(refLen * times), unit: "cm", tolerancePct: 15, min: 0, max: 400, step: 5, ref: { refLen, times, refName },
      strategy: "Picture the known object being laid end to end along the longer one, count how many fit, then multiply." };
  }
  if (k === "capacity") {
    const cups = level === 1 ? int(rng, 2, 6) : level === 2 ? int(rng, 4, 10) : int(rng, 6, 16);
    return { kind: k, prompt: "A drinking glass holds about 250 mL. The jug fills about " + cups + " glasses. How many millilitres does the jug hold?", answer: cups * 250, unit: "mL", tolerancePct: 10, min: 0, max: 5000, step: 50, ref: { refLen: 250, times: cups, refName: "glass" },
      strategy: "Four glasses of 250 mL make one litre (1000 mL). Group the glasses into fours." };
  }
  if (k === "cost") {
    const names = ["Notebook", "Gel pens", "Snack", "Drink", "Hair ties", "Stickers", "Magazine", "Keyring"];
    const n = level === 1 ? 3 : level === 2 ? 4 : 6;
    const items = Array.from({ length: n }, (_, i) => ({ name: names[(i + int(rng, 0, 7)) % names.length], price: int(rng, 150, level === 3 ? 1500 : 900) - pick(rng, [0, 5, 1, 10, 49]) }));
    const sum = items.reduce((s, x) => s + x.price, 0);
    return { kind: k, prompt: "Roughly how much will these items cost altogether, in dollars?", answer: Math.round(sum) / 100, unit: "dollars", tolerancePct: 10, min: 0, max: level === 3 ? 100 : 50, step: 1, items,
      strategy: "Round each price to the nearest dollar, add the whole dollars, and remember a few rounded-up prices balance a few rounded-down ones." };
  }
  if (k === "distance") {
    const blocks = level === 1 ? int(rng, 2, 6) : int(rng, 4, 12);
    const block = level === 3 ? 150 : 100;
    return { kind: k, prompt: "On the map, each block is about " + block + " metres. The route to the pool is " + blocks + " blocks. About how far is it in metres?", answer: blocks * block, unit: "m", tolerancePct: 10, min: 0, max: 2000, step: 50, ref: { refLen: block, times: blocks, refName: "block" },
      strategy: "Count the blocks, then multiply by the length of one block. 1000 metres is one kilometre." };
  }
  const parts = [{ name: "shower", m: int(rng, 6, 12) }, { name: "getting dressed", m: int(rng, 4, 10) }, { name: "breakfast", m: int(rng, 8, 20) }, { name: "packing your bag", m: int(rng, 3, 8) }].slice(0, level === 1 ? 2 : level === 2 ? 3 : 4);
  const sum = parts.reduce((s, x) => s + x.m, 0);
  return { kind: "time", prompt: "Your morning: " + parts.map((p) => p.name + " about " + p.m + " min").join(", ") + ". About how long is that altogether, in minutes?", answer: sum, unit: "min", tolerancePct: 10, min: 0, max: 90, step: 1,
    strategy: "Add the biggest parts first, then the small ones. Many people add a few spare minutes because tasks often take longer than planned." };
}
