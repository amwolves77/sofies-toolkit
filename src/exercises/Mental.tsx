import React, { useState } from "react";
import { defaultRng } from "../lib/rng";
import { genMental, MentalKind } from "../generators/mentalMaths";
import { AnswerInput, Btn, Hint, Slider } from "../components/ui";
import { ExProps, useQuestion, Outcome, Prompt } from "./common";

export default function Mental({ level, mode, hints, visual, report, onEvent }: ExProps) {
  const q = useQuestion(() => genMental(defaultRng, level, mode as MentalKind), report);
  const t = q.task;
  const [val, setVal] = useState("");
  const [fill, setFill] = useState(0);
  const [strat, setStrat] = useState(0);
  const [stepsShown, setStepsShown] = useState(1);
  const next = () => { setVal(""); setFill(0); setStrat(0); setStepsShown(1); q.next(); };
  const check = (n: number) => q.mark(n === t.answer);
  const s = t.strategies[Math.min(strat, t.strategies.length - 1)];
  return (
    <div>
      <Prompt sub="No timer. Use whichever method suits you.">{t.kind === "bonds" ? "What makes " + t.visual!.whole + "?" : "Work it out"}</Prompt>
      <div className="mb-4 rounded-3xl bg-gradient-to-br from-rose-100 to-lilac-100 p-6 text-center font-display text-4xl font-semibold text-ink dark:from-rose-600/20 dark:to-lilac-700/20 dark:text-white sm:text-5xl">{t.prompt}</div>
      {t.kind === "bonds" && visual ? (
        <div>
          <div className="mb-2 flex h-10 overflow-hidden rounded-2xl border-2 border-lilac-200 dark:border-night-600" aria-hidden>
            <div className="flex items-center justify-center bg-lilac-400 text-sm font-bold text-white" style={{ width: (t.visual!.part / t.visual!.whole) * 100 + "%" }}>{t.visual!.part}</div>
            <div className="flex items-center justify-center bg-peach-400 text-sm font-bold text-white transition-all" style={{ width: (Math.min(fill, t.visual!.whole - t.visual!.part) / t.visual!.whole) * 100 + "%" }}>{fill || ""}</div>
          </div>
          <Slider label="Fill the gap" value={fill} min={0} max={t.visual!.whole - t.visual!.part + (level === 1 ? 3 : level === 2 ? 20 : 150)} step={level === 3 ? 5 : 1} onChange={(x) => { setFill(x); if (q.state === "wrong") q.setState(null); }} />
          {q.state !== "right" && <Btn className="mt-3" icon="Check" onClick={() => check(fill)}>Check</Btn>}
          {level === 3 && <p className="mt-2 text-xs text-ink-mute">The slider moves in fives. If the gap is not a multiple of 5, type it instead:</p>}
          {level === 3 && <div className="mt-2"><AnswerInput label="Your answer" value={val} onChange={setVal} onSubmit={() => check(Number(val))} /></div>}
        </div>
      ) : (
        q.state !== "right" && <AnswerInput label="Your answer" mode="numeric" value={val} onChange={(x) => { setVal(x); if (q.state === "wrong") q.setState(null); }} onSubmit={() => check(Number(val.trim()))} />
      )}
      <Hint show={hints}>{t.strategies[0].name}: {t.strategies[0].lines[1] || t.strategies[0].lines[0]}</Hint>
      {q.state && (
        <div className="mt-4 rounded-3xl border border-lilac-100 p-4 dark:border-night-600">
          <p className="text-sm font-semibold text-ink dark:text-white">Different ways to think about it</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {t.strategies.map((x, i) => <button key={i} onClick={() => { setStrat(i); setStepsShown(1); if (i > 0) onEvent?.("another-way"); }} className={"min-h-[40px] rounded-full px-3 text-sm font-semibold " + (i === strat ? "bg-lilac-600 text-white" : "bg-lilac-100 text-lilac-700 dark:bg-night-700 dark:text-lilac-200")}>{x.name}</button>)}
          </div>
          <ol className="mt-3 space-y-1 font-mono text-[15px] text-ink-soft dark:text-lilac-100">{s.lines.slice(0, stepsShown).map((l, i) => <li key={i} className="animate-rise">{l}</li>)}</ol>
          {stepsShown < s.lines.length && <Btn size="sm" variant="soft" className="mt-2" icon="ChevronDown" onClick={() => setStepsShown(stepsShown + 1)}>Next step</Btn>}
        </div>
      )}
      <Outcome q={{ ...q, next }} lines={[t.prompt + " = " + t.answer]}>{t.prompt} = {t.answer}. Try another strategy above to see a different route.</Outcome>
    </div>
  );
}
