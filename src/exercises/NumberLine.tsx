import React, { useRef, useState } from "react";
import { defaultRng } from "../lib/rng";
import { genNumberLine, checkNumberLine, fmt, NLMode, NLTask } from "../generators/numberLine";
import { Btn, Hint } from "../components/ui";
import { ExProps, useQuestion, Outcome, Prompt } from "./common";

export function NumberLineSvg({ t, value, onChange, reveal, label }: { t: NLTask; value: number; onChange?: (v: number) => void; reveal?: boolean; label: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const X0 = 40, X1 = 960;
  const toX = (v: number) => X0 + ((v - t.min) / (t.max - t.min)) * (X1 - X0);
  const range = t.max - t.min;
  const snap = t.mode === "whole" || t.mode === "negative" ? (range > 200 ? 5 : range > 40 ? 1 : 0.5) : range / 200;
  const fromEvent = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * 1000;
    const v = t.min + ((Math.min(X1, Math.max(X0, px)) - X0) / (X1 - X0)) * range;
    return Math.round(v / snap) * snap;
  };
  const drag = useRef(false);
  const ticks: number[] = [];
  for (let v = t.min; v <= t.max + 1e-9; v += t.minorStep) ticks.push(Math.round(v * 1000) / 1000);
  const step = t.mode === "fraction" ? range / 100 : range > 200 ? 10 : 1;
  return (
    <svg ref={ref} viewBox="0 0 1000 170" className="w-full touch-none select-none" role="img" aria-label={label}
      onPointerDown={(e) => { if (!onChange) return; drag.current = true; (e.target as Element).setPointerCapture?.(e.pointerId); onChange(fromEvent(e)); }}
      onPointerMove={(e) => { if (drag.current && onChange) onChange(fromEvent(e)); }}
      onPointerUp={() => (drag.current = false)}>
      <rect x="0" y="0" width="1000" height="170" fill="transparent" />
      <line x1={X0} x2={X1} y1="100" y2="100" className="stroke-lilac-300 dark:stroke-lilac-400" strokeWidth="6" strokeLinecap="round" />
      {ticks.map((v) => {
        const major = Math.abs(v / t.labelStep - Math.round(v / t.labelStep)) < 1e-6 || v === t.min || v === t.max;
        return <g key={v}><line x1={toX(v)} x2={toX(v)} y1={major ? 84 : 90} y2={major ? 116 : 110} className="stroke-lilac-400" strokeWidth={major ? 3 : 2} />
          {major && <text x={toX(v)} y="146" textAnchor="middle" className="fill-ink-soft dark:fill-lilac-100" fontSize="26" fontWeight="600">{fmt(v)}</text>}</g>;
      })}
      {reveal && <g><line x1={toX(t.target)} x2={toX(t.target)} y1="60" y2="120" className="stroke-mint-600" strokeWidth="4" strokeDasharray="6 5" /><text x={toX(t.target)} y="50" textAnchor="middle" className="fill-mint-600" fontSize="24" fontWeight="700">{t.label}</text></g>}
      {onChange && (
        <g tabIndex={0} role="slider" aria-label="Marker position" aria-valuemin={t.min} aria-valuemax={t.max} aria-valuenow={value} aria-valuetext={fmt(value)}
          onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); onChange(Math.min(t.max, Math.round((value + step) * 1000) / 1000)); } if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); onChange(Math.max(t.min, Math.round((value - step) * 1000) / 1000)); } }}
          className="cursor-grab outline-none focus-visible:[&>circle]:stroke-lilac-700" style={{ transition: "transform .05s" }}>
          <line x1={toX(value)} x2={toX(value)} y1="70" y2="100" className="stroke-lilac-600" strokeWidth="4" />
          <circle cx={toX(value)} cy="62" r="22" className="fill-lilac-600 stroke-white" strokeWidth="4" />
          <text x={toX(value)} y="70" textAnchor="middle" fill="white" fontSize="20" fontWeight="700">{"↕"}</text>
        </g>
      )}
    </svg>
  );
}

export default function NumberLine({ level, mode, hints, report }: ExProps) {
  const make = () => genNumberLine(defaultRng, level, mode as NLMode);
  const q = useQuestion(make, report);
  const t = q.task;
  const [v, setV] = useState(() => (t.min + t.max) / 2);
  const [moved, setMoved] = useState(false);
  const next = () => { q.next(); setMoved(false); };
  const nt = q.task;
  if (!moved && v !== (nt.min + nt.max) / 2) setV((nt.min + nt.max) / 2);
  const check = () => {
    const ok = checkNumberLine(t, v);
    q.mark(ok, { errPct: Math.round((Math.abs(v - t.target) / (t.max - t.min)) * 1000) / 10 });
  };
  const half = (t.min + t.max) / 2;
  return (
    <div>
      <Prompt sub={"Drag the purple marker, tap the line, or use the arrow keys. Range " + fmt(t.min) + " to " + fmt(t.max) + "."}>Where does <span className="rounded-lg bg-lilac-100 px-2 text-lilac-700 dark:bg-lilac-700/30 dark:text-lilac-100">{t.label}</span> belong?</Prompt>
      <div className="rounded-3xl bg-lilac-50 p-2 dark:bg-night-900"><NumberLineSvg t={t} value={v} onChange={(x) => { setMoved(true); if (!q.state || q.state === "wrong") setV(x); }} reveal={q.state === "right" || q.tries >= 2} label={"Number line from " + t.min + " to " + t.max} /></div>
      <Hint show={hints}>Find the halfway point first ({fmt(half)}). Is {t.label} more or less than that? Then split that half again.</Hint>
      {q.state !== "right" && <div className="mt-4 flex items-center gap-3"><Btn icon="Check" onClick={check}>Check</Btn><span className="text-sm text-ink-mute">Your marker: <b className="tabular-nums">{fmt(v)}</b></span></div>}
      <Outcome q={{ ...q, next }} lines={[t.explain, "Your marker was at " + fmt(v) + ". Anything within " + fmt(t.tolerance) + " counts as spot on."]}>
        Spot on. {t.explain}
      </Outcome>
    </div>
  );
}
