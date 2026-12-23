import React, { useState } from "react";
import { defaultRng } from "../lib/rng";
import { genBudget, checkBudget, genChange, genDiscount, genUnit, parseMoney, total, ShelfItem } from "../generators/shopping";
import { money } from "../lib/time";
import { AnswerInput, Btn, Hint, Icon, Slider } from "../components/ui";
import { ExProps, useQuestion, Outcome, Prompt } from "./common";

function Product({ p, onClick, inBasket }: { p: ShelfItem; onClick?: () => void; inBasket?: boolean }) {
  return (
    <button onClick={onClick} aria-pressed={inBasket} className={"flex min-h-[96px] flex-col items-start justify-between rounded-2xl border-2 p-3 text-left transition hover:-translate-y-0.5 " + (inBasket ? "border-peach-400 bg-peach-100/70 dark:bg-peach-600/20" : "border-lilac-100 bg-white dark:border-night-600 dark:bg-night-900")}>
      <span className="flex items-center gap-2"><span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-peach-100 text-peach-600 dark:bg-peach-600/25"><Icon name={p.icon} className="h-4.5 w-4.5" /></span><span className="text-sm font-semibold leading-tight text-ink dark:text-white">{p.name}</span></span>
      <span className="mt-2 rounded-lg bg-butter-200 px-2 py-0.5 font-bold text-ink">{money(p.price)}</span>
    </button>
  );
}
function Budget({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genBudget(defaultRng, level), report);
  const t = q.task;
  const [basket, setBasket] = useState<string[]>([]);
  const [est, setEst] = useState(0);
  const [phase, setPhase] = useState<"shop" | "estimate" | "done">("shop");
  const [msg, setMsg] = useState("");
  const next = () => { setBasket([]); setEst(0); setPhase("shop"); setMsg(""); q.next(); };
  const items = t.shelf.filter((p) => basket.includes(p.id));
  const sum = total(items);
  return (
    <div>
      <Prompt sub="Tap items to add or remove them. Estimate your total before checkout.">Buy exactly {t.count} items with {money(t.budget)}</Prompt>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">{t.shelf.map((p) => <Product key={p.id} p={p} inBasket={basket.includes(p.id)} onClick={() => { if (phase !== "shop") return; setBasket((b) => (b.includes(p.id) ? b.filter((x) => x !== p.id) : [...b, p.id])); }} />)}</div>
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-peach-100/50 p-3 dark:bg-peach-600/10"><Icon name="ShoppingBasket" /><span className="font-semibold">{basket.length} of {t.count} items</span>{phase === "done" && <span className="font-semibold">Total {money(sum)}</span>}</div>
      {phase === "shop" && <Btn className="mt-3" icon="Calculator" disabled={basket.length === 0} onClick={() => setPhase("estimate")}>Go to checkout</Btn>}
      {phase === "estimate" && (
        <div className="mt-4 rounded-3xl bg-white p-4 dark:bg-night-900">
          <Slider label="Estimate your total first" value={est} min={0} max={t.budget / 100 + 15} onChange={setEst} format={(v) => "$" + v} />
          <div className="mt-3 flex gap-2"><Btn icon="ScanLine" onClick={() => { const r = checkBudget(t, items); setMsg("Your estimate: $" + est + ". " + r.reason + (Math.abs(est * 100 - sum) <= 200 ? " Your estimate was within $2. Nice." : "")); q.mark(r.ok, { errPct: sum ? Math.round((Math.abs(est * 100 - sum) / sum) * 100) : 0 }); setPhase("done"); }}>Scan items</Btn><Btn variant="ghost" onClick={() => setPhase("shop")}>Back to shelf</Btn></div>
        </div>
      )}
      {phase === "done" && q.state === "wrong" && <Btn className="mt-3" variant="soft" icon="RotateCcw" onClick={() => { setPhase("shop"); q.setState(null); }}>Change my basket</Btn>}
      <Hint show={hints}>Round each price to the nearest dollar and keep a running total. Cheaper items leave room for one treat.</Hint>
      {msg && <p className="mt-3 text-sm text-ink-soft dark:text-lilac-100">{msg}</p>}
      <Outcome q={{ ...q, next }} lines={[items.map((i) => money(i.price)).join(" + ") + " = " + money(sum) + ".", "Budget " + money(t.budget) + "."]}>Great shopping. You stayed within budget.</Outcome>
    </div>
  );
}
function Change({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genChange(defaultRng, level), report);
  const t = q.task;
  const [val, setVal] = useState("");
  const next = () => { setVal(""); q.next(); };
  return (
    <div>
      <Prompt sub={t.cash ? "Paying cash in Australia: totals are rounded to the nearest 5 cents." : undefined}>You pay with a {money(t.paid)} note. How much change do you get?</Prompt>
      <ul className="mb-3 space-y-1.5 rounded-2xl bg-white p-4 font-mono text-[15px] dark:bg-night-900">{t.items.map((i) => <li key={i.id} className="flex justify-between gap-3"><span>{i.name}</span><span>{money(i.price)}</span></li>)}<li className="flex justify-between border-t border-dashed border-lilac-200 pt-1.5 font-bold"><span>Total</span><span>{money(t.total)}</span></li></ul>
      {q.state !== "right" && <AnswerInput label="Change" prefix="$" value={val} onChange={setVal} onSubmit={() => q.mark(parseMoney(val) === t.answer)} />}
      <Hint show={hints}>Count up from {money(t.rounded)} to the next dollar, then to {money(t.paid)}.</Hint>
      <Outcome q={{ ...q, next }} lines={[...(t.cash && t.rounded !== t.total ? ["Cash rounding: " + money(t.total) + " becomes " + money(t.rounded) + "."] : []), money(t.paid) + " - " + money(t.rounded) + " = " + money(t.answer) + "."]}>Your change is {money(t.answer)}.</Outcome>
    </div>
  );
}
function Discount({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genDiscount(defaultRng, level), report);
  const t = q.task;
  const [val, setVal] = useState("");
  const next = () => { setVal(""); q.next(); };
  return (
    <div>
      <Prompt>{t.name}: was {money(t.price)}, now <span className="rounded-lg bg-rose-100 px-2 text-rose-600">{t.pct}% off</span>. What is the sale price?</Prompt>
      <div className="mb-4 h-6 overflow-hidden rounded-full bg-lilac-100 dark:bg-night-700" aria-hidden><div className="flex h-full"><div className="bg-mint-400" style={{ width: 100 - t.pct + "%" }} /><div className="bg-rose-400" style={{ width: t.pct + "%" }} /></div></div>
      {q.state !== "right" && <AnswerInput label="Sale price" prefix="$" value={val} onChange={setVal} onSubmit={() => q.mark(parseMoney(val) === t.answer)} />}
      <Hint show={hints}>10% of {money(t.price)} is {tenth(t.price)}. Build {t.pct}% from that, then take it away.</Hint>
      <Outcome q={{ ...q, next }} lines={["10% of " + money(t.price) + " = " + tenth(t.price) + ".", t.pct + "% = " + money(t.saving) + ".", money(t.price) + " - " + money(t.saving) + " = " + money(t.answer) + "."]}>Sale price {money(t.answer)}. You save {money(t.saving)}.</Outcome>
    </div>
  );
}
function Unit({ level, hints, report }: ExProps) {
  const q = useQuestion(() => genUnit(defaultRng, level), report);
  const t = q.task;
  const [pick, setPick] = useState<string | null>(null);
  const next = () => { setPick(null); q.next(); };
  const fmt = (s: number) => (s >= 1000 ? s / 1000 + (t.unit === "g" ? " kg" : " L") : s + " " + t.unit);
  return (
    <div>
      <Prompt sub={"Hint: compare the price per 100 " + t.unit + "."}>{t.name}: which is better value?</Prompt>
      <div className="grid grid-cols-2 gap-3">{(["a", "b"] as const).map((k, i) => <button key={k} onClick={() => { if (q.state === "right") return; setPick(k); q.mark(k === t.better); }} className={"rounded-3xl border-2 p-4 text-left " + (pick === k ? (k === t.better ? "border-mint-400 bg-mint-100/60" : "border-butter-400 bg-butter-100/60") : "border-lilac-100 bg-white dark:border-night-600 dark:bg-night-900")}>
        <span className="text-sm text-ink-mute">{t.name}</span><p className="font-display text-2xl font-semibold text-ink dark:text-white">{fmt(t[k].size)}</p><p className="mt-1 inline-block rounded-lg bg-butter-200 px-2 font-bold text-ink">{money(t[k].price)}</p>
        {(q.state || hints) && <p className="mt-2 text-xs text-ink-mute">{money(Math.round(t.per100[i]))} per 100 {t.unit}{hints && !q.state ? " (rounded)" : ""}</p>}
      </button>)}</div>
      <Outcome q={{ ...q, next }} lines={["Option 1: " + money(t.a.price) + " ÷ " + t.a.size / 100 + " = about " + money(Math.round(t.per100[0])) + " per 100 " + t.unit + ".", "Option 2: " + money(t.b.price) + " ÷ " + t.b.size / 100 + " = about " + money(Math.round(t.per100[1])) + " per 100 " + t.unit + ".", "Lower price per 100 " + t.unit + " is better value, if you will use it all."]}>The {fmt(t[t.better].size)} pack is better value per 100 {t.unit}.</Outcome>
    </div>
  );
}
export default function Shopping(p: ExProps) {
  if (p.mode === "change") return <Change {...p} />;
  if (p.mode === "discount") return <Discount {...p} />;
  if (p.mode === "unit") return <Unit {...p} />;
  return <Budget {...p} />;
}
/** 10% of a price in cents, shown exactly (e.g. $0.495) when it is not a whole number of cents. */
function tenth(cents: number): string { return cents % 10 === 0 ? money(cents / 10) : "$" + (cents / 1000).toFixed(3); }
