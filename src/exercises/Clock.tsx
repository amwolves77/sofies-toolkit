import React, { useRef, useState } from "react";
import { defaultRng } from "../lib/rng";
import { genSetTime, genClockTime, gen24h, checkConvert, genScenario, sameOnFace, words } from "../generators/clock";
import { clockFace, minuteAngle, hourAngle, norm, to12, duration } from "../lib/time";
import { AnswerInput, Btn, Hint, Stepper } from "../components/ui";
import { ExProps, useQuestion, Outcome, Prompt } from "./common";

/** Interactive analogue clock. value is minutes on the face (0..719). */
export function ClockFace({ value, onChange, snap = 5, size = 260, label = "Analogue clock" }: { value: number; onChange?: (v: number) => void; snap?: number; size?: number; label?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const drag = useRef<null | "min" | "hour">(null);
  const angleOf = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
    return ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360;
  };
  const move = (e: React.PointerEvent) => {
    if (!drag.current || !onChange) return;
    const a = angleOf(e);
    if (drag.current === "min") {
      let m = Math.round(a / 6 / snap) * snap % 60;
      const cur = norm(value) % 720, curM = cur % 60;
      let h = Math.floor(cur / 60);
      if (curM >= 45 && m < 15) h += 1;
      if (curM < 15 && m >= 45) h -= 1;
      onChange(norm(h * 60 + m) % 720);
    } else {
      const total = Math.round((a * 2) / snap) * snap;
      onChange(total % 720);
    }
  };
  const ma = minuteAngle(value), ha = hourAngle(value);
  const hand = (ang: number, len: number) => ({ x: 100 + len * Math.sin((ang * Math.PI) / 180), y: 100 - len * Math.cos((ang * Math.PI) / 180) });
  const mEnd = hand(ma, 70), hEnd = hand(ha, 46);
  return (
    <svg ref={ref} viewBox="0 0 200 200" width={size} height={size} className="max-w-full touch-none select-none" role="img" aria-label={label + ", showing " + clockFace(value)}
      onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerLeave={() => (drag.current = null)}>
      <defs><radialGradient id="cf" cx="50%" cy="40%"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#efebff" /></radialGradient></defs>
      <circle cx="100" cy="100" r="96" fill="url(#cf)" stroke="#c5b8ff" strokeWidth="4" />
      {Array.from({ length: 60 }, (_, i) => { const p1 = hand(i * 6, i % 5 ? 86 : 80), p2 = hand(i * 6, 90); return <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={i % 5 ? "#c5b8ff" : "#6d5dfc"} strokeWidth={i % 5 ? 1 : 2.5} />; })}
      {Array.from({ length: 12 }, (_, i) => { const p = hand((i + 1) * 30, 66); return <text key={i} x={p.x} y={p.y + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill="#1f1d3a">{i + 1}</text>; })}
      <line x1="100" y1="100" x2={hEnd.x} y2={hEnd.y} stroke="#1f1d3a" strokeWidth="7" strokeLinecap="round" />
      <line x1="100" y1="100" x2={mEnd.x} y2={mEnd.y} stroke="#6d5dfc" strokeWidth="4.5" strokeLinecap="round" />
      {onChange && <>
        <circle cx={hEnd.x} cy={hEnd.y} r="13" fill="#1f1d3a" fillOpacity="0.15" className="cursor-grab" tabIndex={0} role="slider" aria-label="Hour hand" aria-valuenow={Math.floor(value / 60) || 12} aria-valuetext={clockFace(value)}
          onPointerDown={(e) => { drag.current = "hour"; (e.target as Element).setPointerCapture?.(e.pointerId); }}
          onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); onChange(norm(value + 60) % 720); } if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); onChange(norm(value - 60) % 720); } }} />
        <circle cx={mEnd.x} cy={mEnd.y} r="13" fill="#6d5dfc" fillOpacity="0.25" className="cursor-grab" tabIndex={0} role="slider" aria-label="Minute hand" aria-valuenow={value % 60} aria-valuetext={clockFace(value)}
          onPointerDown={(e) => { drag.current = "min"; (e.target as Element).setPointerCapture?.(e.pointerId); }}
          onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); onChange(norm(value + snap) % 720); } if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); onChange(norm(value - snap) % 720); } }} />
      </>}
      <circle cx="100" cy="100" r="5" fill="#6d5dfc" />
    </svg>
  );
}
function ClockControls({ value, onChange, snap }: { value: number; onChange: (v: number) => void; snap: number }) {
  return (
    <div className="mt-2 flex flex-wrap justify-center gap-2">
      <Stepper label="hours" value={Math.floor(value / 60) || 12} min={-99} max={99} onChange={(h) => onChange(norm(value + ((h - (Math.floor(value / 60) || 12)) * 60)) % 720)} />
      <Stepper label="minutes" value={value % 60} min={-99} max={999} step={snap} format={(m) => String(m).padStart(2, "0")} onChange={(m) => onChange(norm(value + (m - (value % 60))) % 720)} />
    </div>
  );
}
function SetIt({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genSetTime(defaultRng, level), report);
  const t = q.task;
  const [v, setV] = useState(0);
  const next = () => { setV(0); q.next(); };
  return (
    <div>
      <Prompt sub="Drag the long minute hand and the short hour hand, or use the buttons.">Set the clock to <b className="text-butter-600">{t.prompt}</b></Prompt>
      <div className="flex flex-col items-center"><ClockFace value={v} onChange={(x) => { setV(x); if (q.state === "wrong") q.setState(null); }} snap={t.snap} /><ClockControls value={v} onChange={setV} snap={t.snap} /></div>
      <Hint show={hints}>The minute hand points to {t.target % 60 === 0 ? "the 12" : "the " + ((t.target % 60) / 5 === Math.floor((t.target % 60) / 5) ? (t.target % 60) / 5 : "space after the " + Math.floor((t.target % 60) / 5))}. The hour hand sits {t.target % 60 === 0 ? "right on" : "a bit past"} the {Math.floor(t.target / 60) || 12}.</Hint>
      {q.state !== "right" && <div className="mt-3 flex justify-center"><Btn icon="Check" onClick={() => q.mark(sameOnFace(v, t.target))}>Check</Btn></div>}
      <Outcome q={{ ...q, next }} lines={[t.prompt + " is " + clockFace(t.target) + ".", "Minute hand: each number is 5 minutes. Hour hand: moves slowly between numbers as the hour goes on."]}>{clockFace(t.target)}, that is {words(t.target)}.</Outcome>
    </div>
  );
}
function ReadIt({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genClockTime(defaultRng, level), report);
  const t = q.task;
  const [val, setVal] = useState("");
  const next = () => { setVal(""); q.next(); };
  const ok = (s: string) => { const m = s.trim().match(/^(\d{1,2})[:.](\d{2})$/); if (!m) return false; const h = +m[1] % 12, mm = +m[2]; return mm < 60 && sameOnFace(h * 60 + mm, t); };
  return (
    <div>
      <Prompt sub="Type it like 4:35.">What time does the clock show?</Prompt>
      <div className="flex justify-center"><ClockFace value={t} /></div>
      {q.state !== "right" && <div className="mt-3 flex justify-center"><AnswerInput label="Time" mode="text" value={val} onChange={setVal} onSubmit={() => q.mark(ok(val))} /></div>}
      <Hint show={hints}>Read the short hand first (the hour it has passed), then the long hand counting in fives.</Hint>
      <Outcome q={{ ...q, next }} lines={["The hour hand has passed " + (Math.floor(t / 60) || 12) + ".", "The minute hand shows " + (t % 60) + " minutes.", "So it is " + clockFace(t) + ", " + words(t) + "."]}>{clockFace(t)}, or {words(t)}.</Outcome>
    </div>
  );
}
function Convert({ level, hints, report }: ExProps) {
  const q = useQuestion(() => gen24h(defaultRng, level), report);
  const t = q.task;
  const [val, setVal] = useState("");
  const next = () => { setVal(""); q.next(); };
  return (
    <div>
      <Prompt sub={t.from === "24" ? "Answer like 4:15 pm." : "Answer like 16:15."}>{t.prompt}</Prompt>
      <div className="flex justify-center"><ClockFace value={t.minutes % 720} size={200} /></div>
      {q.state !== "right" && <div className="mt-3 flex justify-center"><AnswerInput label="Converted time" mode="text" value={val} onChange={setVal} onSubmit={() => q.mark(checkConvert(t, val))} /></div>}
      <Hint show={hints}>{t.from === "24" ? "If the hour is 13 or more, take away 12 and it is pm. 00 is 12 am (midnight)." : "For pm times after 12:59 pm, add 12 to the hour. 12 am is 00."}</Hint>
      <Outcome q={{ ...q, next }} lines={["Answer: " + t.answer + ".", "24-hour time counts hours from midnight, 0 to 23."]}>{t.answer}.</Outcome>
    </div>
  );
}
function Scenario({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genScenario(defaultRng, level), report);
  const t = q.task;
  const [v, setV] = useState(() => t.given % 720);
  const [mins, setMins] = useState(0);
  const [val, setVal] = useState("");
  const next = () => { q.next(); setMins(0); setVal(""); setSynced(false); };
  const [synced, setSynced] = useState(true);
  if (!synced) { setV(q.task.given % 720); setSynced(true); }
  return (
    <div>
      <Prompt>{t.text}</Prompt>
      {t.answerType === "time" ? (
        <div className="flex flex-col items-center">
          <p className="mb-1 text-sm text-ink-mute">The clock starts at the time in the question. Move it to your answer.</p>
          <ClockFace value={v} onChange={(x) => { setV(x); if (q.state === "wrong") q.setState(null); }} snap={level === 3 ? 1 : 5} />
          <ClockControls value={v} onChange={setV} snap={level === 3 ? 1 : 5} />
          {q.state !== "right" && <Btn className="mt-3" icon="Check" onClick={() => q.mark(sameOnFace(v, t.answer))}>Check</Btn>}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="flex gap-4"><ClockFace value={t.given % 720} size={150} label="Now" /><ClockFace value={norm(t.given + t.answer) % 720} size={150} label="Event time" /></div>
          <Stepper label="minutes" value={mins} min={0} max={600} step={5} onChange={setMins} format={(m) => m + " min"} />
          {level === 3 && <AnswerInput label="Or type minutes" mode="numeric" value={val} onChange={setVal} onSubmit={() => q.mark(Number(val) === t.answer)} />}
          {q.state !== "right" && <Btn icon="Check" onClick={() => q.mark(mins === t.answer)}>Check</Btn>}
        </div>
      )}
      <Hint show={hints}>{t.answerType === "time" ? (t.kind === "finish" ? "Count forward. Jump to the next o'clock first if it helps." : "Work backwards from the event time. Take away the hours first, then the minutes.") : "Count on to the next full hour, then on to the event."}</Hint>
      <Outcome q={{ ...q, next }} lines={t.explain}>{t.answerType === "time" ? "You need to " + (t.kind === "finish" ? "finish at " : "go at ") + to12(t.answer) + "." : "It is " + duration(t.answer) + " away."}</Outcome>
    </div>
  );
}
export default function ClockMaster(p: ExProps) {
  if (p.mode === "read") return <ReadIt {...p} />;
  if (p.mode === "convert") return <Convert {...p} />;
  if (p.mode === "scenario") return <Scenario {...p} />;
  return <SetIt {...p} />;
}
