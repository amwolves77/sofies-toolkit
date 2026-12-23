import React, { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Line, ComposedChart, Legend, Tooltip } from "recharts";
import { defaultRng, int } from "../lib/rng";
import { genTarget, evaluate, genDice, genPattern, waysTwoDice } from "../generators/games";
import { eq, parseFrac, show } from "../lib/fraction";
import { AnswerInput, Btn, Hint } from "../components/ui";
import { ExProps, useQuestion, Outcome, Prompt } from "./common";

function Target({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genTarget(defaultRng, level), report);
  const t = q.task;
  const [tokens, setTokens] = useState<{ v: string; card?: number }[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const next = () => { setTokens([]); setFound([]); q.next(); };
  const used = tokens.filter((x) => x.card !== undefined).map((x) => x.card);
  const val = evaluate(tokens.map((x) => x.v));
  const lastIsNum = tokens.length > 0 && (/^\d+$/.test(tokens[tokens.length - 1].v) || tokens[tokens.length - 1].v === ")");
  const submit = () => {
    const ok = !!val && val.d === 1 && val.n === t.target && used.length >= 2;
    q.mark(ok);
    if (ok) setFound((f) => [...new Set([...f, tokens.map((x) => x.v).join(" ")])]);
  };
  return (
    <div>
      <Prompt sub="Use two or more cards, each once, with + - × ÷ and brackets. Find as many ways as you can.">Make <span className="rounded-xl bg-rose-100 px-3 text-rose-600">{t.target}</span></Prompt>
      <div className="flex flex-wrap gap-2">{t.cards.map((c, i) => <button key={i} disabled={used.includes(i) || lastIsNum} onClick={() => { setTokens([...tokens, { v: String(c), card: i }]); q.setState(null); }} className="h-20 w-14 rounded-2xl border-2 border-lilac-200 bg-white font-display text-3xl font-semibold shadow-sm transition disabled:opacity-30 dark:border-night-600 dark:bg-night-900">{c}</button>)}</div>
      <div className="mt-3 flex flex-wrap gap-2">{["+", "-", "×", "÷", "(", ")"].map((o) => <Btn key={o} variant="soft" size="sm" className="w-12 text-lg" disabled={(o === "(" ? lastIsNum : !lastIsNum && o !== "(")} onClick={() => { setTokens([...tokens, { v: o }]); q.setState(null); }}>{o}</Btn>)}<Btn variant="ghost" size="sm" icon="Delete" onClick={() => setTokens(tokens.slice(0, -1))}>Undo</Btn><Btn variant="ghost" size="sm" onClick={() => setTokens([])}>Clear</Btn></div>
      <div className="mt-3 min-h-[56px] rounded-2xl bg-lilac-50 p-3 font-mono text-xl dark:bg-night-900">{tokens.map((x) => x.v).join(" ") || <span className="text-sm text-ink-mute">Tap cards and signs</span>}{val && <span className="ml-2 text-ink-mute">= {show(val)}</span>}</div>
      {q.state !== "right" && <Btn className="mt-3" icon="Check" disabled={!val} onClick={submit}>Check</Btn>}
      {q.state === "right" && <Btn className="mt-3" variant="soft" icon="Plus" onClick={() => { setTokens([]); q.setState(null); }}>Find another way</Btn>}
      {found.length > 0 && <p className="mt-2 text-sm">Your ways: {found.join(";  ")}</p>}
      <Hint show={hints}>Start near the target: which two cards multiply or add to something close?</Hint>
      <Outcome q={{ ...q, next }} lines={["There are at least " + t.solutions.length + " ways, for example: " + t.solutions.slice(0, 3).join(";  ")]}>{"That makes " + t.target + ". There are at least " + t.solutions.length + " ways in total."}</Outcome>
    </div>
  );
}
function Dice({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genDice(defaultRng, level), report);
  const t = q.task;
  const [counts, setCounts] = useState<number[]>(Array(13).fill(0));
  const [last, setLast] = useState<[number, number] | null>(null);
  const [val, setVal] = useState("");
  const next = () => { setVal(""); q.next(); };
  const roll = (n: number) => { const c = [...counts]; let l: [number, number] = [1, 1]; for (let i = 0; i < n; i++) { l = [int(defaultRng, 1, 6), int(defaultRng, 1, 6)]; c[l[0] + l[1]]++; } setCounts(c); setLast(l); };
  const rolls = counts.reduce((a, b) => a + b, 0);
  const chart = Array.from({ length: 11 }, (_, i) => ({ sum: i + 2, Rolled: rolls ? +((counts[i + 2] / rolls) * 100).toFixed(1) : 0, Expected: +((waysTwoDice(i + 2) / 36) * 100).toFixed(1) }));
  return (
    <div>
      <div className="rounded-3xl bg-rose-100/40 p-4 dark:bg-rose-600/10">
        <p className="font-semibold">Dice lab: roll two dice and watch the totals</p>
        <div className="mt-2 flex flex-wrap items-center gap-2"><Btn size="sm" onClick={() => roll(1)}>Roll once</Btn><Btn size="sm" variant="soft" onClick={() => roll(10)}>Roll 10</Btn><Btn size="sm" variant="soft" onClick={() => roll(100)}>Roll 100</Btn><Btn size="sm" variant="ghost" onClick={() => { setCounts(Array(13).fill(0)); setLast(null); }}>Reset</Btn>{last && <span className="text-sm">Last roll: {last[0]} and {last[1]} = {last[0] + last[1]} · {rolls} rolls</span>}</div>
        <div className="mt-3 h-52"><ResponsiveContainer><ComposedChart data={chart} margin={{ left: -20 }}><CartesianGrid strokeDasharray="3 3" stroke="#ffcfdd" /><XAxis dataKey="sum" tick={{ fontSize: 11 }} /><YAxis unit="%" tick={{ fontSize: 11 }} /><Tooltip /><Legend /><Bar dataKey="Rolled" fill="#f58aa8" radius={[4, 4, 0, 0]} /><Line dataKey="Expected" stroke="#5644d6" strokeWidth={2} dot={false} /></ComposedChart></ResponsiveContainer></div>
      </div>
      <div className="mt-4"><Prompt sub="Answer as a fraction, like 1/6.">{t.text}</Prompt></div>
      {q.state !== "right" && <AnswerInput label="Probability" mode="text" value={val} onChange={setVal} onSubmit={() => { const f = parseFrac(val.replace("%", "")); q.mark(!!f && (val.includes("%") ? Math.abs(parseFloat(val) / 100 - t.answer.n / t.answer.d) < 0.006 : eq(f, t.answer))); }} />}
      <Hint show={hints}>Count the outcomes you want, then divide by all possible outcomes ({level === 1 ? 6 : 36}).</Hint>
      <Outcome q={{ ...q, next }} lines={[t.explain]}>{show(t.answer)}. {t.explain}</Outcome>
    </div>
  );
}
function Pattern({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genPattern(defaultRng, level), report);
  const t = q.task;
  const [val, setVal] = useState("");
  const next = () => { setVal(""); q.next(); };
  return (
    <div>
      <Prompt>What comes next?</Prompt>
      <div className="flex flex-wrap gap-2">{t.seq.map((n, i) => <span key={i} className="flex h-14 min-w-[56px] items-center justify-center rounded-2xl bg-white px-3 font-display text-2xl font-semibold shadow-sm dark:bg-night-900">{n}</span>)}<span className="flex h-14 min-w-[56px] items-center justify-center rounded-2xl border-2 border-dashed border-rose-400 px-3 text-2xl text-rose-600">{q.state === "right" ? t.answer : "?"}</span></div>
      {hints && <div className="mt-3 flex flex-wrap gap-2 text-sm text-ink-mute">Gaps: {t.seq.slice(1).map((n, i) => n - t.seq[i]).join(", ")}</div>}
      {q.state !== "right" && <div className="mt-3"><AnswerInput label="Next number" mode="numeric" value={val} onChange={setVal} onSubmit={() => q.mark(Number(val) === t.answer)} /></div>}
      <Hint show={hints}>Look at the gaps between numbers. Do they stay the same, grow, or alternate?</Hint>
      <Outcome q={{ ...q, next }} lines={[t.rule, "Next: " + t.answer + "."]}>{t.rule}</Outcome>
    </div>
  );
}
export default function Games(p: ExProps) {
  if (p.mode === "dice") return <Dice {...p} />;
  if (p.mode === "pattern") return <Pattern {...p} />;
  return <Target {...p} />;
}
