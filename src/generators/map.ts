import { Rng, Level, pick } from "../lib/rng";
import { norm, to12 } from "../lib/time";

export interface Place { id: string; name: string; x: number; y: number; icon: string }
/** A fictional neighbourhood. Grid units are 100 metres. */
export const PLACES: Place[] = [
  { id: "home", name: "Home", x: 1, y: 1, icon: "House" },
  { id: "park", name: "Fig Tree Park", x: 4, y: 1, icon: "Trees" },
  { id: "library", name: "Library", x: 7, y: 1, icon: "Library" },
  { id: "cafe", name: "Corner Cafe", x: 1, y: 4, icon: "Coffee" },
  { id: "school", name: "School", x: 4, y: 4, icon: "School" },
  { id: "pool", name: "Swimming Pool", x: 7, y: 4, icon: "Waves" },
  { id: "vet", name: "Vet Clinic", x: 1, y: 7, icon: "PawPrint" },
  { id: "shops", name: "Shops", x: 4, y: 7, icon: "ShoppingBag" },
  { id: "stables", name: "Riding Stables", x: 9, y: 7, icon: "Flag" },
  { id: "station", name: "Train Station", x: 7, y: 9, icon: "TrainFront" },
];
export const ROADS: [string, string][] = [
  ["home", "park"], ["park", "library"], ["home", "cafe"], ["park", "school"], ["library", "pool"], ["cafe", "school"], ["school", "pool"],
  ["cafe", "vet"], ["school", "shops"], ["vet", "shops"], ["pool", "stables"], ["shops", "station"], ["station", "stables"], ["shops", "stables"],
];
const byId = (id: string) => PLACES.find((p) => p.id === id)!;
/** Road length in metres (straight streets, 100 m per grid unit). */
export function roadLength(a: string, b: string): number {
  const p = byId(a), q = byId(b);
  return Math.round(Math.hypot(p.x - q.x, p.y - q.y) * 100 / 10) * 10;
}
export const neighbours = (id: string) => ROADS.filter((r) => r.includes(id)).map((r) => (r[0] === id ? r[1] : r[0]));
export const isRoad = (a: string, b: string) => ROADS.some((r) => (r[0] === a && r[1] === b) || (r[0] === b && r[1] === a));
export function routeLength(route: string[]): number | null {
  let s = 0;
  for (let i = 1; i < route.length; i++) { if (!isRoad(route[i - 1], route[i])) return null; s += roadLength(route[i - 1], route[i]); }
  return s;
}
export function shortest(from: string, to: string): { dist: number; path: string[] } {
  const dist: Record<string, number> = {}, prev: Record<string, string | null> = {};
  PLACES.forEach((p) => { dist[p.id] = Infinity; prev[p.id] = null; });
  dist[from] = 0;
  const left = new Set(PLACES.map((p) => p.id));
  while (left.size) {
    let u = ""; let best = Infinity;
    left.forEach((id) => { if (dist[id] < best) { best = dist[id]; u = id; } });
    if (!u) break;
    left.delete(u);
    for (const v of neighbours(u)) { const alt = dist[u] + roadLength(u, v); if (alt < dist[v]) { dist[v] = alt; prev[v] = u; } }
  }
  const path: string[] = [];
  for (let c: string | null = to; c; c = prev[c]) path.unshift(c);
  return { dist: dist[to], path };
}
export const SPEEDS = { walk: 80, bike: 250 } as const; // metres per minute (about 4.8 km/h and 15 km/h)
export const travelMins = (metres: number, mode: keyof typeof SPEEDS) => Math.ceil(metres / SPEEDS[mode]);
export interface MapTask { kind: "route" | "time" | "arrive" | "compare"; from: string; to: string; via?: string; mode: keyof typeof SPEEDS; depart?: number; text: string; answer: number; explain: string[] }
export function genMap(rng: Rng, level: Level): MapTask {
  const ids = PLACES.map((p) => p.id);
  let from = pick(rng, ids), to = pick(rng, ids);
  while (to === from || isRoad(from, to)) { from = pick(rng, ids); to = pick(rng, ids); }
  const s = shortest(from, to);
  const name = (id: string) => byId(id).name;
  const kind = level === 1 ? pick(rng, ["route", "compare"] as const) : level === 2 ? pick(rng, ["route", "time", "compare"] as const) : pick(rng, ["time", "arrive", "route"] as const);
  const mode = rng() < 0.7 ? "walk" : "bike";
  if (kind === "route") return { kind, from, to, mode, text: "Plan a route from " + name(from) + " to " + name(to) + ". Tap the places in order along the roads.", answer: s.dist, explain: ["The shortest route is " + s.path.map(name).join(", then ") + ".", "That is " + s.dist + " metres."] };
  if (kind === "compare") {
    const n = neighbours(from).filter((x) => x !== to);
    const via = pick(rng, n);
    const viaLen = roadLength(from, via) + shortest(via, to).dist;
    return { kind, from, to, via, mode, text: "Is it shorter to go from " + name(from) + " to " + name(to) + " the quickest way, or via " + name(via) + "? How many extra metres does going via " + name(via) + " add?", answer: viaLen - s.dist, explain: ["Quickest: " + s.dist + " m. Via " + name(via) + ": " + viaLen + " m.", "Difference: " + (viaLen - s.dist) + " m."] };
  }
  const mins = travelMins(s.dist, mode);
  if (kind === "time") return { kind, from, to, mode, text: "You " + (mode === "walk" ? "walk at about 80 metres a minute" : "ride at about 250 metres a minute") + ". The shortest route from " + name(from) + " to " + name(to) + " is " + s.dist + " m. How many minutes will it take? (Round up to a whole minute.)", answer: mins, explain: [s.dist + " ÷ " + (mode === "walk" ? 80 : 250) + " = " + (s.dist / SPEEDS[mode]).toFixed(1) + ".", "Round up: " + mins + " minutes."] };
  const depart = (15 * 60) + pick(rng, [0, 5, 10, 20, 25, 35, 40, 50]);
  const arrive = norm(depart + mins);
  return { kind, from, to, mode, depart, text: "You leave " + name(from) + " at " + to12(depart) + " and " + (mode === "walk" ? "walk" : "ride") + " the shortest route to " + name(to) + " (" + s.dist + " m at " + SPEEDS[mode] + " m a minute, rounded up to whole minutes). What time do you arrive?", answer: arrive, explain: ["Travel time: " + mins + " minutes.", to12(depart) + " + " + mins + " min = " + to12(arrive) + "."] };
}
export { byId as placeById };
