import React, { useState } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from "recharts";
import { defaultRng } from "../lib/rng";
import { weeksToGoal, projection, genMoneyQ } from "../generators/money";
import { money } from "../lib/time";
import { parseMoney } from "../generators/shopping";
import { AnswerInput, Hint, Slider } from "../components/ui";
import { ExProps, useQuestion, Outcome, Prompt } from "./common";

function Planner() {
  const [goal, setGoal] = useState(120);
  const [saved, setSaved] = useState(10);
  const [allowance, setAllowance] = useState(15);
  const [pct, setPct] = useState(50);
  const [jobs, setJobs] = useState(1);
  const [rate, setRate] = useState(15);
  const [match, setMatch] = useState(false);
  const weekly = Math.round(allowance * 100 * (pct / 100)) + jobs * rate * 100;
  const w = weeksToGoal(goal * 100, saved * 100, weekly, match);
  const data = projection(Math.min(isFinite(w) ? w : 20, 52), saved * 100, weekly, match).map((p) => ({ week: p.week, dollars: p.balance / 100 }));
  return (
    <div>
      <Prompt sub="Pretend money only. Nothing here connects to a real account.">Plan a savings goal</Prompt>
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Goal price" value={goal} min={10} max={600} step={5} onChange={setGoal} format={(v) => "$" + v} />
        <Slider label="Already saved" value={saved} min={0} max={300} step={5} onChange={setSaved} format={(v) => "$" + v} />
        <Slider label="Weekly allowance" value={allowance} min={0} max={50} onChange={setAllowance} format={(v) => "$" + v} />
        <Slider label="Share of allowance I save" value={pct} min={0} max={100} step={5} onChange={setPct} format={(v) => v + "%"} />
        <Slider label="Small jobs per week (dog walks, pet-sitting)" value={jobs} min={0} max={6} onChange={setJobs} />
        <Slider label="Earnings per job" value={rate} min={5} max={40} onChange={setRate} format={(v) => "$" + v} />
      </div>
      <label className="mt-4 flex min-h-[48px] items-center gap-3 rounded-2xl bg-mint-100/50 px-4 dark:bg-mint-600/10"><input type="checkbox" checked={match} onChange={(e) => setMatch(e.target.checked)} className="h-5 w-5 accent-lilac-600" /><span className="text-sm font-medium">Parent matching: a parent adds $1 for every $1 I save (optional, agree it with them first)</span></label>
      <div className="mt-4 rounded-3xl bg-white p-4 dark:bg-night-900" role="status">
        <p className="text-sm text-ink-mute">Saving per week{match ? " with matching" : ""}</p>
        <p className="font-display text-3xl font-semibold">{money(weekly * (match ? 2 : 1))}</p>
        <p className="mt-1 text-[15px] text-ink-soft dark:text-lilac-100">{!isFinite(w) ? "Add some savings or jobs to reach the goal." : w === 0 ? "You already have enough." : "You reach $" + goal + " in " + w + (w === 1 ? " week" : " weeks") + " (about " + Math.ceil(w / 4.33) + (Math.ceil(w / 4.33) === 1 ? " month" : " months") + ")."}</p>
      </div>
      <div className="mt-4 h-56 w-full"><ResponsiveContainer><AreaChart data={data} margin={{ left: -10, right: 8 }}><defs><linearGradient id="sv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6fd3ab" stopOpacity={0.6} /><stop offset="1" stopColor="#6fd3ab" stopOpacity={0.05} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="#ddd5ff" /><XAxis dataKey="week" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} unit="$" /><Tooltip formatter={(v) => "$" + Number(v).toFixed(2)} labelFormatter={(l) => "Week " + l} /><ReferenceLine y={goal} stroke="#f58aa8" strokeDasharray="4 4" label={{ value: "Goal", fontSize: 11, fill: "#c23d66" }} /><Area type="monotone" dataKey="dollars" stroke="#1f8f66" fill="url(#sv)" strokeWidth={2} /></AreaChart></ResponsiveContainer></div>
    </div>
  );
}
function Questions({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genMoneyQ(defaultRng, level), report);
  const t = q.task;
  const [val, setVal] = useState("");
  const next = () => { setVal(""); q.next(); };
  const ok = () => t.unit === "weeks" ? Number(val) === t.answer : parseMoney(val) === t.answer;
  return (
    <div>
      <Prompt>{t.text}</Prompt>
      {q.state !== "right" && <AnswerInput label="Answer" prefix={t.unit === "cents" ? "$" : undefined} suffix={t.unit === "weeks" ? "weeks" : undefined} value={val} onChange={setVal} onSubmit={() => q.mark(ok())} />}
      <Hint show={hints}>{t.unit === "weeks" ? "Divide the goal by what you save each week. If there is a remainder, you need one more week." : "Write the steps down: multiply first, then add or take away."}</Hint>
      <Outcome q={{ ...q, next }} lines={t.explain}>{t.unit === "weeks" ? t.answer + " weeks." : money(t.answer) + "."}</Outcome>
    </div>
  );
}
export default function Money(p: ExProps) { return p.mode === "questions" ? <Questions {...p} /> : <Planner />; }
