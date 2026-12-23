import React, { useState } from "react";
import { defaultRng } from "../lib/rng";
import { genEstimate, inRange, EstKind } from "../generators/estimate";
import { money } from "../lib/time";
import { Btn, Hint, Slider } from "../components/ui";
import { ExProps, useQuestion, Outcome, Prompt } from "./common";

const COLORS = ["#a693ff", "#f58aa8", "#6fd3ab", "#7ab8f5", "#f6c945"];
export default function Estimate({ level, mode, hints, report }: ExProps) {
  const q = useQuestion(() => genEstimate(defaultRng, level, mode as EstKind), report);
  const t = q.task;
  const [g, setG] = useState(Math.round(t.max / 4));
  const [revealed, setRevealed] = useState(false);
  const next = () => { q.next(); setRevealed(false); setReset(true); };
  const [reset, setReset] = useState(false);
  if (reset) { setG(Math.round(q.task.max / 4)); setReset(false); }
  const fmt = (v: number) => (t.unit === "dollars" ? "$" + v : v + " " + t.unit);
  const err = Math.round((Math.abs(g - t.answer) / t.answer) * 100);
  return (
    <div>
      <Prompt sub={"Within " + t.tolerancePct + "% counts as a great estimate."}>{t.prompt}</Prompt>
      <div className="mb-4 flex justify-center rounded-3xl bg-sky-100/40 p-4 dark:bg-sky-600/10">
        {t.kind === "jar" && <svg viewBox="0 0 160 200" className="h-64" role="img" aria-label="A jar of marbles"><path d="M30 20 h100 v14 a10 10 0 0 1 -6 9 v140 a12 12 0 0 1 -12 12 h-64 a12 12 0 0 1 -12 -12 v-140 a10 10 0 0 1 -6 -9 z" fill="#ffffff" stroke="#7ab8f5" strokeWidth="3" />{t.dots!.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={COLORS[d.c]} />)}{revealed && <text x="80" y="14" textAnchor="middle" fontSize="12" fontWeight="700" fill="#2f74c0">{t.answer} marbles</text>}</svg>}
        {(t.kind === "length") && <svg viewBox="0 0 320 120" className="w-full max-w-md" role="img" aria-label="A desk with a reference object"><rect x="10" y="30" width={300} height="18" rx="4" fill="#d9b38c" /><rect x="20" y="48" width="8" height="50" fill="#b8916a" /><rect x="292" y="48" width="8" height="50" fill="#b8916a" /><rect x="10" y="12" width={300 / t.ref!.times} height="12" rx="3" fill="#6d5dfc" />{revealed && Array.from({ length: Math.ceil(t.ref!.times) }, (_, i) => <line key={i} x1={10 + (300 / t.ref!.times) * i} x2={10 + (300 / t.ref!.times) * i} y1="10" y2="50" stroke="#6d5dfc" strokeDasharray="2 2" />)}<text x="12" y="112" fontSize="11" fill="#4a4766">Purple bar = {t.ref!.refName}</text></svg>}
        {t.kind === "capacity" && <svg viewBox="0 0 300 130" className="w-full max-w-md" role="img" aria-label="A jug and a glass"><path d="M30 20 h90 l-8 100 h-74 z" fill="#e5f2ff" stroke="#7ab8f5" strokeWidth="3" /><rect x="160" y="80" width="26" height="40" rx="3" fill="#e5f2ff" stroke="#7ab8f5" strokeWidth="3" /><text x="150" y="70" fontSize="11" fill="#4a4766">glass = 250 mL</text>{revealed && <text x="40" y="15" fontSize="11" fill="#2f74c0">{t.answer} mL</text>}</svg>}
        {t.kind === "cost" && <ul className="w-full max-w-sm space-y-1 font-mono text-[15px]">{t.items!.map((it, i) => <li key={i} className="flex justify-between rounded-xl bg-white px-3 py-1.5 dark:bg-night-900"><span>{it.name}</span><span>{money(it.price)}</span></li>)}</ul>}
        {t.kind === "distance" && <svg viewBox="0 0 320 120" className="w-full max-w-md" role="img" aria-label="A map route made of blocks">{Array.from({ length: t.ref!.times }, (_, i) => <rect key={i} x={10 + (i % 6) * 50} y={i < 6 ? 20 : 70} width="44" height="30" rx="4" fill={i % 2 ? "#c3eedc" : "#ddd5ff"} />)}<text x="10" y="115" fontSize="11" fill="#4a4766">Each block is about {t.ref!.refLen} m</text></svg>}
        {t.kind === "time" && <p className="text-center text-sm text-ink-soft dark:text-lilac-100">Picture your own morning. Does it feel about right?</p>}
      </div>
      <Slider label="My estimate" value={g} min={t.min} max={t.max} step={t.step} onChange={(x) => { if (q.state !== "right") { setG(x); q.setState(null); } }} format={fmt} />
      <Hint show={hints}>{t.strategy}</Hint>
      {!revealed && <Btn className="mt-3" icon="Eye" onClick={() => { setRevealed(true); q.mark(inRange(t, g), { errPct: err }); }}>Reveal</Btn>}
      {revealed && q.state === "wrong" && <p className="mt-3 text-sm">Your estimate was {err}% away. Try another, or move on.</p>}
      <Outcome q={{ ...q, next }} lines={["The actual answer: " + fmt(t.answer) + ". Your estimate: " + fmt(g) + " (" + err + "% away).", "Strategy: " + t.strategy]}>Actual: {fmt(t.answer)}. You were {err}% away. That is a useful estimate.</Outcome>
    </div>
  );
}
