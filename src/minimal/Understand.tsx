import React, { useEffect, useState } from "react";
import { LESSONS, DIFFICULTY_CARDS } from "../content/lessons";
import { RESOURCES } from "../content/resources";
import { useStore } from "../lib/store";
import { go } from "../lib/router";

function MythFact({ c }: { c: { statement: string; answer: boolean; why: string } }) {
  const [pick, setPick] = useState<boolean | null>(null);
  return (
    <div style={{ marginTop: 28, paddingTop: 20, borderTop: "1px solid var(--line)" }}>
      <p className="m-kicker">Myth or fact?</p>
      <p style={{ fontWeight: 600, fontSize: 17 }}>"{c.statement}"</p>
      <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
        <button className={"m-btn " + (pick === false ? "" : "m-btn-quiet")} onClick={() => setPick(false)}>Myth</button>
        <button className={"m-btn " + (pick === true ? "" : "m-btn-quiet")} onClick={() => setPick(true)}>Fact</button>
      </div>
      {pick !== null && <p role="status" style={{ marginTop: 12, color: "var(--soft)" }}><b>{pick === c.answer ? "Right. " : "Good guess, but no. "}</b>It is a {c.answer ? "fact" : "myth"}. {c.why}</p>}
    </div>
  );
}

export default function Understand({ n }: { n?: string }) {
  const { data, update } = useStore();
  const total = LESSONS.length;
  const idx = Math.min(total, Math.max(1, Number(n) || 1)) - 1;
  const l = LESSONS[idx];
  useEffect(() => {
    if (!data.lessonsRead.includes(l.id)) update((d) => ({ ...d, lessonsRead: [...d.lessonsRead, l.id] }));
  }, [l.id]);
  const sources = l.sources.map((id) => RESOURCES.find((r) => r.id === id)).filter(Boolean);
  return (
    <article style={{ paddingTop: 20 }}>
      <p className="m-kicker">Understand Your Brain · Lesson {idx + 1} of {total}</p>
      <h1 className="m-h2" data-testid="lesson-title">{l.title}</h1>
      <p className="m-lead">{l.id === "kinds" ? "Some skills are core maths skills. Others are associated skills that many people find tricky for lots of reasons." : l.intro}</p>
      <div className="m-prose" style={{ marginTop: 28 }}>
        {l.id === "kinds" ? (
          <ul style={{ listStyle: "none", paddingLeft: 0 }}>
            {DIFFICULTY_CARDS.map((c) => (
              <li key={c.id} style={{ padding: "12px 0", borderBottom: "1px solid var(--line)", margin: 0 }}>
                <b>{c.name}</b> <span className="m-muted">· {c.type === "core" ? "Core number skill" : "Associated skill"}</span>
                <span style={{ display: "block", color: "var(--soft)", fontSize: 16 }}>{c.text}</span>
              </li>
            ))}
          </ul>
        ) : l.sections.map((s) => (
          <section key={s.heading} style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 18, fontWeight: 650, margin: "0 0 6px", color: "var(--ink)" }}>{s.heading}</h2>
            <p>{s.body}</p>
            {s.bullets && <ul>{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
          </section>
        ))}
      </div>
      <div style={{ marginTop: 8, padding: "16px 18px", background: "var(--accent-soft)", borderRadius: 14 }}>
        <p className="m-kicker" style={{ marginBottom: 4 }}>Key idea</p>
        <p style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>{l.keyIdea}</p>
      </div>
      {l.check?.map((c) => <MythFact key={c.statement} c={c} />)}
      {sources.length > 0 && (
        <details style={{ marginTop: 28 }}>
          <summary className="m-muted" style={{ cursor: "pointer", minHeight: 32 }}>Sources ({sources.length})</summary>
          <ul style={{ paddingLeft: 18, marginTop: 8 }} className="m-muted">{sources.map((r) => <li key={r!.id}><a href={r!.url} target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent)" }}>{r!.title}</a> ({r!.org})</li>)}</ul>
        </details>
      )}
      <nav aria-label="Lesson navigation" style={{ display: "flex", justifyContent: "space-between", gap: 12, marginTop: 40, paddingTop: 20, borderTop: "1px solid var(--line)" }}>
        {idx > 0 ? <button className="m-btn m-btn-quiet" onClick={() => go("/understand/" + idx)} data-testid="lesson-prev">Previous</button> : <span />}
        {idx < total - 1
          ? <button className="m-btn" onClick={() => go("/understand/" + (idx + 2))} data-testid="lesson-next">Next</button>
          : <button className="m-btn" onClick={() => go("/practice")} data-testid="lesson-done">Next: Practice</button>}
      </nav>
    </article>
  );
}
