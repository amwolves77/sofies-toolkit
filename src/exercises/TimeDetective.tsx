import React, { useEffect, useRef, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from "recharts";
import { useStore } from "../lib/store";
import { uid } from "../lib/rng";
import { timeStats } from "../lib/progress";
import { Btn, Chip, Empty, Slider } from "../components/ui";
import { ExProps, Prompt } from "./common";

const ACTIVITIES = ["Taking a shower", "Packing my school bag", "Reading five pages", "Tidying my bedroom", "Making a snack", "A small art project", "Walking the dog", "Getting ready for school"];

export default function TimeDetective({ mode, report }: ExProps) {
  const { data, update } = useStore();
  const [activity, setActivity] = useState(ACTIVITIES[0]);
  const [custom, setCustom] = useState("");
  const [pred, setPred] = useState(10);
  const [actual, setActual] = useState(10);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [saved, setSaved] = useState<null | { p: number; a: number }>(null);
  const startRef = useRef(0);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setElapsed(Date.now() - startRef.current), 500);
    return () => window.clearInterval(id);
  }, [running]);
  const name = custom.trim() || activity;
  const save = (a: number) => {
    const rec = { id: uid(), activity: name, predicted: pred, actual: a, ts: Date.now() };
    update((d) => ({ ...d, timeLogs: [...d.timeLogs, rec] }));
    report(Math.abs(a - pred) <= Math.max(2, pred * 0.2), { errPct: pred ? Math.round((Math.abs(a - pred) / pred) * 100) : 0 });
    setSaved({ p: pred, a });
  };
  const logs = data.timeLogs;
  const stats = timeStats(logs);
  if (mode === "patterns") {
    const recent = logs.slice(-10).map((l, i) => ({ name: (i + 1) + ". " + l.activity.split(" ").slice(0, 2).join(" "), Predicted: l.predicted, Actual: l.actual }));
    const by: Record<string, { p: number; a: number; n: number }> = {};
    logs.forEach((l) => { by[l.activity] = by[l.activity] || { p: 0, a: 0, n: 0 }; by[l.activity].p += l.predicted; by[l.activity].a += l.actual; by[l.activity].n++; });
    return (
      <div>
        <Prompt sub="These are just observations to help you plan. There is no right amount of time.">My time patterns</Prompt>
        {!stats ? <Empty icon="Timer" title="No logs yet" text="Log a few predictions in 'Predict and log' and your patterns will appear here." /> : (<>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-mint-100/60 p-4 dark:bg-mint-600/15"><p className="text-xs font-semibold uppercase tracking-wide text-mint-600">Activities logged</p><p className="text-3xl font-semibold">{stats.count}</p></div>
            <div className="rounded-2xl bg-lilac-100/60 p-4 dark:bg-lilac-700/15"><p className="text-xs font-semibold uppercase tracking-wide text-lilac-700 dark:text-lilac-200">On average, actual time was</p><p className="text-2xl font-semibold">{stats.avg === 0 ? "the same as predicted" : Math.abs(stats.avg) + " min " + (stats.avg > 0 ? "longer" : "shorter")}</p></div>
            <div className="rounded-2xl bg-sky-100/60 p-4 dark:bg-sky-600/15"><p className="text-xs font-semibold uppercase tracking-wide text-sky-600">Close predictions</p><p className="text-3xl font-semibold">{stats.within} of {stats.count}</p><p className="text-xs text-ink-mute">within 20% or 2 minutes</p></div>
          </div>
          <div className="mt-5 h-64 w-full"><ResponsiveContainer><BarChart data={recent} margin={{ left: -20 }}><CartesianGrid strokeDasharray="3 3" stroke="#ddd5ff" /><XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-20} height={50} /><YAxis tick={{ fontSize: 11 }} unit="m" /><Tooltip /><Legend /><Bar dataKey="Predicted" fill="#a693ff" radius={[6, 6, 0, 0]} /><Bar dataKey="Actual" fill="#6fd3ab" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
          <ul className="mt-4 space-y-2">{Object.entries(by).map(([k, v]) => <li key={k} className="rounded-2xl bg-white p-3 text-sm dark:bg-night-900"><b>{k}</b>: predicted about {Math.round(v.p / v.n)} min, actually about {Math.round(v.a / v.n)} min ({v.n} {v.n === 1 ? "time" : "times"}).</li>)}</ul>
        </>)}
      </div>
    );
  }
  const mm = Math.floor(elapsed / 60000), ss = Math.floor((elapsed % 60000) / 1000);
  return (
    <div>
      <Prompt sub="Predict, then do it for real. Timing is optional: you can type the actual minutes afterwards.">How long will it take?</Prompt>
      <div className="flex flex-wrap gap-2">{ACTIVITIES.map((a) => <Chip key={a} active={!custom && a === activity} onClick={() => { setActivity(a); setCustom(""); setSaved(null); }}>{a}</Chip>)}</div>
      <input aria-label="Or type your own activity" placeholder="Or type your own activity" value={custom} onChange={(e) => setCustom(e.target.value)} className="mt-3 h-12 w-full rounded-2xl border border-lilac-200 bg-white px-4 dark:border-night-600 dark:bg-night-900" />
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div className="rounded-3xl bg-lilac-50 p-4 dark:bg-night-900"><Slider label="My prediction" value={pred} min={1} max={120} onChange={setPred} format={(v) => v + " min"} /></div>
        <div className="rounded-3xl bg-mint-100/40 p-4 dark:bg-mint-600/10">
          <p className="text-sm font-medium text-ink-soft dark:text-lilac-100">Optional timer</p>
          <p className="font-display text-4xl font-semibold tabular-nums" aria-live="off">{String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {!running ? <Btn size="sm" icon="Play" onClick={() => { startRef.current = Date.now() - elapsed; setRunning(true); setSaved(null); }}>{elapsed ? "Resume" : "Start"}</Btn> : <Btn size="sm" icon="Pause" onClick={() => setRunning(false)}>Pause</Btn>}
            <Btn size="sm" variant="soft" icon="Square" disabled={!elapsed} onClick={() => { setRunning(false); const a = Math.max(1, Math.round(elapsed / 60000)); setActual(a); save(a); setElapsed(0); }}>Stop and save</Btn>
          </div>
        </div>
      </div>
      <div className="mt-5 rounded-3xl border border-lilac-100 p-4 dark:border-night-600">
        <Slider label="Or enter the actual time afterwards" value={actual} min={1} max={120} onChange={setActual} format={(v) => v + " min"} />
        <Btn className="mt-3" icon="Save" onClick={() => save(actual)}>Save result</Btn>
      </div>
      {saved && (
        <div role="status" className="mt-5 rounded-3xl bg-white p-4 dark:bg-night-900">
          <p className="font-semibold">Predicted {saved.p} min, actual {saved.a} min.</p>
          <div className="mt-3 space-y-2" aria-hidden>
            <div className="flex items-center gap-2"><span className="w-20 text-xs">Predicted</span><div className="h-4 rounded-full bg-lilac-400" style={{ width: Math.min(100, (saved.p / Math.max(saved.p, saved.a)) * 100) + "%" }} /></div>
            <div className="flex items-center gap-2"><span className="w-20 text-xs">Actual</span><div className="h-4 rounded-full bg-mint-400" style={{ width: Math.min(100, (saved.a / Math.max(saved.p, saved.a)) * 100) + "%" }} /></div>
          </div>
          <p className="mt-3 text-sm text-ink-soft dark:text-lilac-100">{saved.a === saved.p ? "Exactly as predicted." : saved.a > saved.p ? "It took " + (saved.a - saved.p) + " min longer than predicted. Useful to know for planning." : "It took " + (saved.p - saved.a) + " min less than predicted."} Check 'My patterns' after a few logs.</p>
        </div>
      )}
    </div>
  );
}
