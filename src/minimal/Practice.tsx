import React, { useState } from "react";
import type { Level } from "../lib/rng";
import { EXERCISES, exerciseById } from "../content/exercises";
import { EXERCISE_COMPONENTS } from "../exercises/registry";
import { useStore } from "../lib/store";
import { go } from "../lib/router";

function todayExercise(attempts: { ex: string }[]): string {
  // Rotate through the exercises by day, starting from the first one not tried yet.
  const tried = new Set(attempts.map((a) => a.ex));
  const fresh = EXERCISES.find((e) => !tried.has(e.id));
  if (fresh) return fresh.id;
  return EXERCISES[Math.floor(Date.now() / 86400000) % EXERCISES.length].id;
}

function Exercise({ id }: { id: string }) {
  const { data, update } = useStore();
  const def = exerciseById(id)!;
  const level = (data.levels[def.id] || 1) as Level;
  const [mode, setMode] = useState(def.modes[0].id);
  const [hints, setHints] = useState(false);
  const Comp = EXERCISE_COMPONENTS[def.id];
  const report = (correct: boolean, extra?: { errPct?: number }) => {
    update((d) => ({ ...d, attempts: [...d.attempts.slice(-2999), { ex: def.id, mode, level, correct, hinted: hints, ts: Date.now(), ...(extra || {}) }] }));
  };
  return (
    <div style={{ paddingTop: 20 }}>
      <p className="m-kicker">Practice</p>
      <h1 className="m-h2" data-testid="exercise-title">{def.name}</h1>
      <p className="m-lead">{def.how}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", margin: "24px 0 16px" }}>
        {def.modes.length > 1 && (
          <label className="m-muted" style={{ display: "flex", alignItems: "center", gap: 8 }}>Activity
            <select className="m-select" style={{ width: "auto", minHeight: 42, padding: "6px 10px" }} value={mode} onChange={(e) => setMode(e.target.value)} data-testid="mode-select">
              {def.modes.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
            </select>
          </label>
        )}
        <label className="m-muted" style={{ display: "flex", alignItems: "center", gap: 8 }}>Level
          <select className="m-select" style={{ width: "auto", minHeight: 42, padding: "6px 10px" }} value={level} onChange={(e) => update((d) => ({ ...d, levels: { ...d.levels, [def.id]: Number(e.target.value) as Level } }))} data-testid="level-select">
            <option value={1}>Gentle</option><option value={2}>Steady</option><option value={3}>Stretch</option>
          </select>
        </label>
        <label className="m-muted" style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
          <input type="checkbox" checked={hints} onChange={(e) => setHints(e.target.checked)} style={{ width: 18, height: 18 }} /> Hints
        </label>
      </div>
      <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 16, padding: 20 }} data-testid="exercise-area">
        <Comp key={mode + "-" + level} level={level} mode={mode} hints={hints} visual={data.settings.visualAids} report={report} onEvent={(e) => update((d) => (d.events.includes(e) ? d : { ...d, events: [...d.events, e] }))} />
      </div>
    </div>
  );
}

export default function Practice({ id }: { id?: string }) {
  const { data } = useStore();
  if (id && exerciseById(id)) return <Exercise id={id} />;
  const todays = exerciseById(todayExercise(data.attempts))!;
  return (
    <div style={{ paddingTop: 20 }}>
      <p className="m-kicker">Step 02</p>
      <h1 className="m-h2">Practice</h1>
      <p className="m-lead">Start with today's exercise, or choose any skill below.</p>
      <div className="m-card" style={{ marginTop: 24 }}>
        <p className="m-kicker" style={{ marginBottom: 4 }}>Today's exercise</p>
        <p style={{ fontSize: 19, fontWeight: 650, margin: 0 }}>{todays.name}</p>
        <p className="m-lead" style={{ fontSize: 15, marginTop: 4 }}>{todays.skill}</p>
        <button className="m-btn" style={{ marginTop: 16 }} onClick={() => go("/practice/" + todays.id)} data-testid="today-exercise">Start</button>
      </div>
      <h2 style={{ fontSize: 16, fontWeight: 650, margin: "36px 0 4px" }}>All exercises</h2>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, borderTop: "1px solid var(--line)" }}>
        {EXERCISES.map((e) => (
          <li key={e.id}>
            <button className="m-row" onClick={() => go("/practice/" + e.id)} data-testid={"ex-" + e.id}>
              <span><span className="m-row-title">{e.name}</span><span className="m-row-sub">{e.skill}</span></span>
              <span className="m-arrow" aria-hidden>›</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
