import React, { useRef, useState } from "react";
import { TEMPLATES, validOrder, schedule, totalMins } from "../generators/planner";
import { shuffle, defaultRng, uid } from "../lib/rng";
import { to12, duration } from "../lib/time";
import { useStore } from "../lib/store";
import { Btn, Chip, Hint, Icon, Stepper } from "../components/ui";
import { ExProps, Prompt } from "./common";

export default function Planner({ hints, report }: ExProps) {
  const { data, update } = useStore();
  const [tid, setTid] = useState(TEMPLATES[0].id);
  const tpl = TEMPLATES.find((t) => t.id === tid)!;
  const [order, setOrder] = useState<string[]>(() => shuffle(defaultRng, tpl.tasks.map((t) => t.id)));
  const [mins, setMins] = useState<Record<string, number>>(() => Object.fromEntries(tpl.tasks.map((t) => [t.id, 30])));
  const [start, setStart] = useState(15 * 60);
  const [avail, setAvail] = useState(tpl.available);
  const [checked, setChecked] = useState<null | { ok: boolean; problems: string[] }>(null);
  const [firstTry, setFirstTry] = useState(true);
  const [actual, setActual] = useState<Record<string, number>>({});
  const dragId = useRef<string | null>(null);
  const choose = (id: string) => {
    const t = TEMPLATES.find((x) => x.id === id)!;
    setTid(id); setOrder(shuffle(defaultRng, t.tasks.map((x) => x.id))); setMins(Object.fromEntries(t.tasks.map((x) => [x.id, 30]))); setAvail(t.available); setChecked(null); setFirstTry(true); setActual({});
  };
  const move = (i: number, d: number) => { const j = i + d; if (j < 0 || j >= order.length) return; const o = [...order]; [o[i], o[j]] = [o[j], o[i]]; setOrder(o); setChecked(null); };
  const name = (id: string) => tpl.tasks.find((t) => t.id === id)!.name;
  const slots = schedule(order, mins, start);
  const tot = totalMins(mins);
  const check = () => { const r = validOrder(order, tpl.tasks); setChecked(r); if (firstTry) { report(r.ok); setFirstTry(false); } };
  return (
    <div>
      <Prompt sub="Reorder the steps by dragging or with the arrows, estimate minutes, and check the plan fits your time.">Plan a project</Prompt>
      <div className="flex flex-wrap gap-2">{TEMPLATES.map((t) => <Chip key={t.id} active={t.id === tid} onClick={() => choose(t.id)}>{t.name}</Chip>)}</div>
      <ol className="mt-4 space-y-2">
        {order.map((id, i) => (
          <li key={id} draggable onDragStart={() => (dragId.current = id)} onDragOver={(e) => e.preventDefault()} onDrop={() => { const from = order.indexOf(dragId.current!); if (from < 0) return; const o = [...order]; o.splice(from, 1); o.splice(i, 0, dragId.current!); setOrder(o); setChecked(null); }}
            className="flex flex-wrap items-center gap-2 rounded-2xl border border-lilac-100 bg-white p-2.5 dark:border-night-600 dark:bg-night-900">
            <Icon name="GripVertical" className="h-5 w-5 cursor-grab text-ink-mute" />
            <span className="w-6 text-sm font-bold text-lilac-700">{i + 1}</span>
            <span className="min-w-[140px] flex-1 font-medium">{name(id)}</span>
            <Stepper label={"minutes for " + name(id)} value={mins[id]} min={5} max={240} step={5} onChange={(v) => setMins({ ...mins, [id]: v })} format={(v) => v + "m"} />
            <span className="flex gap-1"><button aria-label={"Move " + name(id) + " up"} onClick={() => move(i, -1)} className="h-10 w-10 rounded-xl bg-lilac-100 text-lilac-700 dark:bg-night-700"><Icon name="ChevronUp" className="mx-auto h-5 w-5" /></button><button aria-label={"Move " + name(id) + " down"} onClick={() => move(i, 1)} className="h-10 w-10 rounded-xl bg-lilac-100 text-lilac-700 dark:bg-night-700"><Icon name="ChevronDown" className="mx-auto h-5 w-5" /></button></span>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <label className="text-sm font-medium">Start time <input type="time" value={String(Math.floor(start / 60)).padStart(2, "0") + ":" + String(start % 60).padStart(2, "0")} onChange={(e) => { const [h, m] = e.target.value.split(":").map(Number); if (!isNaN(h)) setStart(h * 60 + m); }} className="ml-1 h-11 rounded-xl border border-lilac-200 px-2 dark:bg-night-900" /></label>
        <Stepper label="time available" value={avail} min={15} max={600} step={15} onChange={setAvail} format={(v) => duration(v)} />
      </div>
      <Hint show={hints}>Ask of each step: what has to be done before this one can start?</Hint>
      <Btn className="mt-4" icon="ListChecks" onClick={check}>Check my plan</Btn>
      {checked && (
        <div role="status" className="mt-4 space-y-3">
          <div className={"rounded-2xl p-4 " + (checked.ok ? "bg-mint-100 text-mint-600" : "bg-butter-100 text-butter-600")}>{checked.ok ? "The order works." : checked.problems.join(" ")}</div>
          <div className={"rounded-2xl p-4 " + (tot <= avail ? "bg-mint-100/60 text-mint-600" : "bg-rose-100 text-rose-600")}>Total {duration(tot)} of {duration(avail)} available. {tot <= avail ? "It fits, with " + duration(avail - tot) + " spare." : "It is " + duration(tot - avail) + " over. Could a step be shorter, or split across two days?"}</div>
          <ul className="rounded-2xl bg-white p-4 text-sm dark:bg-night-900">{slots.map((s) => <li key={s.id} className="flex justify-between gap-3 py-1"><span>{name(s.id)}</span><span className="tabular-nums text-ink-mute">{to12(s.start)} to {to12(s.end)}</span></li>)}</ul>
          {checked.ok && (
            <div className="rounded-2xl border border-lilac-100 p-4 dark:border-night-600">
              <p className="font-semibold">After the project: how long did each step really take?</p>
              <div className="mt-2 space-y-2">{order.map((id) => <div key={id} className="flex flex-wrap items-center justify-between gap-2 text-sm"><span>{name(id)} <span className="text-ink-mute">(planned {mins[id]}m)</span></span><Stepper label={"actual minutes for " + name(id)} value={actual[id] ?? mins[id]} min={0} max={480} step={5} onChange={(v) => setActual({ ...actual, [id]: v })} format={(v) => v + "m"} /></div>)}</div>
              <Btn size="sm" className="mt-3" icon="Save" onClick={() => update((d) => ({ ...d, plans: [...d.plans, { id: uid(), template: tid, order, mins, actual: Object.fromEntries(order.map((id) => [id, actual[id] ?? mins[id]])), start, ts: Date.now() }] }))}>Save plan and actual times</Btn>
              {data.plans.length > 0 && <p className="mt-2 text-xs text-ink-mute">{data.plans.length} saved {data.plans.length === 1 ? "plan" : "plans"}. Planned versus actual appears in My Progress.</p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
