import React, { useEffect, useState } from "react";
import { STRATEGIES } from "../content/strategies";
import { useStore, today } from "../lib/store";
import { uid } from "../lib/rng";
import { go } from "../lib/router";

const CHECK_KEY = "brilliant-brain-minimal:checklist:v1";
const ITEMS = [
  { id: "read", label: "Read one short lesson" },
  { id: "practise", label: "Do one practice exercise" },
  { id: "tool", label: "Try one visual tool challenge" },
  { id: "note", label: "Write one line in my journal" },
];
function loadChecks(): Record<string, boolean> {
  try { const j = JSON.parse(localStorage.getItem(CHECK_KEY) || "null"); if (j && j.date === today()) return j.done || {}; } catch { /* ignore */ }
  return {};
}

function Checklist() {
  const [done, setDone] = useState<Record<string, boolean>>(loadChecks);
  useEffect(() => { try { localStorage.setItem(CHECK_KEY, JSON.stringify({ date: today(), done })); } catch { /* ignore */ } }, [done]);
  const count = ITEMS.filter((i) => done[i.id]).length;
  return (
    <section aria-labelledby="checklist-h">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <h2 id="checklist-h" style={{ fontSize: 16, fontWeight: 650, margin: 0 }}>Today's practice</h2>
        <span className="m-muted" data-testid="checklist-count">{count} of {ITEMS.length}</span>
      </div>
      <ul style={{ listStyle: "none", margin: "8px 0 0", padding: 0, borderTop: "1px solid var(--line)" }}>
        {ITEMS.map((i) => (
          <li key={i.id}>
            <label className={"m-check" + (done[i.id] ? " done" : "")}>
              <input type="checkbox" checked={!!done[i.id]} onChange={(e) => setDone({ ...done, [i.id]: e.target.checked })} data-testid={"check-" + i.id} />
              <span className="t">{i.label}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="m-muted" style={{ marginTop: 12 }}>The list starts fresh each day. No streaks, no pressure.</p>
    </section>
  );
}

function Strategies() {
  const { data, update } = useStore();
  const [text, setText] = useState("");
  return (
    <section aria-labelledby="strategies-h">
      <h2 id="strategies-h" style={{ fontSize: 16, fontWeight: 650, margin: 0 }}>My strategies</h2>
      <p className="m-muted" style={{ marginTop: 4 }}>Write down what works for you.</p>
      <form style={{ display: "flex", gap: 8, marginTop: 12 }} onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; update((d) => ({ ...d, myStrategies: [...d.myStrategies, { id: uid(), skill: "mental", text: text.trim(), note: "", ts: Date.now() }] })); setText(""); }}>
        <input className="m-input" aria-label="My strategy" placeholder="For example: write each step down" value={text} onChange={(e) => setText(e.target.value)} data-testid="strategy-input" />
        <button className="m-btn" type="submit" disabled={!text.trim()} data-testid="strategy-add">Add</button>
      </form>
      {data.myStrategies.length > 0 && (
        <ul style={{ listStyle: "none", margin: "12px 0 0", padding: 0 }} data-testid="my-strategies">
          {[...data.myStrategies].reverse().map((s) => (
            <li key={s.id} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "12px 4px", borderBottom: "1px solid var(--line)" }}>
              <span>{s.text}</span>
              <button className="m-muted" style={{ background: "none", border: 0, cursor: "pointer" }} onClick={() => update((d) => ({ ...d, myStrategies: d.myStrategies.filter((x) => x.id !== s.id) }))} aria-label={"Delete strategy: " + s.text}>Delete</button>
            </li>
          ))}
        </ul>
      )}
      <details style={{ marginTop: 24 }}>
        <summary className="m-link" style={{ minHeight: 32 }}>Ideas from the strategy library ({STRATEGIES.length})</summary>
        <ul style={{ listStyle: "none", margin: "8px 0 0", padding: 0 }}>
          {STRATEGIES.map((s) => (
            <li key={s.id} style={{ padding: "12px 4px", borderBottom: "1px solid var(--line)" }}>
              <b>{s.title}</b>
              <span style={{ display: "block", color: "var(--soft)", fontSize: 15 }}>{s.how}</span>
              {s.example && <span className="m-muted" style={{ display: "block" }}>Example: {s.example}</span>}
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}

function Journal() {
  const { data, update } = useStore();
  const [text, setText] = useState("");
  const entries = [...data.journal].sort((a, b) => b.ts - a.ts);
  return (
    <section aria-labelledby="journal-h">
      <h2 id="journal-h" style={{ fontSize: 16, fontWeight: 650, margin: 0 }}>Private journal</h2>
      <p className="m-muted" style={{ marginTop: 4 }}>Only you can see this. It stays on this device.</p>
      <textarea className="m-textarea" aria-label="Journal entry" placeholder="What went well today? What helped?" value={text} onChange={(e) => setText(e.target.value)} style={{ marginTop: 12 }} data-testid="journal-text" />
      <button className="m-btn" style={{ marginTop: 10 }} disabled={!text.trim()} data-testid="journal-save" onClick={() => { update((d) => ({ ...d, journal: [...d.journal, { id: uid(), prompt: "Journal", text: text.trim(), ts: Date.now() }] })); setText(""); }}>Save entry</button>
      <ul style={{ listStyle: "none", margin: "20px 0 0", padding: 0 }} data-testid="journal-entries">
        {entries.map((e) => (
          <li key={e.id} style={{ padding: "14px 4px", borderTop: "1px solid var(--line)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <span className="m-muted">{new Date(e.ts).toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" })}</span>
              <button className="m-muted" style={{ background: "none", border: 0, cursor: "pointer" }} onClick={() => update((d) => ({ ...d, journal: d.journal.filter((x) => x.id !== e.id) }))} aria-label="Delete journal entry">Delete</button>
            </div>
            <p style={{ margin: "4px 0 0", whiteSpace: "pre-wrap" }}>{e.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const TABS = [{ id: "routine", label: "Routine" }, { id: "strategies", label: "Strategies" }, { id: "journal", label: "Journal" }];
export default function Notes({ tab }: { tab?: string }) {
  const active = TABS.some((t) => t.id === tab) ? tab! : "routine";
  return (
    <div style={{ paddingTop: 20 }}>
      <p className="m-kicker">Step 04</p>
      <h1 className="m-h2">Routine & Notes</h1>
      <div className="m-tabs" role="tablist" aria-label="Routine and notes" style={{ marginTop: 24 }}>
        {TABS.map((t) => <button key={t.id} role="tab" aria-selected={active === t.id} className="m-tab" onClick={() => go("/notes/" + t.id)} data-testid={"tab-" + t.id}>{t.label}</button>)}
      </div>
      {active === "routine" && <Checklist />}
      {active === "strategies" && <Strategies />}
      {active === "journal" && <Journal />}
    </div>
  );
}
