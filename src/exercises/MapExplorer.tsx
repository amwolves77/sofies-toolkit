import React, { useState } from "react";
import { defaultRng } from "../lib/rng";
import { genMap, PLACES, ROADS, placeById, routeLength, isRoad, roadLength, shortest } from "../generators/map";
import { to12 } from "../lib/time";
import { AnswerInput, Btn, Hint, Icon } from "../components/ui";
import { ExProps, useQuestion, Outcome, Prompt } from "./common";
import { ClockFace } from "./Clock";
import { sameOnFace } from "../generators/clock";

const S = 34, PAD = 26;
function MapSvg({ route, onTap, from, to, showLengths }: { route: string[]; onTap?: (id: string) => void; from: string; to: string; showLengths?: boolean }) {
  const xy = (id: string) => { const p = placeById(id); return { x: PAD + p.x * S, y: PAD + p.y * S }; };
  return (
    <svg viewBox={"0 0 " + (PAD * 2 + 9 * S) + " " + (PAD * 2 + 9 * S)} className="w-full max-w-[420px]" role="img" aria-label="Fictional neighbourhood map">
      <rect x="0" y="0" width="1000" height="1000" fill="#e3f7ef" rx="20" />
      {ROADS.map(([a, b]) => { const p = xy(a), q = xy(b); const on = route.some((r, i) => i > 0 && ((route[i - 1] === a && r === b) || (route[i - 1] === b && r === a))); return <g key={a + b}><line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={on ? "#6d5dfc" : "#ffffff"} strokeWidth={on ? 9 : 11} strokeLinecap="round" />{showLengths && <text x={(p.x + q.x) / 2} y={(p.y + q.y) / 2 - 6} fontSize="10" textAnchor="middle" fill="#4a4766" fontWeight="700">{roadLength(a, b)}m</text>}</g>; })}
      {PLACES.map((p) => { const c = xy(p.id); const st = p.id === from ? "#6d5dfc" : p.id === to ? "#c23d66" : "#1f8f66"; return (
        <g key={p.id} onClick={() => onTap?.(p.id)} className={onTap ? "cursor-pointer" : ""} role={onTap ? "button" : undefined} aria-label={onTap ? p.name : undefined} tabIndex={onTap ? 0 : undefined} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onTap?.(p.id); }}>
          <circle cx={c.x} cy={c.y} r="15" fill="#fff" stroke={st} strokeWidth={route.includes(p.id) || p.id === from || p.id === to ? 4 : 2} />
          <text x={c.x} y={c.y + 27} fontSize="9.5" textAnchor="middle" fill="#1f1d3a" fontWeight="600">{p.name}</text>
        </g>); })}
      {PLACES.map((p) => { const c = xy(p.id); return <foreignObject key={"i" + p.id} x={c.x - 8} y={c.y - 8} width="16" height="16" pointerEvents="none"><div style={{ color: "#1f8f66" }}><Icon name={p.icon} className="h-4 w-4" /></div></foreignObject>; })}
    </svg>
  );
}
export default function MapExplorer({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genMap(defaultRng, level), report);
  const t = q.task;
  const [route, setRoute] = useState<string[]>([t.from]);
  const [val, setVal] = useState("");
  const [clock, setClock] = useState(t.depart ? t.depart % 720 : 0);
  const [sync, setSync] = useState(false);
  if (sync) { setRoute([q.task.from]); setClock(q.task.depart ? q.task.depart % 720 : 0); setSync(false); }
  const next = () => { setVal(""); q.next(); setSync(true); };
  const tap = (id: string) => {
    if (q.state === "right") return;
    const last = route[route.length - 1];
    if (id === last && route.length > 1) { setRoute(route.slice(0, -1)); return; }
    if (!isRoad(last, id)) return;
    const r = [...route, id];
    setRoute(r);
    if (id === t.to) { const len = routeLength(r)!; q.mark(len === t.answer); }
  };
  const len = routeLength(route) || 0;
  const best = shortest(t.from, t.to);
  return (
    <div>
      <Prompt sub={t.kind === "route" ? "Tap the next place along a road. Tap the last place again to undo." : undefined}>{t.text}</Prompt>
      <div className="flex justify-center"><MapSvg route={t.kind === "route" ? route : q.state ? best.path : []} onTap={t.kind === "route" ? tap : undefined} from={t.from} to={t.to} showLengths={level < 3 || hints} /></div>
      {t.kind === "route" && <p className="mt-2 text-sm text-ink-soft dark:text-lilac-100">Your route: {route.map((r) => placeById(r).name).join(" → ")} ({len} m)</p>}
      {t.kind === "route" && q.state === "wrong" && <p className="mt-1 text-sm text-butter-600">You made it there in {len} m. There is a shorter way. Tap back to try again.</p>}
      {t.kind === "route" && q.state === "wrong" && <Btn size="sm" variant="soft" className="mt-2" icon="RotateCcw" onClick={() => { setRoute([t.from]); q.setState(null); }}>Start again</Btn>}
      {(t.kind === "time" || t.kind === "compare") && q.state !== "right" && <div className="mt-3"><AnswerInput label="Answer" mode="numeric" suffix={t.kind === "time" ? "minutes" : "metres"} value={val} onChange={setVal} onSubmit={() => q.mark(Number(val) === t.answer)} /></div>}
      {t.kind === "arrive" && <div className="mt-3 flex flex-col items-center"><ClockFace value={clock} onChange={setClock} snap={1} size={200} />{q.state !== "right" && <Btn className="mt-2" icon="Check" onClick={() => q.mark(sameOnFace(clock, t.answer))}>Check arrival time</Btn>}</div>}
      <Hint show={hints}>{t.kind === "route" ? "Add up the road lengths. Diagonal roads can be shortcuts." : t.kind === "time" ? "Divide the distance by the speed, then round up." : t.kind === "arrive" ? "Work out the travel minutes, then count on from the start time." : "Work out both route lengths, then subtract."}</Hint>
      <Outcome q={{ ...q, next }} lines={t.explain}>{t.kind === "arrive" ? "You arrive at " + to12(t.answer) + "." : t.kind === "time" ? t.answer + " minutes." : t.kind === "compare" ? t.answer + " extra metres." : "That is the shortest route, " + t.answer + " m."}</Outcome>
    </div>
  );
}
