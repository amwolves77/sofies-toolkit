import React, { useState } from "react";
import { defaultRng } from "../lib/rng";
import { genFollow, genGive, genPerspective, simulate, compress, shortestCmds, Cmd, Pos } from "../generators/directions";
import { Btn, Hint, Icon } from "../components/ui";
import { ExProps, useQuestion, Outcome, Prompt } from "./common";

const ROT = [0, 90, 180, 270];
function Board({ size, walker, goal, walls = [], onCell, marks = [] }: { size: number; walker?: Pos | null; goal?: { x: number; y: number }; walls?: string[]; onCell?: (x: number, y: number) => void; marks?: { x: number; y: number; cls: string }[] }) {
  return (
    <div className="mx-auto grid w-full max-w-[340px] gap-1 rounded-3xl bg-mint-100/50 p-2 dark:bg-mint-600/10" style={{ gridTemplateColumns: "repeat(" + size + ", 1fr)" }}>
      {Array.from({ length: size * size }, (_, i) => {
        const x = i % size, y = Math.floor(i / size);
        const wall = walls.includes(x + "," + y);
        const m = marks.find((k) => k.x === x && k.y === y);
        const isW = walker && walker.x === x && walker.y === y;
        const isG = goal && goal.x === x && goal.y === y;
        return <button key={i} disabled={!onCell || wall} onClick={() => onCell?.(x, y)} aria-label={"Square column " + (x + 1) + " row " + (y + 1) + (wall ? ", hedge" : "") + (isW ? ", walker" : "") + (isG ? ", star" : "")}
          className={"flex aspect-square items-center justify-center rounded-xl transition " + (wall ? "bg-mint-600/70" : m ? m.cls : "bg-white dark:bg-night-900")}>
          {isW && <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-lilac-600 text-white" style={{ transform: "rotate(" + ROT[walker!.dir] + "deg)" }}><Icon name="ArrowUp" className="h-5 w-5" /></span>}
          {isG && !isW && <Icon name="Star" className="h-6 w-6 fill-butter-400 text-butter-600" />}
          {wall && <Icon name="Trees" className="h-5 w-5 text-white" />}
        </button>;
      })}
    </div>
  );
}
function Follow({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genFollow(defaultRng, level), report);
  const t = q.task;
  const [pick, setPick] = useState<{ x: number; y: number } | null>(null);
  const next = () => { setPick(null); q.next(); };
  return (
    <div>
      <Prompt sub="The arrow shows which way the walker is facing. Turns are the walker's own left and right.">Follow the directions, then tap where the walker ends up</Prompt>
      <ol className="mb-3 flex flex-wrap gap-2">{compress(t.cmds).map((c, i) => <li key={i} className="rounded-xl bg-lilac-100 px-3 py-1.5 text-sm font-semibold text-lilac-700 dark:bg-night-700 dark:text-lilac-200">{i + 1}. {c}</li>)}</ol>
      <Board size={t.size} walker={q.state === "right" ? t.end : t.start} onCell={(x, y) => { if (q.state === "right") return; setPick({ x, y }); q.mark(x === t.end.x && y === t.end.y); }} marks={pick ? [{ ...pick, cls: q.state === "right" ? "bg-mint-400" : "bg-butter-200" }] : []} />
      <Hint show={hints}>Turn your phone, or your body, so you face the same way as the arrow. Then left and right match.</Hint>
      <Outcome q={{ ...q, next }} lines={["Start facing the way of the arrow.", ...compress(t.cmds).map((c) => c + ".")]}>That is where the walker ends up.</Outcome>
    </div>
  );
}
function Give({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genGive(defaultRng, level), report);
  const t = q.task;
  const [cmds, setCmds] = useState<Cmd[]>([]);
  const [ran, setRan] = useState<Pos | null>(null);
  const next = () => { setCmds([]); setRan(null); q.next(); };
  const run = () => { const end = simulate(t.start, cmds, t.size, t.walls); setRan(end); q.mark(!!end && end.x === t.goal.x && end.y === t.goal.y); };
  const best = shortestCmds(t.start, t.goal, t.size, t.walls) || [];
  return (
    <div>
      <Prompt sub="Build a list of moves, then press Go. Avoid the hedges.">Give the walker directions to the star</Prompt>
      <Board size={t.size} walker={ran || t.start} goal={t.goal} walls={t.walls} />
      <div className="mt-3 flex flex-wrap gap-2">
        <Btn variant="soft" icon="ArrowUp" onClick={() => setCmds([...cmds, "F"])}>Forward</Btn>
        <Btn variant="soft" icon="RotateCcw" onClick={() => setCmds([...cmds, "L"])}>Turn left</Btn>
        <Btn variant="soft" icon="RotateCw" onClick={() => setCmds([...cmds, "R"])}>Turn right</Btn>
        <Btn variant="ghost" icon="Delete" onClick={() => { setCmds(cmds.slice(0, -1)); setRan(null); q.setState(null); }}>Undo</Btn>
      </div>
      <p className="mt-3 min-h-[24px] text-sm text-ink-soft dark:text-lilac-100">{cmds.length ? compress(cmds).join(", ") : "No moves yet."}</p>
      {q.state !== "right" && <Btn className="mt-2" icon="Play" disabled={!cmds.length} onClick={run}>Go</Btn>}
      {ran === null && q.state === "wrong" && <p className="mt-2 text-sm text-butter-600">Bump! The walker hit a hedge or the edge.</p>}
      <Hint show={hints}>Imagine you are the walker. Which way are you facing right now?</Hint>
      <Outcome q={{ ...q, next }} lines={["One shortest route: " + compress(best).join(", ") + "."]}>The walker made it to the star.</Outcome>
    </div>
  );
}
function Person({ facing, side }: { facing: "toward" | "away"; side: "left" | "right" }) {
  const hx = side === "left" ? 42 : 118;
  return (
    <svg viewBox="0 0 160 190" className="h-56" role="img" aria-label={"A person facing " + (facing === "toward" ? "you" : "away from you") + " raising the hand on your " + side}>
      <circle cx="80" cy="40" r="24" fill={facing === "toward" ? "#ffd9c7" : "#5644d6"} />
      {facing === "toward" && <><circle cx="72" cy="38" r="3" fill="#1f1d3a" /><circle cx="88" cy="38" r="3" fill="#1f1d3a" /><path d="M72 50 q8 6 16 0" stroke="#1f1d3a" strokeWidth="2" fill="none" /></>}
      {facing === "away" && <path d="M58 36 q22 -30 44 0 v8 h-44 z" fill="#5644d6" />}
      <rect x="52" y="68" width="56" height="70" rx="18" fill="#a693ff" />
      <line x1={side === "left" ? 54 : 106} y1="80" x2={hx} y2="20" stroke="#ffd9c7" strokeWidth="11" strokeLinecap="round" />
      <line x1={side === "left" ? 106 : 54} y1="80" x2={side === "left" ? 120 : 40} y2="130" stroke="#ffd9c7" strokeWidth="11" strokeLinecap="round" />
      <rect x="60" y="136" width="14" height="44" rx="6" fill="#4a4766" /><rect x="86" y="136" width="14" height="44" rx="6" fill="#4a4766" />
    </svg>
  );
}
function Perspective({ hints, report }: ExProps) {
  const q = useQuestion(() => genPerspective(defaultRng), report);
  const t = q.task;
  return (
    <div>
      <Prompt sub={t.facing === "toward" ? "She is facing you." : "She is facing away from you."}>Which hand is she raising: her left or her right?</Prompt>
      <div className="flex justify-center"><Person facing={t.facing} side={t.screenSide} /></div>
      {q.state !== "right" && <div className="mt-3 flex justify-center gap-3"><Btn variant="soft" onClick={() => q.mark(t.answer === "left")}>Her left</Btn><Btn variant="soft" onClick={() => q.mark(t.answer === "right")}>Her right</Btn></div>}
      <Hint show={hints}>Imagine stepping into her shoes and facing the way she faces.</Hint>
      <Outcome q={q} lines={[t.explain]}>{t.explain}</Outcome>
    </div>
  );
}
export default function Directions(p: ExProps) {
  if (p.mode === "give") return <Give {...p} />;
  if (p.mode === "perspective") return <Perspective {...p} />;
  return <Follow {...p} />;
}
