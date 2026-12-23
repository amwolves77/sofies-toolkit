import React, { useState } from "react";
import { defaultRng } from "../lib/rng";
import { genCompare, genClosest, genOrder, genSplit, Quantity } from "../generators/numberSense";
import { Btn, Hint, Slider } from "../components/ui";
import { ExProps, useQuestion, Outcome, Prompt } from "./common";

function Dots({ n }: { n: number }) {
  const cols = 5;
  return <div className="mt-3 grid w-fit grid-cols-5 gap-1.5" aria-hidden>{Array.from({ length: n }, (_, i) => <span key={i} className={"h-3.5 w-3.5 rounded-full " + (Math.floor(i / cols) % 2 ? "bg-peach-400" : "bg-lilac-500")} />)}</div>;
}
function Bar({ q, max }: { q: Quantity; max: number }) {
  return <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-lilac-100 dark:bg-night-700" aria-hidden><div className="h-full rounded-full bg-gradient-to-r from-lilac-400 to-rose-400" style={{ width: Math.max(4, (q.value / max) * 100) + "%" }} /></div>;
}

function Compare({ level, hints, visual, report }: ExProps) {
  const q = useQuestion(() => genCompare(defaultRng, level), report);
  const t = q.task;
  const max = Math.max(t.a.value, t.b.value) * 1.1;
  const [picked, setPicked] = useState<string | null>(null);
  const next = () => { setPicked(null); q.next(); };
  return (
    <div>
      <Prompt sub={visual ? "Visual aids are on." : "Visual aids are off. Switch them on above if you like."}>Which is <b>{t.ask}</b>?</Prompt>
      <div className="grid grid-cols-2 gap-3">
        {(["a", "b"] as const).map((k) => {
          const it = t[k];
          return <button key={k} onClick={() => { if (q.state === "right") return; setPicked(k); q.mark(k === t.answer); }}
            className={"rounded-3xl border-2 p-5 text-left transition hover:-translate-y-0.5 " + (picked === k ? (k === t.answer ? "border-mint-400 bg-mint-100/60 dark:bg-mint-600/20" : "border-butter-400 bg-butter-100/60 dark:bg-butter-600/20") : "border-lilac-200 bg-white dark:border-night-600 dark:bg-night-900")}>
            <span className="font-display text-4xl font-semibold text-ink dark:text-white">{it.label}</span>
            {visual && (it.dots ? <Dots n={it.dots} /> : <Bar q={it} max={max} />)}
          </button>;
        })}
      </div>
      <Hint show={hints}>{level === 3 ? "Turn both into decimals or percentages, or compare each with one half." : level === 2 ? "Compare the hundreds digit first. If they match, compare the tens." : "Picture both amounts as rows of dots in fives."}</Hint>
      <Outcome q={{ ...q, next }} lines={[t.explain]}>{t.explain}</Outcome>
    </div>
  );
}
function Closest({ level, hints, visual, report }: ExProps) {
  const q = useQuestion(() => genClosest(defaultRng, level), report);
  const t = q.task;
  const [picked, setPicked] = useState<number | null>(null);
  const next = () => { setPicked(null); q.next(); };
  const lo = Math.min(t.target, ...t.options), hi = Math.max(t.target, ...t.options);
  const pos = (v: number) => 4 + ((v - lo) / (hi - lo || 1)) * 92;
  return (
    <div>
      <Prompt>Which number is closest to <b className="text-lilac-700 dark:text-lilac-200">{t.target}</b>?</Prompt>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {t.options.map((o, i) => <button key={i} onClick={() => { if (q.state === "right") return; setPicked(i); q.mark(i === t.answerIndex); }}
          className={"min-h-[72px] rounded-2xl border-2 text-2xl font-semibold transition " + (picked === i ? (i === t.answerIndex ? "border-mint-400 bg-mint-100/60 dark:bg-mint-600/20" : "border-butter-400 bg-butter-100/60 dark:bg-butter-600/20") : "border-lilac-200 bg-white dark:border-night-600 dark:bg-night-900 dark:text-white")}>{o}</button>)}
      </div>
      {visual && <div className="relative mt-5 h-14 rounded-2xl bg-lilac-50 dark:bg-night-900" aria-hidden>
        <div className="absolute left-[4%] right-[4%] top-7 h-1 rounded bg-lilac-200" />
        <div className="absolute top-2 -translate-x-1/2 rounded-full bg-lilac-600 px-2 text-xs font-bold text-white" style={{ left: pos(t.target) + "%" }}>{t.target}</div>
        {t.options.map((o, i) => <div key={i} className="absolute top-9 -translate-x-1/2 text-xs font-semibold text-ink-mute" style={{ left: pos(o) + "%" }}>{q.state === "right" || q.tries > 1 ? o : "?"}</div>)}
      </div>}
      <Hint show={hints}>Work out how far each number is from {t.target}. The smallest gap wins.</Hint>
      <Outcome q={{ ...q, next }} lines={[t.explain]}>{t.explain}</Outcome>
    </div>
  );
}
function Order({ level, hints, visual, report }: ExProps) {
  const q = useQuestion(() => genOrder(defaultRng, level), report);
  const t = q.task;
  const [seq, setSeq] = useState<number[]>([]);
  const next = () => { setSeq([]); q.next(); };
  const tap = (i: number) => {
    if (q.state === "right" || seq.includes(i)) return;
    const s = [...seq, i];
    setSeq(s);
    if (s.length === 4) q.mark(s.every((x, k) => x === t.answer[k]));
  };
  const max = Math.max(...t.items.map((x) => x.value));
  return (
    <div>
      <Prompt sub="Tap the cards from smallest to largest.">Put these in order</Prompt>
      <div className="mb-3 flex min-h-[56px] flex-wrap items-center gap-2 rounded-2xl bg-lilac-50 p-2 dark:bg-night-900" aria-label="Your order">
        {seq.length === 0 && <span className="px-2 text-sm text-ink-mute">Your order appears here</span>}
        {seq.map((i, k) => <span key={k} className="rounded-xl bg-lilac-600 px-3 py-2 font-semibold text-white">{k + 1}. {t.items[i].label}</span>)}
        {seq.length > 0 && q.state !== "right" && <button onClick={() => { setSeq([]); q.setState(null); }} className="ml-auto min-h-[40px] px-2 text-sm font-semibold text-lilac-700 dark:text-lilac-200">Reset</button>}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {t.items.map((it, i) => <button key={i} disabled={seq.includes(i)} onClick={() => tap(i)} className="rounded-2xl border-2 border-lilac-200 bg-white p-4 text-left text-2xl font-semibold transition disabled:opacity-40 dark:border-night-600 dark:bg-night-900 dark:text-white">{it.label}{visual && <Bar q={it} max={max} />}</button>)}
      </div>
      <Hint show={hints}>{level === 3 ? "Convert each one to a decimal: 3/4 = 0.75, 40% = 0.4." : "Find the smallest first, then the next smallest."}</Hint>
      <Outcome q={{ ...q, next }} lines={[t.explain]}>{t.explain}</Outcome>
    </div>
  );
}
function Split({ level, hints, visual, report }: ExProps) {
  const q = useQuestion(() => genSplit(defaultRng, level), report);
  const t = q.task;
  const [k, setK] = useState(0);
  const next = () => { setK(0); q.next(); };
  return (
    <div>
      <Prompt sub={"Slide to split " + t.b + " into two parts so the first part takes " + t.a + " to a friendly number (a multiple of " + t.base + ")."}>Make {t.a} + {t.b} friendlier</Prompt>
      <div className="rounded-3xl bg-lilac-50 p-4 text-center font-display text-3xl font-semibold text-ink dark:bg-night-900 dark:text-white">
        {t.a} + <span className="text-peach-600">{k}</span> + <span className="text-sky-600">{t.b - k}</span>
        <div className="mt-1 text-base font-sans font-medium text-ink-mute">= {t.a + k} + {t.b - k}</div>
      </div>
      {visual && <div className="mt-3 flex h-4 overflow-hidden rounded-full" aria-hidden><div className="bg-lilac-400" style={{ flex: t.a }} /><div className="bg-peach-400" style={{ flex: k || 0.001 }} /><div className="bg-sky-400" style={{ flex: t.b - k || 0.001 }} /></div>}
      <div className="mt-4"><Slider label="First part" value={k} min={0} max={t.b} onChange={(x) => { setK(x); if (q.state === "wrong") q.setState(null); }} /></div>
      <Hint show={hints}>How far is {t.a} from the next multiple of {t.base}?</Hint>
      {q.state !== "right" && <Btn className="mt-4" icon="Check" onClick={() => q.mark((t.a + k) % t.base === 0 && k > 0 && k < t.b)}>Check</Btn>}
      <Outcome q={{ ...q, next }} lines={[t.explain]}>{t.explain}</Outcome>
    </div>
  );
}
export default function NumberSense(p: ExProps) {
  if (p.mode === "closest") return <Closest {...p} />;
  if (p.mode === "order") return <Order {...p} />;
  if (p.mode === "split") return <Split {...p} />;
  return <Compare {...p} />;
}
