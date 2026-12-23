import { Rng, Level, int, pick } from "../lib/rng";

export type Dir = 0 | 1 | 2 | 3; // 0 north (up), 1 east, 2 south, 3 west
export type Cmd = "F" | "L" | "R";
export interface Pos { x: number; y: number; dir: Dir }
export const DIR_NAMES = ["up the page (north)", "right (east)", "down the page (south)", "left (west)"];
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];

export function stepPos(p: Pos, c: Cmd, size: number): Pos | null {
  if (c === "L") return { ...p, dir: ((p.dir + 3) % 4) as Dir };
  if (c === "R") return { ...p, dir: ((p.dir + 1) % 4) as Dir };
  const x = p.x + DX[p.dir], y = p.y + DY[p.dir];
  if (x < 0 || y < 0 || x >= size || y >= size) return null;
  return { x, y, dir: p.dir };
}
/** Runs a list of commands. Returns null if the character would walk off the grid or into a wall. */
export function simulate(start: Pos, cmds: Cmd[], size: number, walls: string[] = []): Pos | null {
  let p: Pos | null = start;
  for (const c of cmds) {
    p = stepPos(p!, c, size);
    if (!p) return null;
    if (walls.includes(p.x + "," + p.y)) return null;
  }
  return p;
}
export const describe = (c: Cmd) => (c === "F" ? "go forward 1" : c === "L" ? "turn left" : "turn right");
export function compress(cmds: Cmd[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < cmds.length; ) {
    if (cmds[i] === "F") { let n = 0; while (cmds[i] === "F") { n++; i++; } out.push("Go forward " + n); }
    else { out.push(cmds[i] === "L" ? "Turn left" : "Turn right"); i++; }
  }
  return out;
}
export interface FollowTask { size: number; start: Pos; cmds: Cmd[]; end: Pos; walls: string[] }
export function genFollow(rng: Rng, level: Level): FollowTask {
  const size = level === 1 ? 5 : 6;
  for (let tries = 0; ; tries++) {
    if (tries > 2000) return { size, start: { x: 0, y: size - 1, dir: 0 }, cmds: ["F", "R", "F"], end: { x: 1, y: size - 2, dir: 1 }, walls: [] };
    const start: Pos = { x: int(rng, 0, size - 1), y: int(rng, 0, size - 1), dir: level === 1 ? 0 : (int(rng, 0, 3) as Dir) };
    const turns = level === 1 ? 1 : level === 2 ? 2 : 3;
    const cmds: Cmd[] = [];
    for (let t = 0; t <= turns; t++) {
      const n = int(rng, 1, level === 3 ? 3 : 2);
      for (let i = 0; i < n; i++) cmds.push("F");
      if (t < turns) cmds.push(pick(rng, ["L", "R"] as const));
    }
    const end = simulate(start, cmds, size);
    if (end && (end.x !== start.x || end.y !== start.y)) return { size, start, cmds, end, walls: [] };
  }
}
export interface GiveTask { size: number; start: Pos; goal: { x: number; y: number }; walls: string[] }
export function genGive(rng: Rng, level: Level): GiveTask {
  const size = level === 1 ? 5 : 6;
  for (let tries = 0; ; tries++) {
    if (tries > 2000) return { size, start: { x: 0, y: size - 1, dir: 0 }, goal: { x: size - 1, y: 0 }, walls: [] };
    const start: Pos = { x: int(rng, 0, size - 1), y: int(rng, 0, size - 1), dir: int(rng, 0, 3) as Dir };
    const goal = { x: int(rng, 0, size - 1), y: int(rng, 0, size - 1) };
    const dist = Math.abs(goal.x - start.x) + Math.abs(goal.y - start.y);
    if (dist < (level === 1 ? 2 : 4)) continue;
    const walls: string[] = [];
    const nWalls = level === 1 ? 0 : level === 2 ? 3 : 6;
    while (walls.length < nWalls) { const w = int(rng, 0, size - 1) + "," + int(rng, 0, size - 1); if (w !== start.x + "," + start.y && w !== goal.x + "," + goal.y && !walls.includes(w)) walls.push(w); }
    if (shortestCmds(start, goal, size, walls)) return { size, start, goal, walls };
  }
}
/** Breadth-first search over (x, y, dir) states for a shortest command list. */
export function shortestCmds(start: Pos, goal: { x: number; y: number }, size: number, walls: string[]): Cmd[] | null {
  const key = (p: Pos) => p.x + "," + p.y + "," + p.dir;
  const q: { p: Pos; path: Cmd[] }[] = [{ p: start, path: [] }];
  const seen = new Set([key(start)]);
  while (q.length) {
    const { p, path } = q.shift()!;
    if (p.x === goal.x && p.y === goal.y) return path;
    for (const c of ["F", "L", "R"] as Cmd[]) {
      const n = stepPos(p, c, size);
      if (!n || walls.includes(n.x + "," + n.y) || seen.has(key(n))) continue;
      seen.add(key(n)); q.push({ p: n, path: [...path, c] });
    }
  }
  return null;
}
export interface PerspectiveTask { facing: "toward" | "away"; screenSide: "left" | "right"; answer: "left" | "right"; explain: string }
export function genPerspective(rng: Rng): PerspectiveTask {
  const facing = rng() < 0.6 ? "toward" : "away";
  const screenSide = rng() < 0.5 ? "left" : "right";
  const answer = facing === "away" ? screenSide : screenSide === "left" ? "right" : "left";
  return { facing, screenSide, answer, explain: facing === "toward"
    ? "She is facing you, so her left and right are swapped compared with yours. The hand on your " + screenSide + " is her " + answer + " hand."
    : "She is facing the same way as you, so her left and right match yours. It is her " + answer + " hand." };
}
