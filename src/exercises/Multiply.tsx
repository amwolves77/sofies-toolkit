import React, { useMemo, useState } from "react";
import { defaultRng, int } from "../lib/rng";
import { genArrayBuild, checkArray, genArrayRead, review, dueCards, FactCard } from "../generators/multiplication";
import { AnswerInput, Btn, Hint } from "../components/ui";
import { ExProps, useQuestion, Outcome, Prompt } from "./common";
import { useStore } from "../lib/store";

function Grid({ rows, cols, max, onPick, highlight }: { rows: number; cols: number; max: number; onPick?: (r: number, c: number) => void; highlight?: boolean }) {
  const [hover, setHover] = useState<[number, number] | null>(null);
  const r0 = hover ? hover[0] : rows, c0 = hover ? hover[1] : cols;
  return (
    <div className="inline-grid touch-none gap-[3px] rounded-2xl bg-lilac-50 p-2 dark:bg-night-900" style={{ gridTemplateColumns: "repeat(" + max + ", minmax(0, 1fr))" }} onPointerLeave={() => setHover(null)} role="grid" aria-label={rows + " rows by " + cols + " columns"}>
      {Array.from({ length: max * max }, (_, i) => {
        const r = Math.floor(i / max) + 1, c = (i % max) + 1;
        const on = r <= r0 && c <= c0;
        return <button key={i} aria-label={"Make " + r + " rows of " + c} disabled={!onPick} onPointerEnter={() => onPick && setHover([r, c])} onClick={() => onPick?.(r, c)}
          className={"h-[22px] w-[22px] rounded-md transition-colors sm:h-7 sm:w-7 " + (on ? (highlight ? "bg-mint-400" : "bg-sky-400") : "bg-white dark:bg-night-700")} />;
      })}
    </div>
  );
}
function Build({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genArrayBuild(defaultRng, level), report);
  const t = q.task;
  const [rc, setRc] = useState<[number, number]>([0, 0]);
  const [found, setFound] = useState<string[]>([]);
  const next = () => { setRc([0, 0]); setFound([]); q.next(); };
  return (
    <div>
      <Prompt sub="Tap a square to make a rectangle from the top-left corner. Can you find more than one?">Build an array that shows <b className="text-sky-600">{t.target}</b></Prompt>
      <div className="overflow-x-auto"><Grid rows={rc[0]} cols={rc[1]} max={t.gridMax} highlight={q.state === "right"} onPick={(r, c) => { setRc([r, c]); q.setState(null); }} /></div>
      <p className="mt-3 text-lg font-semibold text-ink dark:text-white">{rc[0]} rows × {rc[1]} = {rc[0] * rc[1]}</p>
      <Hint show={hints}>Which numbers divide {t.target} exactly? Try 2, 3, 4 and 5 rows.</Hint>
      <Btn className="mt-3" icon="Check" onClick={() => { const ok = checkArray(t, rc[0], rc[1]); q.mark(ok); if (ok) setFound((f) => [...new Set([...f, rc[0] + " × " + rc[1]])]); }}>Check</Btn>
      {found.length > 0 && <p className="mt-3 text-sm text-ink-soft dark:text-lilac-100">Found: {found.join(", ")}. There are {t.pairs.length} ways that fit this grid (not counting 1 row).</p>}
      <Outcome q={{ ...q, next }} lines={["All the arrays for " + t.target + ": " + t.pairs.map(([a, b]) => a + " × " + b).join(", ") + "."]}>{rc[0]} × {rc[1]} = {t.target}. Try finding another shape before moving on.</Outcome>
    </div>
  );
}
function Read({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genArrayRead(defaultRng, level), report);
  const t = q.task;
  const [val, setVal] = useState("");
  const next = () => { setVal(""); q.next(); };
  return (
    <div>
      <Prompt sub="Count rows and columns rather than every dot.">How many squares altogether?</Prompt>
      <div className="overflow-x-auto"><Grid rows={t.rows} cols={t.cols} max={Math.max(t.rows, t.cols)} highlight={q.state === "right"} /></div>
      {q.state !== "right" && <div className="mt-4"><AnswerInput label="Total" value={val} onChange={setVal} mode="numeric" onSubmit={() => q.mark(Number(val) === t.product)} /></div>}
      <Hint show={hints}>{t.rows} rows with {t.cols} in each row: {t.rows} × {t.cols}.</Hint>
      <Outcome q={{ ...q, next }} lines={[t.rows + " × " + t.cols + " = " + t.product, "Related facts: " + t.related.join(", ")]}>
        {t.rows} × {t.cols} = {t.product}. One rectangle gives you three more facts: {t.related.join(", ")}.
      </Outcome>
    </div>
  );
}
function Facts({ report }: ExProps) {
  const { data, update } = useStore();
  const [a, setA] = useState(7), [b, setB] = useState(8);
  const now = Date.now();
  const due = useMemo(() => dueCards(data.facts, now), [data.facts, now]);
  const card = due[0];
  const [val, setVal] = useState("");
  const [res, setRes] = useState<null | { ok: boolean; text: string }>(null);
  const answer = () => {
    if (!card) return;
    const ok = Number(val) === card.a * card.b;
    report(ok);
    setRes({ ok, text: ok ? "Yes. " + card.a + " × " + card.b + " = " + card.a * card.b + ". It moves up a box and comes back later." : card.a + " × " + card.b + " = " + card.a * card.b + ". Picture " + card.a + " rows of " + card.b + ". It will come back soon, no stress." });
    update((d) => ({ ...d, facts: d.facts.map((f) => (f.a === card.a && f.b === card.b ? review(f, ok, Date.now()) : f)) }));
    setVal("");
  };
  return (
    <div>
      <Prompt sub="Choose facts you want to practise. Each fact comes back after 0, 1, 3, 7 then 14 days when you get it right. There is no timer.">My facts</Prompt>
      <div className="flex flex-wrap items-end gap-2">
        <label className="text-sm">First <input aria-label="First number" type="number" min={2} max={12} value={a} onChange={(e) => setA(+e.target.value)} className="ml-1 h-11 w-16 rounded-xl border border-lilac-200 px-2 dark:bg-night-900" /></label>
        <label className="text-sm">Second <input aria-label="Second number" type="number" min={2} max={12} value={b} onChange={(e) => setB(+e.target.value)} className="ml-1 h-11 w-16 rounded-xl border border-lilac-200 px-2 dark:bg-night-900" /></label>
        <Btn size="sm" icon="Plus" onClick={() => { if (a >= 1 && a <= 12 && b >= 1 && b <= 12 && !data.facts.some((f) => f.a === a && f.b === b)) update((d) => ({ ...d, facts: [...d.facts, { a, b, box: 1, due: 0 }] })); }}>Add fact</Btn>
        <Btn size="sm" variant="soft" icon="Shuffle" onClick={() => { setA(int(defaultRng, 3, 9)); setB(int(defaultRng, 3, 9)); }}>Suggest</Btn>
      </div>
      <div className="mt-4 rounded-3xl bg-sky-100/50 p-5 dark:bg-sky-600/10">
        {card ? (<>
          <p className="text-sm font-semibold text-sky-600">Due now: {due.length}</p>
          <p className="mt-1 font-display text-4xl font-semibold text-ink dark:text-white">{card.a} × {card.b}</p>
          <div className="mt-3"><AnswerInput label="Answer" mode="numeric" value={val} onChange={setVal} onSubmit={answer} /></div>
        </>) : <p className="text-ink-soft dark:text-lilac-100">{data.facts.length ? "Nothing due right now. Your facts will come back on their review days." : "Add a fact or two to start."}</p>}
        {res && <p role="status" className={"mt-3 rounded-2xl p-3 text-sm " + (res.ok ? "bg-mint-100 text-mint-600" : "bg-butter-100 text-butter-600")}>{res.text}</p>}
      </div>
      {data.facts.length > 0 && <ul className="mt-4 flex flex-wrap gap-2">{data.facts.map((f) => <li key={f.a + "x" + f.b} className="flex items-center gap-1 rounded-full bg-white px-3 py-1 text-sm shadow-sm dark:bg-night-700">{f.a} × {f.b} <span className="text-xs text-ink-mute">box {f.box}</span><button aria-label={"Remove " + f.a + " times " + f.b} onClick={() => update((d) => ({ ...d, facts: d.facts.filter((x) => x !== f) }))} className="ml-1 h-7 w-7 rounded-full text-ink-mute hover:bg-lilac-100">×</button></li>)}</ul>}
    </div>
  );
}
export default function Multiply(p: ExProps) {
  if (p.mode === "read") return <Read {...p} />;
  if (p.mode === "facts") return <Facts {...p} />;
  return <Build {...p} />;
}
