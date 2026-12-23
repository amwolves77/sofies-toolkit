import React from "react";
import { ICONS } from "./icons";
import { TAG_INFO, ModuleTag } from "../content/exercises";

export type Tone = "lilac" | "peach" | "mint" | "sky" | "butter" | "rose";
export const TONES: Record<string, { bubble: string; soft: string; text: string; ring: string; solid: string }> = {
  lilac: { bubble: "bg-lilac-100 text-lilac-700 dark:bg-lilac-700/30 dark:text-lilac-200", soft: "bg-lilac-50 dark:bg-lilac-700/10", text: "text-lilac-700 dark:text-lilac-200", ring: "ring-lilac-300", solid: "bg-lilac-600" },
  peach: { bubble: "bg-peach-100 text-peach-600 dark:bg-peach-600/25 dark:text-peach-200", soft: "bg-peach-100/50 dark:bg-peach-600/10", text: "text-peach-600 dark:text-peach-200", ring: "ring-peach-200", solid: "bg-peach-400" },
  mint: { bubble: "bg-mint-100 text-mint-600 dark:bg-mint-600/25 dark:text-mint-200", soft: "bg-mint-100/50 dark:bg-mint-600/10", text: "text-mint-600 dark:text-mint-200", ring: "ring-mint-200", solid: "bg-mint-400" },
  sky: { bubble: "bg-sky-100 text-sky-600 dark:bg-sky-600/25 dark:text-sky-200", soft: "bg-sky-100/50 dark:bg-sky-600/10", text: "text-sky-600 dark:text-sky-200", ring: "ring-sky-200", solid: "bg-sky-400" },
  butter: { bubble: "bg-butter-100 text-butter-600 dark:bg-butter-600/25 dark:text-butter-200", soft: "bg-butter-100/50 dark:bg-butter-600/10", text: "text-butter-600 dark:text-butter-200", ring: "ring-butter-200", solid: "bg-butter-400" },
  rose: { bubble: "bg-rose-100 text-rose-600 dark:bg-rose-600/25 dark:text-rose-200", soft: "bg-rose-100/50 dark:bg-rose-600/10", text: "text-rose-600 dark:text-rose-200", ring: "ring-rose-200", solid: "bg-rose-400" },
};

export function Icon({ name, className = "h-5 w-5", label }: { name: string; className?: string; label?: string }) {
  const C = ICONS[name] || ICONS.Sparkles;
  return <C className={className} aria-hidden={label ? undefined : true} aria-label={label} strokeWidth={1.9} />;
}
export function IconBubble({ name, tone = "lilac", size = "md" }: { name: string; tone?: string; size?: "sm" | "md" | "lg" }) {
  const s = size === "lg" ? "h-14 w-14 rounded-2xl" : size === "sm" ? "h-9 w-9 rounded-xl" : "h-11 w-11 rounded-2xl";
  const i = size === "lg" ? "h-7 w-7" : size === "sm" ? "h-4.5 w-4.5" : "h-5 w-5";
  return <span className={"inline-flex shrink-0 items-center justify-center " + s + " " + (TONES[tone] || TONES.lilac).bubble}><Icon name={name} className={i} /></span>;
}
export function Card({ children, className = "", as: As = "div", ...rest }: { children: React.ReactNode; className?: string; as?: any } & React.HTMLAttributes<HTMLElement>) {
  return <As className={"rounded-3xl border border-lilac-100/80 bg-white/90 p-5 shadow-[0_2px_20px_-8px_rgba(80,60,160,0.15)] backdrop-blur dark:border-night-600 dark:bg-night-800/90 " + className} {...rest}>{children}</As>;
}
type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "soft" | "ghost" | "outline" | "danger"; size?: "sm" | "md" | "lg"; icon?: string };
export function Btn({ variant = "primary", size = "md", icon, className = "", children, ...rest }: BtnProps) {
  const v = {
    primary: "bg-lilac-600 text-white hover:bg-lilac-700 shadow-sm shadow-lilac-600/30",
    soft: "bg-lilac-100 text-lilac-700 hover:bg-lilac-200 dark:bg-night-700 dark:text-lilac-200 dark:hover:bg-night-600",
    ghost: "text-ink-soft hover:bg-lilac-100/70 dark:text-lilac-100 dark:hover:bg-night-700",
    outline: "border border-lilac-200 text-ink hover:bg-lilac-50 dark:border-night-600 dark:text-lilac-100 dark:hover:bg-night-700",
    danger: "bg-rose-600 text-white hover:bg-rose-600/90",
  }[variant];
  const s = size === "sm" ? "min-h-[40px] px-3.5 text-sm" : size === "lg" ? "min-h-[56px] px-6 text-base" : "min-h-[46px] px-4.5 text-[15px]";
  return <button className={"inline-flex items-center justify-center gap-2 rounded-2xl px-4 font-semibold transition active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-500 " + v + " " + s + " " + className} {...rest}>{icon && <Icon name={icon} className="h-4.5 w-4.5" />}{children}</button>;
}
export function Chip({ active, children, className = "", ...rest }: { active?: boolean; children: React.ReactNode; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button aria-pressed={active} className={"min-h-[40px] rounded-full border px-3.5 py-1.5 text-sm font-medium transition " + (active ? "border-lilac-600 bg-lilac-600 text-white" : "border-lilac-200 bg-white text-ink-soft hover:border-lilac-400 dark:border-night-600 dark:bg-night-800 dark:text-lilac-100") + " " + className} {...rest}>{children}</button>;
}
export function Segmented<T extends string | number>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-2xl bg-lilac-100/70 p-1 dark:bg-night-700">
      {options.map((o) => (
        <button key={String(o.value)} role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={"min-h-[38px] rounded-xl px-3 text-sm font-semibold transition " + (value === o.value ? "bg-white text-lilac-700 shadow-sm dark:bg-night-900 dark:text-lilac-200" : "text-ink-mute hover:text-ink dark:text-lilac-200/70")}>{o.label}</button>
      ))}
    </div>
  );
}
export function TagChip({ tag }: { tag: ModuleTag }) {
  const t = TAG_INFO[tag];
  return <span title={t.blurb} className={"inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold " + t.cls}>{t.label}</span>;
}
export function PageHeader({ title, subtitle, icon, tone = "lilac", children }: { title: string; subtitle?: string; icon?: string; tone?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-start gap-4 animate-rise">
      {icon && <IconBubble name={icon} tone={tone} size="lg" />}
      <div className="min-w-0 flex-1">
        <h1 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-ink sm:text-4xl dark:text-white">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-ink-soft dark:text-lilac-100/80">{subtitle}</p>}
      </div>
      {children}
    </header>
  );
}
export function Feedback({ state, children }: { state: "right" | "wrong" | null; children?: React.ReactNode }) {
  if (!state) return null;
  return (
    <div role="status" aria-live="polite" className={"mt-4 rounded-2xl p-4 text-[15px] animate-rise " + (state === "right" ? "bg-mint-100 text-mint-600 dark:bg-mint-600/20 dark:text-mint-200" : "bg-butter-100 text-butter-600 dark:bg-butter-600/20 dark:text-butter-200")}>
      <div className="flex items-center gap-2 font-semibold"><Icon name={state === "right" ? "CheckCircle2" : "Lightbulb"} />{state === "right" ? "Yes, that works." : "Not quite yet. Have another go, or open the explanation."}</div>
      {children && <div className="mt-2 text-ink-soft dark:text-lilac-100/90">{children}</div>}
    </div>
  );
}
export function Explain({ lines, open, onToggle }: { lines: string[]; open: boolean; onToggle: () => void }) {
  return (
    <div className="mt-3">
      <button onClick={onToggle} aria-expanded={open} className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-lilac-700 hover:underline dark:text-lilac-200"><Icon name={open ? "ChevronUp" : "BookOpen"} className="h-4 w-4" />{open ? "Hide explanation" : "Show me how"}</button>
      {open && <ol className="mt-2 space-y-1 rounded-2xl bg-lilac-50 p-4 text-[15px] text-ink-soft dark:bg-night-700 dark:text-lilac-100">{lines.map((l, i) => <li key={i}>{l}</li>)}</ol>}
    </div>
  );
}
export function Hint({ show, children }: { show: boolean; children: React.ReactNode }) {
  if (!show) return null;
  return <p className="mt-3 flex gap-2 rounded-2xl bg-sky-100/60 p-3 text-sm text-sky-600 dark:bg-sky-600/15 dark:text-sky-200"><Icon name="Lightbulb" className="mt-0.5 h-4 w-4 shrink-0" /><span>{children}</span></p>;
}
export function AnswerInput({ value, onChange, onSubmit, label, suffix, prefix, mode = "decimal", width = "w-36" }: { value: string; onChange: (v: string) => void; onSubmit: () => void; label: string; suffix?: string; prefix?: string; mode?: "decimal" | "numeric" | "text"; width?: string }) {
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="flex flex-wrap items-center gap-2">
      <label className="flex items-center gap-2 rounded-2xl border-2 border-lilac-200 bg-white px-3 focus-within:border-lilac-500 dark:border-night-600 dark:bg-night-900">
        {prefix && <span className="font-semibold text-ink-mute">{prefix}</span>}
        <input aria-label={label} inputMode={mode} value={value} onChange={(e) => onChange(e.target.value)} className={"min-h-[48px] bg-transparent text-lg font-semibold text-ink outline-none dark:text-white " + width} autoComplete="off" />
        {suffix && <span className="text-sm font-medium text-ink-mute">{suffix}</span>}
      </label>
      <Btn type="submit" icon="Check">Check</Btn>
    </form>
  );
}
export function Stepper({ value, onChange, min = 0, max = 999, step = 1, label, format }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; label: string; format?: (v: number) => string }) {
  return (
    <div className="inline-flex items-center gap-1 rounded-2xl bg-lilac-100/70 p-1 dark:bg-night-700" role="group" aria-label={label}>
      <button aria-label={"Decrease " + label} onClick={() => onChange(Math.max(min, +(value - step).toFixed(4)))} className="h-10 w-10 rounded-xl bg-white text-lg font-bold text-lilac-700 shadow-sm dark:bg-night-900 dark:text-lilac-200">-</button>
      <span className="min-w-[64px] text-center font-semibold tabular-nums text-ink dark:text-white" aria-live="polite">{format ? format(value) : value}</span>
      <button aria-label={"Increase " + label} onClick={() => onChange(Math.min(max, +(value + step).toFixed(4)))} className="h-10 w-10 rounded-xl bg-white text-lg font-bold text-lilac-700 shadow-sm dark:bg-night-900 dark:text-lilac-200">+</button>
    </div>
  );
}
export function Slider({ value, onChange, min, max, step = 1, label, format }: { value: number; onChange: (v: number) => void; min: number; max: number; step?: number; label: string; format?: (v: number) => string }) {
  return (
    <label className="block">
      <span className="mb-1 flex justify-between text-sm font-medium text-ink-soft dark:text-lilac-100"><span>{label}</span><span className="font-semibold text-lilac-700 tabular-nums dark:text-lilac-200">{format ? format(value) : value}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="bb-range w-full" aria-label={label} />
    </label>
  );
}
export function Empty({ icon, title, text, children }: { icon: string; title: string; text: string; children?: React.ReactNode }) {
  return <div className="flex flex-col items-center rounded-3xl border border-dashed border-lilac-200 p-8 text-center dark:border-night-600"><IconBubble name={icon} /><h3 className="mt-3 font-semibold text-ink dark:text-white">{title}</h3><p className="mt-1 max-w-sm text-sm text-ink-mute dark:text-lilac-100/70">{text}</p>{children}</div>;
}
export function ExternalLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={"inline-flex items-center gap-1.5 font-semibold text-lilac-700 hover:underline dark:text-lilac-200 " + className}>{children}<Icon name="ExternalLink" className="h-3.5 w-3.5" /><span className="sr-only">(opens in a new tab)</span></a>;
}
export function FavButton({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return <button onClick={onClick} aria-pressed={on} aria-label={(on ? "Remove " : "Save ") + label + (on ? " from favourites" : " to favourites")} className={"inline-flex h-10 w-10 items-center justify-center rounded-xl transition " + (on ? "bg-rose-100 text-rose-600 dark:bg-rose-600/25 dark:text-rose-200" : "text-ink-mute hover:bg-lilac-100 dark:text-lilac-200 dark:hover:bg-night-700")}><Icon name="Heart" className={"h-5 w-5 " + (on ? "fill-current" : "")} /></button>;
}
