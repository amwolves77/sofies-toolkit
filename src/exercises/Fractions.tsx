import React, { useState } from "react";
import { defaultRng } from "../lib/rng";
import { genEquivalent, genCompareFrac, genPercent, genFracAdd } from "../generators/fractions";
import { Frac, frac, eq, parseFrac, show, toNum } from "../lib/fraction";
import { AnswerInput, Btn, Hint, Slider } from "../components/ui";
import { ExProps, useQuestion, Outcome, Prompt } from "./common";

function FracBar({ d, shaded, onTap, color = "bg-lilac-500", label }: { d: number; shaded: number; onTap?: (i: number) => void; color?: string; label: string }) {
  return (
    <div className="flex h-14 w-full overflow-hidden rounded-2xl border-2 border-lilac-200 dark:border-night-600" role="group" aria-label={label}>
      {Array.from({ length: d }, (_, i) => <button key={i} disabled={!onTap} aria-label={"Piece " + (i + 1) + (i < shaded ? ", shaded" : "")} aria-pressed={i < shaded} onClick={() => onTap?.(i)}
        className={"flex-1 border-r-2 border-white transition-colors last:border-r-0 dark:border-night-800 " + (i < shaded ? color : "bg-white dark:bg-night-900")} />)}
    </div>
  );
}
export function FracCircle({ f, size = 120, color = "#8a74fb" }: { f: Frac; size?: number; color?: string }) {
  const r = 50, c = 60;
  const parts = Array.from({ length: f.d }, (_, i) => {
    const a0 = (i / f.d) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / f.d) * 2 * Math.PI - Math.PI / 2;
    const p = "M" + c + "," + c + " L" + (c + r * Math.cos(a0)) + "," + (c + r * Math.sin(a0)) + " A" + r + "," + r + " 0 0 1 " + (c + r * Math.cos(a1)) + "," + (c + r * Math.sin(a1)) + " Z";
    return <path key={i} d={f.d === 1 ? "M60,10 a50,50 0 1,0 0.01,0" : p} fill={i < f.n ? color : "#f7f5ff"} stroke="#fff" strokeWidth="2" />;
  });
  return <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={show(f) + " of a circle"}>{parts}<circle cx="60" cy="60" r="50" fill="none" stroke="#c5b8ff" strokeWidth="2" /></svg>;
}
function Equivalent({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genEquivalent(defaultRng, level), report);
  const t = q.task;
  const [shaded, setShaded] = useState(0);
  const [d, setD] = useState(t.denom);
  const next = () => { setShaded(0); q.next(); setSyncD(true); };
  const [syncD, setSyncD] = useState(false);
  if (syncD) { setD(q.task.denom); setSyncD(false); }
  return (
    <div>
      <Prompt sub={level === 3 ? "Choose how many pieces the bottom bar has, then tap to shade." : "Tap pieces in the bottom bar to shade the same amount."}>Make a fraction equal to {show(t.target)}</Prompt>
      <FracBar d={t.target.d} shaded={t.target.n} color="bg-peach-400" label={show(t.target) + " shaded"} />
      <div className="h-3" />
      <FracBar d={d} shaded={shaded} onTap={(i) => { if (q.state === "right") return; q.setState(null); setShaded(i + 1 === shaded ? i : i + 1); }} label="Your bar" />
      {level === 3 && <div className="mt-3 flex flex-wrap gap-2">{[t.target.d * 2, t.target.d * 3, t.target.d * 4].filter((x) => x <= 16).map((x) => <Btn key={x} size="sm" variant={x === d ? "primary" : "soft"} onClick={() => { setD(x); setShaded(0); }}>{x} pieces</Btn>)}</div>}
      <p className="mt-3 text-lg font-semibold">{shaded}/{d}</p>
      <Hint show={hints}>Each piece of the top bar is split into {d / t.target.d} smaller pieces in your bar.</Hint>
      {q.state !== "right" && <Btn className="mt-2" icon="Check" onClick={() => q.mark(eq(frac(shaded, d), t.target))}>Check</Btn>}
      <Outcome q={{ ...q, next }} lines={[t.explain]}>{show(t.target)} = {shaded}/{d}. Same amount, smaller pieces.</Outcome>
    </div>
  );
}
function Compare({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genCompareFrac(defaultRng, level), report);
  const t = q.task;
  const [pick, setPick] = useState<string | null>(null);
  const next = () => { setPick(null); q.next(); };
  return (
    <div>
      <Prompt>Which fraction is larger?</Prompt>
      <div className="grid grid-cols-2 gap-3">{(["a", "b"] as const).map((k) => <button key={k} onClick={() => { if (q.state === "right") return; setPick(k); q.mark(k === t.answer); }} className={"flex flex-col items-center rounded-3xl border-2 p-4 " + (pick === k ? (k === t.answer ? "border-mint-400 bg-mint-100/60" : "border-butter-400 bg-butter-100/60") : "border-lilac-100 bg-white dark:border-night-600 dark:bg-night-900")}>
        <span className="font-display text-4xl font-semibold text-ink dark:text-white">{show(t[k])}</span>
        {(hints || q.state) && <FracCircle f={t[k]} color={k === "a" ? "#8a74fb" : "#f58aa8"} />}
      </button>)}</div>
      <Hint show={hints}>The circles show each fraction. You could also compare each with one half.</Hint>
      <Outcome q={{ ...q, next }} lines={[t.explain]}>{t.explain}</Outcome>
    </div>
  );
}
function Percent({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genPercent(defaultRng, level), report);
  const t = q.task;
  const [p, setP] = useState(50);
  const next = () => { setP(50); q.next(); };
  return (
    <div>
      <Prompt sub="Slide until the bar shows the same amount.">What percentage is {show(t.f)}?</Prompt>
      <div className="mb-3 grid grid-cols-[auto_1fr] items-center gap-3"><FracCircle f={t.f} size={90} /><div className="h-8 overflow-hidden rounded-full bg-lilac-100 dark:bg-night-700"><div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-lilac-500 transition-all" style={{ width: p + "%" }} /></div></div>
      <Slider label="Percentage" value={p} min={0} max={100} step={level === 3 ? 0.5 : 1} onChange={(x) => { setP(x); if (q.state === "wrong") q.setState(null); }} format={(v) => v + "% = " + (v / 100)} />
      <Hint show={hints}>Make the bottom number 100: {show(t.f)} = ?/100.</Hint>
      {q.state !== "right" && <Btn className="mt-3" icon="Check" onClick={() => q.mark(Math.abs(p - t.percent) < 1e-9)}>Check</Btn>}
      <Outcome q={{ ...q, next }} lines={[t.explain]}>{t.explain}</Outcome>
    </div>
  );
}
function AddSub({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genFracAdd(defaultRng, level), report);
  const t = q.task;
  const [val, setVal] = useState("");
  const next = () => { setVal(""); q.next(); };
  return (
    <div>
      <Prompt sub="Any equivalent answer counts, for example 2/4 or 1/2.">{show(t.a)} {t.op} {show(t.b)} = ?</Prompt>
      <div className="mb-4 flex flex-wrap items-center gap-3"><FracCircle f={t.a} size={80} /><span className="text-2xl font-bold">{t.op}</span><FracCircle f={t.b} size={80} color="#f58aa8" /></div>
      {q.state !== "right" && <AnswerInput label="Answer as a fraction" mode="text" value={val} onChange={setVal} onSubmit={() => { const f = parseFrac(val); q.mark(!!f && eq(f, t.answer)); }} />}
      <Hint show={hints}>Cut both fractions into the same size pieces (a common denominator) first.</Hint>
      <Outcome q={{ ...q, next }} lines={[t.explain]}>{show(t.answer)}{toNum(t.answer) > 1 ? " (more than one whole)" : ""}.</Outcome>
    </div>
  );
}
export default function Fractions(p: ExProps) {
  if (p.mode === "compare") return <Compare {...p} />;
  if (p.mode === "percent") return <Percent {...p} />;
  if (p.mode === "add") return <AddSub {...p} />;
  return <Equivalent {...p} />;
}
