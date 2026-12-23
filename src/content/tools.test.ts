import { describe, it, expect } from "vitest";
import { MATHS_TOOLS, ALL_TOOL_CHALLENGES, pickToolChallenge, toolChallengeById } from "./tools";
import { buildSession, replaceItem } from "../lib/session";
import { freshData, migrate } from "../lib/store";
import { activeDays } from "../lib/progress";
import { mulberry32 } from "../lib/rng";

describe("Interactive Maths Tools", () => {
  it("includes the three requested tools plus relevant extras", () => {
    const ids = MATHS_TOOLS.map((t) => t.id);
    for (const id of ["math-clock", "number-line", "math-multiapp"]) expect(ids).toContain(id);
    expect(MATHS_TOOLS.length).toBeGreaterThanOrEqual(6);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("gives every tool 3 to 6 guided challenges with steps and a check", () => {
    for (const t of MATHS_TOOLS) {
      expect(t.challenges.length).toBeGreaterThanOrEqual(3);
      expect(t.challenges.length).toBeLessThanOrEqual(6);
      for (const c of t.challenges) { expect(c.steps.length).toBeGreaterThanOrEqual(2); expect(c.check.length).toBeGreaterThan(5); expect(toolChallengeById(c.id)?.tool.id).toBe(t.id); }
    }
    expect(new Set(ALL_TOOL_CHALLENGES.map((x) => x.challenge.id)).size).toBe(ALL_TOOL_CHALLENGES.length);
  });
  it("links to https Math Learning Center apps and use local screenshots", () => {
    for (const t of MATHS_TOOLS) {
      expect(t.url).toMatch(/^https:\/\/(\w+\.)?mathlearningcenter\.org\//);
      expect(t.image).toMatch(/^tools\/[a-z-]+\.png$/);
      expect(t.imageAlt.length).toBeGreaterThan(10);
    }
  });
  it("uses English teen copy without long dashes or diagnosis labels", () => {
    const text = JSON.stringify(MATHS_TOOLS);
    expect(text).not.toMatch(/[\u2013\u2014]/);
    expect(JSON.stringify(MATHS_TOOLS)).not.toMatch(/adhd|dyscalculi|diagnos/i);
  });
  it("picks challenges for a focus, preferring ones not yet done and honouring chosen tools", () => {
    const p = pickToolChallenge("time", [], () => 0)!;
    expect(MATHS_TOOLS.find((t) => t.id === p.toolId)!.focus).toContain("time");
    const only = pickToolChallenge("numbers", [], () => 0.5, ["fractions"])!;
    expect(only.toolId).toBe("fractions");
    const all = ALL_TOOL_CHALLENGES.map((x) => x.challenge.id);
    const last = all[all.length - 1];
    const fresh = pickToolChallenge("mine", all.filter((x) => x !== last), () => 0)!;
    expect(fresh.id).toBe(last);
  });
  it("adds a tool challenge to sessions unless turned off", () => {
    const d = freshData();
    for (const len of [5, 10, 15] as const) {
      const plan = buildSession(d, len, mulberry32(3), "numbers", undefined);
      expect(plan.items.some((i) => i.kind === "tool")).toBe(true);
    }
    expect(buildSession(d, 10, mulberry32(3), "numbers", undefined, false).items.some((i) => i.kind === "tool")).toBe(false);
    const off = { ...d, routine: { ...d.routine, tools: false } };
    expect(buildSession(off, 10, mulberry32(3)).items.some((i) => i.kind === "tool")).toBe(false);
    const plan = buildSession(d, 10, mulberry32(5), "time");
    const idx = plan.items.findIndex((i) => i.kind === "tool");
    const swapped = replaceItem(plan, idx, d, mulberry32(9));
    expect(swapped.items[idx].kind).toBe("tool");
    expect(toolChallengeById(swapped.items[idx].id)).toBeTruthy();
  });
  it("loads older saved data without tool fields and counts tool days as active", () => {
    const old: any = freshData();
    delete old.toolChallengesDone; delete old.favTools;
    const m = migrate(old)!;
    expect(m.toolChallengesDone).toEqual([]);
    expect(m.favTools).toEqual([]);
    const d = freshData();
    d.toolChallengesDone = [{ id: "clock-1", tool: "math-clock", ts: new Date(2026, 11, 16, 10).getTime() }];
    expect(activeDays(d).has("2026-12-16")).toBe(true);
  });
});
