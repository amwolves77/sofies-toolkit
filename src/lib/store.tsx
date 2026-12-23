import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Level } from "./rng";
import type { Rating } from "../content/skills";
import type { FactCard } from "../generators/multiplication";

export interface Attempt { ex: string; mode: string; level: Level; correct: boolean; hinted: boolean; ts: number; errPct?: number }
export interface Routine { days: number[]; length: 5 | 10 | 15; priorities: string[]; paused: boolean; startDate: string; skipped: string[]; moved: { from: string; to: string }[]; offline: boolean; focus: Record<string, string>; tools?: boolean; toolIds?: string[] }
export interface AppData {
  version: 1;
  nickname: string;
  onboarded: boolean;
  settings: { theme: "light" | "dark" | "system"; reducedMotion: boolean; visualAids: boolean; largeText: boolean };
  strengths: string[]; customStrengths: string[];
  ratings: Record<string, Rating>;
  levels: Record<string, Level>;
  attempts: Attempt[];
  confidence: { ex: string; rating: number; ts: number }[];
  checkins: { date: string; mood: string }[];
  sessions: { ts: number; length: number; items: string[]; completed: boolean; feeling?: number }[];
  challengesDone: { id: string; ts: number; notes?: Record<string, string> }[];
  toolChallengesDone: { id: string; tool: string; ts: number; reflection?: string }[];
  favTools: string[];
  timeLogs: { id: string; activity: string; predicted: number; actual: number; ts: number }[];
  favStrategies: string[]; favResources: string[]; favExercises: string[]; favVideos: string[]; favStories: string[];
  myStrategies: { id: string; skill: string; text: string; note: string; ts: number }[];
  journal: { id: string; prompt: string; text: string; ts: number }[];
  questions: { selected: string[]; custom: string[] };
  routine: Routine;
  lessonsRead: string[];
  facts: FactCard[];
  plans: { id: string; template: string; order: string[]; mins: Record<string, number>; actual: Record<string, number>; start: number; ts: number }[];
  lastVisited?: { path: string; label: string; ts: number };
  events: string[];
}
export const KEY = "brilliant-brain-minimal:v1";
export function today(d = new Date()): string {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
export const DEFAULT_ROUTINE: Routine = {
  days: [1, 2, 4, 6], length: 10, priorities: [], paused: false, startDate: today(), skipped: [], moved: [], offline: true,
  focus: { "1": "numbers", "2": "time", "4": "practical", "6": "games" },
};
export function freshData(): AppData {
  return {
    version: 1, nickname: "Sofie", onboarded: false,
    settings: { theme: "light", reducedMotion: false, visualAids: true, largeText: false },
    strengths: [], customStrengths: [], ratings: {}, levels: {}, attempts: [], confidence: [], checkins: [], sessions: [],
    challengesDone: [], toolChallengesDone: [], favTools: [], timeLogs: [], favStrategies: [], favResources: [], favExercises: [], favVideos: [], favStories: [],
    myStrategies: [], journal: [], questions: { selected: [], custom: [] }, routine: { ...DEFAULT_ROUTINE }, lessonsRead: [], facts: [], plans: [], events: [],
  };
}
export function migrate(raw: unknown): AppData | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<AppData>;
  if (r.version !== 1) return null;
  const base = freshData();
  const merged = { ...base, ...r, settings: { ...base.settings, ...(r.settings || {}) }, routine: { ...base.routine, ...(r.routine || {}) }, questions: { ...base.questions, ...(r.questions || {}) } } as AppData;
  if (!Array.isArray(merged.toolChallengesDone)) merged.toolChallengesDone = [];
  if (!Array.isArray(merged.favTools)) merged.favTools = [];
  return merged;
}
export function load(): AppData {
  try { const s = localStorage.getItem(KEY); if (s) { const m = migrate(JSON.parse(s)); if (m) return m; } } catch { /* ignore */ }
  return freshData();
}

interface Ctx { data: AppData; update: (fn: (d: AppData) => AppData) => void; replace: (d: AppData) => void; wipe: () => void }
const StoreCtx = createContext<Ctx | null>(null);
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage full or blocked */ } }, [data]);
  const update = useCallback((fn: (d: AppData) => AppData) => setData((d) => fn(d)), []);
  const replace = useCallback((d: AppData) => setData(d), []);
  const wipe = useCallback(() => { try { localStorage.removeItem(KEY); } catch { /* */ } setData(freshData()); }, []);
  const v = useMemo(() => ({ data, update, replace, wipe }), [data, update, replace, wipe]);
  return <StoreCtx.Provider value={v}>{children}</StoreCtx.Provider>;
}
export function useStore(): Ctx {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("StoreProvider missing");
  return c;
}
export const toggleIn = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

export function exportJson(d: AppData): string { return JSON.stringify({ app: "my-brilliant-brain", exported: new Date().toISOString(), data: d }, null, 2); }
export function importJson(text: string): AppData | null {
  try { const j = JSON.parse(text); return migrate(j && j.data ? j.data : j); } catch { return null; }
}
export function download(name: string, text: string, type = "application/json") {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
