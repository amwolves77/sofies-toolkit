import React, { useState } from "react";
import { defaultRng } from "../lib/rng";
import { genKitchen, unitLabel } from "../generators/kitchen";
import { Frac, frac, eq, parseFrac, showMixed, toNum, lcm } from "../lib/fraction";
import { AnswerInput, Btn, Hint } from "../components/ui";
import { ExProps, useQuestion, Outcome, Prompt } from "./common";

function Jug({ value, max, unit }: { value: number; max: number; unit: string }) {
  const pct = Math.min(1, value / max);
  const marks = Math.min(16, Math.round(max * (unit.startsWith("cup") ? 4 : 1)));
  return (
    <svg viewBox="0 0 120 160" className="h-44 w-auto" aria-hidden>
      <path d="M20 10 h80 l-6 140 a8 8 0 0 1 -8 8 h-52 a8 8 0 0 1 -8 -8 z" fill="#f7f5ff" stroke="#a693ff" strokeWidth="3" />
      <clipPath id="jugclip"><path d="M20 10 h80 l-6 140 a8 8 0 0 1 -8 8 h-52 a8 8 0 0 1 -8 -8 z" /></clipPath>
      <rect x="0" y={158 - 148 * pct} width="120" height={148 * pct} fill="#7ab8f5" opacity="0.75" clipPath="url(#jugclip)" style={{ transition: "all .3s" }} />
      {Array.from({ length: marks }, (_, i) => { const y = 158 - (148 * (i + 1)) / marks; return <line key={i} x1="22" x2={(i + 1) % 4 === 0 ? 50 : 36} y1={y} y2={y} stroke="#6d5dfc" strokeWidth="1.5" />; })}
    </svg>
  );
}
export default function Kitchen({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genKitchen(defaultRng, level), report);
  const t = q.task;
  const den = t.ingredient && t.kind !== "convert" ? lcm(t.ingredient.qty.d, t.factor.d) : 1;
  const step: Frac = frac(1, Math.max(den, t.ingredient?.unit === "cup" ? 4 : 1));
  const [amt, setAmt] = useState<Frac>(frac(0));
  const [val, setVal] = useState("");
  const next = () => { setAmt(frac(0)); setVal(""); q.next(); };
  const stepped = t.kind !== "time" && t.kind !== "convert" && ["cup", "tsp", "tbsp", "egg"].includes(t.ingredient!.unit);
  const check = (f: Frac | null) => q.mark(!!f && eq(f, t.answer));
  const maxV = Math.max(2, Math.ceil(toNum(t.answer) * 1.6));
  return (
    <div>
      <div className="mb-4 rounded-3xl bg-rose-100/50 p-4 dark:bg-rose-600/10">
        <p className="text-sm font-semibold text-rose-600">{t.recipe.name} · serves {t.recipe.serves}</p>
        <ul className="mt-1 grid gap-x-4 text-sm text-ink-soft sm:grid-cols-2 dark:text-lilac-100">{t.recipe.ingredients.map((i) => <li key={i.name} className={i === t.ingredient ? "font-bold text-ink dark:text-white" : ""}>{showMixed(i.qty)} {unitLabel(i.unit, i.qty, i.name)} {i.name.toLowerCase()}</li>)}</ul>
      </div>
      <Prompt sub={stepped ? "Use the + and - buttons to fill the measure, or type an amount like 1 1/2." : "Type your answer. Fractions like 3/4 or 1 1/2 are fine."}>{t.question}</Prompt>
      {stepped && (
        <div className="flex flex-wrap items-center gap-5">
          {t.unit === "egg" ? <div className="flex min-h-[120px] flex-wrap items-center justify-center gap-1 text-4xl" aria-hidden>{Array.from({ length: Math.min(24, Math.ceil(toNum(amt))) }, (_, i) => <span key={i}>{t.ingredient?.name.toLowerCase().includes("banana") ? "🍌" : "🥚"}</span>)}</div> : <Jug value={toNum(amt)} max={maxV} unit={t.unit} />}
          <div>
            <p className="font-display text-4xl font-semibold text-ink dark:text-white">{showMixed(amt)} <span className="text-lg text-ink-mute">{t.unit}</span></p>
            <div className="mt-2 flex gap-2">
              <Btn variant="soft" aria-label="Less" onClick={() => setAmt((a) => (toNum(a) - toNum(step) >= 0 ? frac(a.n * step.d - step.n * a.d, a.d * step.d) : a))}>- {showMixed(step)}</Btn>
              <Btn variant="soft" aria-label="More" onClick={() => { if (q.state === "wrong") q.setState(null); setAmt((a) => frac(a.n * step.d + step.n * a.d, a.d * step.d)); }}>+ {showMixed(step)}</Btn>
            </div>
            {q.state !== "right" && <Btn className="mt-3" icon="Check" onClick={() => check(amt)}>Check</Btn>}
          </div>
        </div>
      )}
      {q.state !== "right" && <div className="mt-4"><AnswerInput label="Amount" mode="text" suffix={t.unit} value={val} onChange={setVal} onSubmit={() => check(parseFrac(val))} /></div>}
      <Hint show={hints}>{t.kind === "convert" ? "Multiply by the millilitres in one measure." : t.kind === "time" ? "Add up every step's minutes." : "Multiply the amount by " + showMixed(t.factor) + ". Halving 1 1/2 is the same as halving 1 and halving 1/2."}</Hint>
      <Outcome q={{ ...q, next }} lines={t.explain}>{showMixed(t.answer)} {t.unit}.</Outcome>
    </div>
  );
}
