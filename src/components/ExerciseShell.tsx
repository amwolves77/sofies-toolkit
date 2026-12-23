import React, { useState } from "react";
import type { Level } from "../lib/rng";
import { ExerciseDef } from "../content/exercises";
import { EXERCISE_COMPONENTS } from "../exercises/registry";
import { useStore } from "../lib/store";
import { Btn, Icon, Segmented, TagChip } from "./ui";

const CONF = ["Not yet", "A little", "Okay", "Fairly", "Very"];
export function ExerciseInfo({ def, open: initial = false }: { def: ExerciseDef; open?: boolean }) {
  const [open, setOpen] = useState(initial);
  return (
    <div className="rounded-3xl bg-white/70 p-4 dark:bg-night-800/70">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-h-[40px] w-full items-center justify-between gap-2 text-left font-semibold text-ink dark:text-white">
        <span className="flex items-center gap-2"><Icon name="Info" className="h-4.5 w-4.5 text-lilac-600" />About this exercise</span><Icon name={open ? "ChevronUp" : "ChevronDown"} />
      </button>
      {open && <dl className="mt-3 grid gap-3 text-[15px] sm:grid-cols-2">
        <div><dt className="font-semibold text-lilac-700 dark:text-lilac-200">What skill am I practising?</dt><dd className="text-ink-soft dark:text-lilac-100">{def.skill}</dd></div>
        <div><dt className="font-semibold text-lilac-700 dark:text-lilac-200">Why might this be useful?</dt><dd className="text-ink-soft dark:text-lilac-100">{def.why}</dd></div>
        <div><dt className="font-semibold text-lilac-700 dark:text-lilac-200">How to play</dt><dd className="text-ink-soft dark:text-lilac-100">{def.how}</dd></div>
        <div><dt className="font-semibold text-lilac-700 dark:text-lilac-200">In real life</dt><dd className="text-ink-soft dark:text-lilac-100">{def.realWorld}</dd></div>
        <div className="sm:col-span-2"><dt className="sr-only">Type</dt><dd><TagChip tag={def.tag} /></dd></div>
      </dl>}
    </div>
  );
}
export default function ExerciseShell({ def, target, onDone, initialMode }: { def: ExerciseDef; target?: number; onDone?: () => void; initialMode?: string }) {
  const { data, update } = useStore();
  const level = (data.levels[def.id] || 1) as Level;
  const [mode, setMode] = useState(initialMode || def.modes[0].id);
  const [hints, setHints] = useState(() => data.checkins.at(-1)?.mood === "frustrated");
  const [count, setCount] = useState(0);
  const [askConf, setAskConf] = useState(false);
  const [confDone, setConfDone] = useState(false);
  const Comp = EXERCISE_COMPONENTS[def.id];
  const visual = data.settings.visualAids;
  const report = (correct: boolean, extra?: { errPct?: number }) => {
    update((d) => ({ ...d, attempts: [...d.attempts.slice(-2999), { ex: def.id, mode, level, correct, hinted: hints, ts: Date.now(), ...(extra || {}) }], lastVisited: { path: "/lab/" + def.id, label: def.name, ts: Date.now() } }));
    const c = count + 1;
    setCount(c);
    if (!confDone && (c === (target || 5))) setAskConf(true);
  };
  const setLevel = (l: Level) => update((d) => ({ ...d, levels: { ...d.levels, [def.id]: l } }));
  const done = target !== undefined && count >= target;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Segmented label="Difficulty" value={level} onChange={(v) => setLevel(v as Level)} options={[{ value: 1, label: "Gentle" }, { value: 2, label: "Steady" }, { value: 3, label: "Stretch" }]} />
        <label className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-2xl bg-sky-100/60 px-3 text-sm font-semibold text-sky-600 dark:bg-sky-600/15 dark:text-sky-200"><input type="checkbox" checked={hints} onChange={(e) => setHints(e.target.checked)} className="h-4 w-4 accent-sky-600" />Hints</label>
        <label className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-2xl bg-peach-100/60 px-3 text-sm font-semibold text-peach-600 dark:bg-peach-600/15 dark:text-peach-200"><input type="checkbox" checked={visual} onChange={(e) => update((d) => ({ ...d, settings: { ...d.settings, visualAids: e.target.checked } }))} className="h-4 w-4 accent-peach-600" />Visual aids</label>
        {target !== undefined && <span className="ml-auto rounded-full bg-lilac-100 px-3 py-1 text-sm font-semibold text-lilac-700 dark:bg-night-700 dark:text-lilac-200">{Math.min(count, target)} of {target} done</span>}
      </div>
      {def.modes.length > 1 && <div className="mb-4 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Activity">{def.modes.map((m) => <button key={m.id} role="tab" aria-selected={m.id === mode} onClick={() => setMode(m.id)} className={"min-h-[40px] shrink-0 rounded-full px-4 text-sm font-semibold transition " + (m.id === mode ? "bg-ink text-white dark:bg-white dark:text-ink" : "bg-white text-ink-soft hover:bg-lilac-100 dark:bg-night-800 dark:text-lilac-100")}>{m.label}</button>)}</div>}
      <div className="rounded-4xl border border-lilac-100 bg-white p-4 shadow-[0_8px_40px_-20px_rgba(80,60,160,0.35)] sm:p-6 dark:border-night-600 dark:bg-night-800" data-testid="exercise-area">
        <Comp key={mode + "-" + level} level={level} mode={mode} hints={hints} visual={visual} report={report} onEvent={(e) => update((d) => (d.events.includes(e) ? d : { ...d, events: [...d.events, e] }))} />
      </div>
      {askConf && !confDone && (
        <div className="mt-4 rounded-3xl bg-lilac-50 p-4 dark:bg-night-800 animate-rise" role="group" aria-label="Confidence reflection">
          <p className="font-semibold">Quick reflection: how confident do you feel with this skill right now?</p>
          <p className="text-xs text-ink-mute">Optional. This is about how you feel, which is different from your answers.</p>
          <div className="mt-2 flex flex-wrap gap-2">{CONF.map((c, i) => <Btn key={c} size="sm" variant="outline" onClick={() => { update((d) => ({ ...d, confidence: [...d.confidence, { ex: def.id, rating: i + 1, ts: Date.now() }] })); setConfDone(true); }}>{c}</Btn>)}<Btn size="sm" variant="ghost" onClick={() => setConfDone(true)}>Skip</Btn></div>
        </div>
      )}
      {confDone && askConf && <p className="mt-3 text-sm text-mint-600">Thanks. Saved privately on this device.</p>}
      {done && onDone && <div className="mt-4 flex justify-end"><Btn size="lg" icon="ArrowRight" onClick={onDone}>Continue session</Btn></div>}
    </div>
  );
}
