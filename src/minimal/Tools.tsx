import React, { useState } from "react";
import { MATHS_TOOLS, toolById } from "../content/tools";
import { useStore } from "../lib/store";
import { go } from "../lib/router";

function Tool({ id, challengeId }: { id: string; challengeId?: string }) {
  const { data, update } = useStore();
  const t = toolById(id)!;
  const [showAnswer, setShowAnswer] = useState(false);
  const doneIds = new Set((data.toolChallengesDone || []).map((x) => x.id));
  const ci = challengeId ? t.challenges.findIndex((c) => c.id === challengeId) : -1;
  const c = ci >= 0 ? t.challenges[ci] : undefined;
  const launch = (
    <a className="m-btn" href={t.url} target="_blank" rel="noopener noreferrer" data-testid={"launch-" + t.id}>Open {t.name}<span className="sr-only"> (opens in a new tab)</span></a>
  );
  if (c) {
    const done = doneIds.has(c.id);
    return (
      <div style={{ paddingTop: 20 }}>
        <p className="m-kicker">{t.name} · Challenge {ci + 1} of {t.challenges.length}</p>
        <h1 className="m-h2" data-testid="challenge-title">{c.title}</h1>
        <p className="m-lead">{c.context}</p>
        <div style={{ marginTop: 20 }}>{launch}</div>
        <p className="m-muted" style={{ marginTop: 8 }}>Opens in a new tab. Come back here when you are done.</p>
        <ol className="m-prose" style={{ paddingLeft: 22, listStyle: "decimal", marginTop: 24 }}>{c.steps.map((s) => <li key={s}>{s}</li>)}</ol>
        <div style={{ marginTop: 12, paddingTop: 16, borderTop: "1px solid var(--line)" }}>
          <p style={{ fontWeight: 650, margin: 0 }}>{c.answer ? "Check your answer" : "Reflect"}</p>
          <p style={{ margin: "6px 0 0", color: "var(--soft)" }}>{c.check}</p>
          {c.answer && (showAnswer
            ? <p role="status" style={{ marginTop: 8 }} data-testid="tool-answer"><b>Answer:</b> {c.answer}</p>
            : <button className="m-link" style={{ marginTop: 8 }} onClick={() => setShowAnswer(true)} data-testid="tool-show-answer">Show the answer</button>)}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 28 }}>
          <button className={"m-btn " + (done ? "m-btn-quiet" : "")} data-testid="challenge-done" onClick={() => { if (!done) update((d) => ({ ...d, toolChallengesDone: [...(d.toolChallengesDone || []), { id: c.id, tool: t.id, ts: Date.now() }] })); }}>
            {done ? "Done ✓" : "I finished this"}
          </button>
          {ci < t.challenges.length - 1 && <button className="m-btn m-btn-quiet" onClick={() => go("/tools/" + t.id + "/" + t.challenges[ci + 1].id)} data-testid="challenge-next">Next challenge</button>}
        </div>
      </div>
    );
  }
  return (
    <div style={{ paddingTop: 20 }}>
      <p className="m-kicker">Visual Tools</p>
      <h1 className="m-h2" data-testid="tool-title">{t.name}</h1>
      <p className="m-lead">{t.description}</p>
      <div style={{ marginTop: 20 }}>{launch}</div>
      <img src={import.meta.env.BASE_URL + t.image} alt={t.imageAlt} loading="lazy" width={1200} height={760} style={{ width: "100%", height: "auto", marginTop: 24, borderRadius: 14, border: "1px solid var(--line)" }} />
      {t.setup.length > 0 && (
        <details style={{ marginTop: 20 }}>
          <summary className="m-link" style={{ minHeight: 32 }}>How to set it up</summary>
          <ol className="m-prose" style={{ paddingLeft: 22, listStyle: "decimal", marginTop: 8, fontSize: 16 }}>{t.setup.map((s) => <li key={s}>{s}</li>)}</ol>
        </details>
      )}
      <h2 style={{ fontSize: 16, fontWeight: 650, margin: "32px 0 4px" }}>Guided challenges</h2>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, borderTop: "1px solid var(--line)" }}>
        {t.challenges.map((ch, i) => (
          <li key={ch.id}>
            <button className="m-row" onClick={() => go("/tools/" + t.id + "/" + ch.id)} data-testid={"challenge-" + ch.id}>
              <span><span className="m-row-title">{i + 1}. {ch.title}</span><span className="m-row-sub">About {ch.mins} min{doneIds.has(ch.id) ? " · Done" : ""}</span></span>
              <span className="m-arrow" aria-hidden>›</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Tools({ id, challengeId }: { id?: string; challengeId?: string }) {
  const { data } = useStore();
  if (id && toolById(id)) return <Tool id={id} challengeId={challengeId} />;
  const doneIds = new Set((data.toolChallengesDone || []).map((x) => x.id));
  return (
    <div style={{ paddingTop: 20 }}>
      <p className="m-kicker">Step 03</p>
      <h1 className="m-h2">Visual Tools</h1>
      <p className="m-lead">Choose one tool. Each comes with a few guided challenges.</p>
      <ul style={{ listStyle: "none", margin: "24px 0 0", padding: 0, borderTop: "1px solid var(--line)" }}>
        {MATHS_TOOLS.map((t) => {
          const done = t.challenges.filter((c) => doneIds.has(c.id)).length;
          return (
            <li key={t.id}>
              <button className="m-row" onClick={() => go("/tools/" + t.id)} data-testid={"tool-" + t.id}>
                <span><span className="m-row-title">{t.name}</span><span className="m-row-sub">{t.tagline}{done ? " · " + done + " of " + t.challenges.length + " done" : ""}</span></span>
                <span className="m-arrow" aria-hidden>›</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="m-muted" style={{ marginTop: 24 }}>Tools are free web apps from The Math Learning Center and need an internet connection.</p>
    </div>
  );
}
