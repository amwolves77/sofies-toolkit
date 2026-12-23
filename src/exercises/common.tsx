import React, { useCallback, useState } from "react";
import type { Level } from "../lib/rng";
import { Btn, Feedback, Explain } from "../components/ui";

export interface ExProps { level: Level; mode: string; hints: boolean; visual: boolean; report: (correct: boolean, extra?: { errPct?: number }) => void; onEvent?: (e: string) => void }

export function useQuestion<T>(make: () => T, report: ExProps["report"]) {
  const [task, setTask] = useState<T>(make);
  const [state, setState] = useState<"right" | "wrong" | null>(null);
  const [tries, setTries] = useState(0);
  const [showExp, setShowExp] = useState(false);
  const next = useCallback(() => { setTask(make()); setState(null); setTries(0); setShowExp(false); }, [make]);
  const mark = (ok: boolean, extra?: { errPct?: number }) => {
    if (tries === 0) report(ok, extra);
    setTries((t) => t + 1);
    setState(ok ? "right" : "wrong");
  };
  return { task, setTask, state, setState, tries, mark, next, showExp, setShowExp };
}

export function Outcome({ q, lines, children }: { q: { state: "right" | "wrong" | null; showExp: boolean; setShowExp: (v: boolean) => void; next: () => void }; lines: string[]; children?: React.ReactNode }) {
  return (
    <div>
      <Feedback state={q.state}>{q.state === "right" ? children : null}</Feedback>
      {q.state && <Explain lines={lines} open={q.showExp} onToggle={() => q.setShowExp(!q.showExp)} />}
      <div className="mt-4 flex flex-wrap gap-2">
        <Btn variant={q.state === "right" ? "primary" : "soft"} icon="ArrowRight" onClick={q.next}>{q.state === "right" ? "Next one" : "New question"}</Btn>
      </div>
    </div>
  );
}
export function Prompt({ children, sub }: { children: React.ReactNode; sub?: React.ReactNode }) {
  return <div className="mb-4"><p className="text-lg font-semibold leading-snug text-ink sm:text-xl dark:text-white">{children}</p>{sub && <p className="mt-1 text-sm text-ink-mute dark:text-lilac-100/70">{sub}</p>}</div>;
}
