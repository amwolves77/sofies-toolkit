import React from "react";
import { go } from "../lib/router";
import { useStore } from "../lib/store";
import { LESSONS } from "../content/lessons";

const STEPS = [
  { n: "01", title: "Understand Your Brain", text: "Short, honest lessons about how your brain handles numbers.", action: "Start reading", path: "" },
  { n: "02", title: "Practice", text: "Interactive exercises, one at a time, at your own pace.", action: "Start practising", path: "/practice" },
  { n: "03", title: "Visual Tools", text: "See maths on screen with hands-on visual tools.", action: "Open the tools", path: "/tools" },
  { n: "04", title: "Routine & Notes", text: "A simple daily checklist, your strategies and a private journal.", action: "Open my routine", path: "/notes" },
];

export default function Home() {
  const { data } = useStore();
  const nextLesson = Math.max(1, LESSONS.findIndex((l) => !data.lessonsRead.includes(l.id)) + 1);
  return (
    <div style={{ paddingTop: 56 }}>
      <header style={{ marginBottom: 36 }}>
        <p className="m-kicker">A calm copy of My Brilliant Brain</p>
        <h1 className="m-h1">Sofie's Toolkit</h1>
        <p className="m-lead">Hi Sofie. Four simple steps, in order. Take one at a time.</p>
      </header>
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 16 }}>
        {STEPS.map((s) => {
          const path = s.n === "01" ? "/understand/" + nextLesson : s.path;
          return (
            <li key={s.n} className="m-card" data-testid={"step-" + s.n}>
              <p className="m-kicker" style={{ marginBottom: 6 }}>{s.n}</p>
              <h2 className="m-h2" style={{ fontSize: 21 }}>{s.title}</h2>
              <p className="m-lead" style={{ marginTop: 6, fontSize: 15 }}>{s.text}</p>
              <button className="m-btn" style={{ marginTop: 18 }} onClick={() => go(path)} data-testid={"open-" + s.n}>{s.action}</button>
            </li>
          );
        })}
      </ol>
      <p className="m-muted" style={{ marginTop: 32, textAlign: "center" }}>Private. Everything stays on this device.</p>
    </div>
  );
}
