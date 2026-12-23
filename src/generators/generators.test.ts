import { describe, it, expect } from "vitest";
import { mulberry32, Level } from "../lib/rng";
import { frac, add, sub, mul, eq, toNum, parseFrac, show, showMixed } from "../lib/fraction";
import { to12, to24, norm, cashRound, money } from "../lib/time";
import { genNumberLine, checkNumberLine } from "./numberLine";
import { genCompare, genClosest, genOrder, genSplit } from "./numberSense";
import { genMental } from "./mentalMaths";
import { genArrayBuild, checkArray, genArrayRead, review, dueCards } from "./multiplication";
import { genSetTime, gen24h, checkConvert, genScenario, words, sameOnFace } from "./clock";
import { genBudget, checkBudget, genChange, genDiscount, genUnit, parseMoney, total } from "./shopping";
import { weeksToGoal, genMoneyQ, projection } from "./money";
import { genKitchen, ML_PER } from "./kitchen";
import { genEquivalent, genCompareFrac, genPercent, genFracAdd } from "./fractions";
import { genEstimate, inRange } from "./estimate";
import { genFollow, genGive, simulate, shortestCmds, genPerspective } from "./directions";
import { genMap, shortest, routeLength, travelMins, PLACES, isRoad } from "./map";
import { TEMPLATES, validOrder, schedule } from "./planner";
import { genTarget, solveTarget, evaluate, waysTwoDice, genDice, genPattern } from "./games";
import { recommend } from "../lib/recommend";
import { buildSession } from "../lib/session";
import { freshData } from "../lib/store";
import { timeStats } from "../lib/progress";

const LEVELS: Level[] = [1, 2, 3];
const N = 250;
function each(fn: (rng: () => number, level: Level, i: number) => void) {
  for (const level of LEVELS) for (let i = 0; i < N; i++) fn(mulberry32(i * 7919 + level), level, i);
}
/** Evaluates "a + b × c - d" with normal precedence. */
function calc(expr: string): number {
  const js = expr.replace(/×/g, "*").replace(/÷/g, "/");
  if (!/^[\d\s+*/().-]+$/.test(js)) throw new Error("bad expr " + expr);
  return Function("return (" + js + ")")();
}

describe("fractions and time helpers", () => {
  it("does exact fraction arithmetic", () => {
    expect(show(add(frac(1, 2), frac(1, 3)))).toBe("5/6");
    expect(show(sub(frac(3, 4), frac(1, 4)))).toBe("1/2");
    expect(show(mul(frac(3, 2), frac(2)))).toBe("3");
    expect(showMixed(frac(7, 4))).toBe("1 3/4");
    expect(eq(parseFrac("1 1/2")!, frac(3, 2))).toBe(true);
    expect(eq(parseFrac("0.75")!, frac(3, 4))).toBe(true);
    expect(parseFrac("3/0")).toBeNull();
  });
  it("formats times and money", () => {
    expect(to12(0)).toBe("12:00 am"); expect(to12(12 * 60 + 5)).toBe("12:05 pm"); expect(to12(16 * 60 + 15)).toBe("4:15 pm");
    expect(to24(7 * 60 + 5)).toBe("07:05"); expect(norm(-30)).toBe(1410);
    expect(cashRound(1232)).toBe(1230); expect(cashRound(1233)).toBe(1235); expect(cashRound(1237)).toBe(1235); expect(cashRound(1238)).toBe(1240);
    expect(money(1250)).toBe("$12.50");
  });
});

describe("Number Line Explorer", () => {
  it("targets lie inside the range and the target itself is accepted", () => each((r, l) => {
    for (const mode of ["whole", "fraction", "negative"] as const) {
      const t = genNumberLine(r, l, mode);
      expect(t.target).toBeGreaterThan(t.min); expect(t.target).toBeLessThan(t.max);
      expect(checkNumberLine(t, t.target)).toBe(true);
      expect(checkNumberLine(t, t.target + t.tolerance * 3)).toBe(false);
      if (mode === "fraction" && t.label.includes("/")) expect(Math.abs(toNum(parseFrac(t.label)!) - t.target)).toBeLessThan(1e-9);
      else expect(Math.abs(parseFloat(t.label) - t.target)).toBeLessThan(1e-9);
    }
  }));
});

describe("Number Sense", () => {
  it("compare picks the right side", () => each((r, l) => {
    const t = genCompare(r, l);
    const bigger = t.a.value > t.b.value ? "a" : "b";
    expect(t.answer).toBe(t.ask === "larger" ? bigger : bigger === "a" ? "b" : "a");
  }));
  it("closest has a unique correct option", () => each((r, l) => {
    const t = genClosest(r, l);
    const d = t.options.map((o) => Math.abs(o - t.target));
    expect(d[t.answerIndex]).toBe(Math.min(...d));
    expect(d.filter((x) => x === d[t.answerIndex]).length).toBe(1);
  }));
  it("order is ascending", () => each((r, l) => {
    const t = genOrder(r, l);
    const vals = t.answer.map((i) => t.items[i].value);
    for (let i = 1; i < vals.length; i++) expect(vals[i]).toBeGreaterThan(vals[i - 1]);
  }));
  it("friendly split reaches a multiple of the base", () => each((r, l) => {
    const t = genSplit(r, l);
    expect((t.a + t.answerK) % t.base).toBe(0);
    expect(t.answerK).toBeLessThan(t.b);
    expect(t.total).toBe(t.a + t.b);
  }));
});

describe("Mental Maths Gym", () => {
  it("answers and every strategy step are correct", () => each((r, l) => {
    for (const kind of ["addsub", "muldiv", "bonds", "doubles"] as const) {
      const t = genMental(r, l, kind);
      const prompt = t.prompt;
      if (kind === "addsub" || kind === "muldiv") expect(calc(prompt)).toBe(t.answer);
      if (kind === "bonds") { expect(t.visual!.part + t.answer).toBe(t.visual!.whole); expect(t.strategies[0].lines.at(-1)).toContain(String(t.answer)); }
      if (kind === "doubles") expect(prompt.startsWith("Double") ? parseInt(prompt.slice(7)) * 2 : parseInt(prompt.slice(6)) / 2).toBe(t.answer);
      expect(Number.isInteger(t.answer)).toBe(true);
      expect(t.answer).toBeGreaterThanOrEqual(0);
      if (kind === "addsub" || kind === "muldiv") {
        expect(t.strategies.length).toBeGreaterThan(0);
        for (const s of t.strategies) for (const line of s.lines) if (line.startsWith("= ")) expect(calc(line.slice(2))).toBe(t.answer);
      }
    }
  }));
});

describe("Multiplication Connections", () => {
  it("every build target has at least two non-trivial arrays that fit", () => each((r, l) => {
    const t = genArrayBuild(r, l);
    expect(t.pairs.length).toBeGreaterThanOrEqual(2);
    for (const [a, b] of t.pairs) expect(checkArray(t, a, b)).toBe(true);
  }));
  it("read tasks and related facts are consistent", () => each((r, l) => {
    const t = genArrayRead(r, l);
    expect(t.product).toBe(t.rows * t.cols);
    for (const f of t.related) { const [lhs, rhs] = f.split(" = "); expect(calc(lhs)).toBe(Number(rhs)); }
  }));
  it("spaced review moves boxes", () => {
    let c = { a: 7, b: 8, box: 1, due: 0 };
    c = review(c, true, 0); expect(c.box).toBe(2);
    c = review(c, false, 0); expect(c.box).toBe(1);
    expect(dueCards([c, { a: 3, b: 4, box: 3, due: 10 ** 13 }], 1).length).toBe(1);
  });
});

describe("Clock Master", () => {
  it("set-time targets match the level", () => each((r, l) => {
    const t = genSetTime(r, l);
    expect(t.target).toBeGreaterThanOrEqual(0); expect(t.target).toBeLessThan(720);
    if (l === 1) expect([0, 15, 30, 45]).toContain(t.target % 60);
    if (l === 2) expect(t.target % 5).toBe(0);
  }));
  it("words are right", () => {
    expect(words(4 * 60 + 15)).toBe("quarter past 4"); expect(words(4 * 60 + 45)).toBe("quarter to 5"); expect(words(11 * 60 + 45)).toBe("quarter to 12");
    expect(words(0)).toBe("12 o'clock"); expect(words(2 * 60 + 40)).toBe("20 minutes to 3"); expect(sameOnFace(13 * 60, 60)).toBe(true);
  });
  it("12 and 24-hour conversions accept the right answer", () => each((r, l) => {
    const t = gen24h(r, l);
    expect(checkConvert(t, t.answer)).toBe(true);
    if (t.from === "24") expect(t.answer).toBe(to12(t.minutes)); else expect(t.answer).toBe(to24(t.minutes));
  }));
  it("scenarios compute correctly", () => each((r, l) => {
    const s = genScenario(r, l);
    if (s.kind === "leave" || s.kind === "ready") { const m = s.text.match(/(\d+ h \d+ min|\d+ hours?|\d+ min)/)!; const need = m[0].includes("h") ? (parseInt(m[0]) * 60 + (parseInt(m[0].split("h")[1]) || 0)) : parseInt(m[0]); expect(norm(s.given - need)).toBe(s.answer); }
    if (s.kind === "until") expect(norm(s.given + s.answer)).toBeGreaterThanOrEqual(0);
    expect(s.answer).toBeGreaterThan(0);
    expect(s.text).toContain("?");
  }));
  it("the brief's examples", () => {
    expect(to12(norm(16 * 60 + 15 - 25))).toBe("3:50 pm");
    expect(to12(norm(8 * 60 + 30 - 40))).toBe("7:50 am");
  });
});

describe("Shopping Challenge", () => {
  it("budget tasks are feasible and the checker agrees", () => each((r, l) => {
    const t = genBudget(r, l);
    const cheap = [...t.shelf].sort((a, b) => a.price - b.price).slice(0, t.count);
    expect(checkBudget(t, cheap).ok).toBe(true);
    const dear = [...t.shelf].sort((a, b) => b.price - a.price).slice(0, t.count);
    expect(checkBudget(t, dear).ok).toBe(false);
  }));
  it("change is paid minus total (cash rounding at Stretch)", () => each((r, l) => {
    const t = genChange(r, l);
    expect(t.total).toBe(total(t.items));
    expect(t.answer).toBe(t.paid - (l === 3 ? cashRound(t.total) : t.total));
    expect(t.answer).toBeGreaterThanOrEqual(0);
  }));
  it("discounts are exact cents", () => each((r, l) => {
    const t = genDiscount(r, l);
    expect(t.answer * 100).toBe(t.price * (100 - t.pct));
  }));
  it("unit price picks the cheaper per gram or mL", () => each((r, l) => {
    const t = genUnit(r, l);
    const ua = t.a.price / t.a.size, ub = t.b.price / t.b.size;
    expect(t.better).toBe(ua < ub ? "a" : "b");
    expect(ua).not.toBe(ub);
  }));
  it("parses money", () => { expect(parseMoney("$12.50")).toBe(1250); expect(parseMoney("7")).toBe(700); expect(parseMoney("abc")).toBeNull(); });
});

describe("Money Manager", () => {
  it("weeks to goal", () => {
    expect(weeksToGoal(5000, 0, 1000)).toBe(5); expect(weeksToGoal(5100, 0, 1000)).toBe(6); expect(weeksToGoal(5000, 0, 1000, true)).toBe(3);
    expect(weeksToGoal(100, 200, 10)).toBe(0); expect(projection(2, 100, 50, true).at(-1)!.balance).toBe(300);
  });
  it("questions have positive whole answers", () => each((r, l) => {
    const q = genMoneyQ(r, l);
    expect(Number.isInteger(q.answer)).toBe(true); expect(q.answer).toBeGreaterThanOrEqual(0);
  }));
});

describe("Kitchen Maths", () => {
  it("scaled amounts equal original times factor", () => each((r, l) => {
    const t = genKitchen(r, l);
    if (t.kind === "time") expect(toNum(t.answer)).toBe(t.recipe.steps.reduce((s, x) => s + x.mins, 0));
    else if (t.kind === "convert") expect(Math.abs(toNum(t.answer) - toNum(t.ingredient!.qty) * ML_PER[t.ingredient!.unit as "cup"])).toBeLessThan(0.01);
    else expect(eq(t.answer, mul(t.ingredient!.qty, t.factor))).toBe(true);
    if (t.kind === "double") expect(eq(t.factor, frac(2))).toBe(true);
    if (t.kind === "halve") expect(eq(t.factor, frac(1, 2))).toBe(true);
  }));
});

describe("Fraction Explorer", () => {
  it("equivalent fractions", () => each((r, l) => { const t = genEquivalent(r, l); expect(eq(frac(t.answer, t.denom), t.target)).toBe(true); expect(t.denom).toBeLessThanOrEqual(16); }));
  it("compare", () => each((r, l) => { const t = genCompareFrac(r, l); expect(t.answer).toBe(toNum(t.a) > toNum(t.b) ? "a" : "b"); }));
  it("percent", () => each((r, l) => { const t = genPercent(r, l); expect(Math.abs(t.percent / 100 - toNum(t.f))).toBeLessThan(1e-12); }));
  it("add and subtract", () => each((r, l) => {
    const t = genFracAdd(r, l);
    const v = t.op === "+" ? toNum(t.a) + toNum(t.b) : toNum(t.a) - toNum(t.b);
    expect(Math.abs(toNum(t.answer) - v)).toBeLessThan(1e-12); expect(v).toBeGreaterThan(0);
  }));
});

describe("Estimate It", () => {
  it("answers are consistent and in slider range", () => each((r, l) => {
    for (const k of ["jar", "length", "capacity", "cost", "distance", "time"] as const) {
      const t = genEstimate(r, l, k);
      expect(inRange(t, t.answer)).toBe(true);
      expect(t.answer).toBeLessThanOrEqual(t.max); expect(t.answer).toBeGreaterThan(0);
      if (k === "jar") expect(t.dots!.length).toBe(t.answer);
      if (k === "cost") expect(Math.abs(t.answer * 100 - t.items!.reduce((s, x) => s + x.price, 0))).toBeLessThan(0.5);
      if (k === "length" || k === "capacity" || k === "distance") expect(t.answer).toBe(Math.round(t.ref!.refLen * t.ref!.times));
    }
  }));
});

describe("Directions", () => {
  it("follow tasks end where the simulator says", () => each((r, l) => { const t = genFollow(r, l); expect(simulate(t.start, t.cmds, t.size)).toEqual(t.end); }));
  it("give tasks are solvable and the shortest path reaches the goal", () => each((r, l) => {
    const t = genGive(r, l); const p = shortestCmds(t.start, t.goal, t.size, t.walls)!; const e = simulate(t.start, p, t.size, t.walls)!;
    expect(e.x).toBe(t.goal.x); expect(e.y).toBe(t.goal.y);
  }));
  it("turns are right", () => {
    expect(simulate({ x: 2, y: 2, dir: 0 }, ["R", "F"], 5)).toEqual({ x: 3, y: 2, dir: 1 });
    expect(simulate({ x: 2, y: 2, dir: 2 }, ["R", "F"], 5)).toEqual({ x: 1, y: 2, dir: 3 });
  });
  it("perspective mirrors when facing you", () => { for (let i = 0; i < 100; i++) { const t = genPerspective(mulberry32(i)); expect(t.answer).toBe(t.facing === "away" ? t.screenSide : t.screenSide === "left" ? "right" : "left"); } });
});

describe("Map Explorer", () => {
  it("the network is connected and shortest paths are valid", () => {
    for (const a of PLACES) for (const b of PLACES) if (a.id !== b.id) {
      const s = shortest(a.id, b.id); expect(s.path[0]).toBe(a.id); expect(s.path.at(-1)).toBe(b.id); expect(routeLength(s.path)).toBe(s.dist);
    }
    expect(routeLength(["home", "library"])).toBeNull(); expect(isRoad("home", "park")).toBe(true);
  });
  it("tasks compute correctly", () => each((r, l) => {
    const t = genMap(r, l); const s = shortest(t.from, t.to);
    if (t.kind === "route") expect(t.answer).toBe(s.dist);
    if (t.kind === "time") expect(t.answer).toBe(travelMins(s.dist, t.mode));
    if (t.kind === "arrive") expect(t.answer).toBe(norm(t.depart! + travelMins(s.dist, t.mode)));
    if (t.kind === "compare") expect(t.answer).toBeGreaterThanOrEqual(0);
  }));
});

describe("Project Planner", () => {
  it("template default order is valid and schedule adds up", () => {
    for (const t of TEMPLATES) {
      const order = t.tasks.map((x) => x.id); expect(validOrder(order, t.tasks).ok).toBe(true);
      expect(validOrder([...order].reverse(), t.tasks).ok).toBe(false);
      const mins = Object.fromEntries(t.tasks.map((x) => [x.id, x.mins]));
      const s = schedule(order, mins, 600); expect(s.at(-1)!.end - 600).toBe(t.tasks.reduce((a, x) => a + x.mins, 0));
    }
  });
});

describe("Cards, Dice and Logic", () => {
  it("every reported target solution really evaluates to the target", () => {
    for (const level of LEVELS) for (let i = 0; i < 60; i++) {
      const t = genTarget(mulberry32(i + level * 1000), level);
      for (const s of t.solutions.slice(0, 30)) { const tokens = s.match(/\d+|[()+\-×÷]/g)!; const v = evaluate(tokens)!; expect(v.d).toBe(1); expect(v.n).toBe(t.target); }
    }
  });
  it("evaluate respects precedence and brackets", () => {
    expect(show(evaluate(["2", "+", "3", "×", "4"])!)).toBe("14");
    expect(show(evaluate(["(", "2", "+", "3", ")", "×", "4"])!)).toBe("20");
    expect(show(evaluate(["8", "÷", "3"])!)).toBe("8/3");
    expect(evaluate(["2", "+"])).toBeNull(); expect(evaluate(["4", "÷", "0"])).toBeNull();
    expect(solveTarget([1, 2, 3], 6).length).toBeGreaterThan(0);
  });
  it("dice probabilities", () => {
    let total = 0; for (let s = 2; s <= 12; s++) total += waysTwoDice(s); expect(total).toBe(36); expect(waysTwoDice(7)).toBe(6);
    each((r, l) => {
      const q = genDice(r, l);
      let brute = 0; const m = q.text.match(/total is (\d+)( or more)?\?/);
      if (m && l >= 2) { for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (m[2] ? a + b >= +m[1] : a + b === +m[1]) brute++; expect(eq(q.answer, frac(brute, 36))).toBe(true); }
      expect(toNum(q.answer)).toBeGreaterThan(0); expect(toNum(q.answer)).toBeLessThanOrEqual(1);
    });
  });
  it("patterns have consistent next terms", () => each((r, l) => {
    const p = genPattern(r, l);
    expect(p.seq.length).toBe(5); expect(Number.isInteger(p.answer)).toBe(true);
    if (p.rule.startsWith("Add") && !p.rule.includes("then")) { const d = p.seq[1] - p.seq[0]; expect(p.answer - p.seq[4]).toBe(d); }
    if (p.rule.startsWith("Multiply")) { const k = p.seq[1] / p.seq[0]; expect(p.answer).toBe(p.seq[4] * k); }
  }));
});

describe("Recommendations, sessions and progress", () => {
  it("follows the brief's example rules", () => {
    const d = freshData(); d.ratings = { clocks: "practise", elapsed: "practise" };
    const top = recommend(d).exercises.slice(0, 3).map((x) => x.id);
    expect(top).toContain("clock"); expect(top).toContain("timedetective");
    const m = freshData(); m.ratings = { money: "practise", estimating: "practise" };
    const top2 = recommend(m).exercises.slice(0, 4).map((x) => x.id);
    expect(top2).toEqual(expect.arrayContaining(["shopping", "estimate"]));
    const f = freshData(); f.ratings = { fractions: "practise" };
    expect(recommend(f).exercises.slice(0, 2).map((x) => x.id)).toEqual(expect.arrayContaining(["fractions", "kitchen"]));
  });
  it("suggests a higher level after consistent success and offers support when frustrated", () => {
    const d = freshData(); d.levels = { clock: 1 };
    for (let i = 0; i < 6; i++) d.attempts.push({ ex: "clock", mode: "set", level: 1, correct: true, hinted: false, ts: i });
    expect(recommend(d).levelTips.find((t) => t.id === "clock")!.suggest).toBe(2);
    expect(recommend(d, "frustrated").moodTip).toMatch(/break/);
  });
  it("builds sessions of the right size", () => {
    for (const len of [5, 10, 15] as const) {
      const p = buildSession(freshData(), len, mulberry32(len));
      expect(p.items.filter((i) => i.kind === "exercise").length).toBe(len === 5 ? 1 : len === 10 ? 2 : 3);
      expect(p.items.some((i) => i.kind === "strategy")).toBe(true);
      expect(new Set(p.items.map((i) => i.id)).size).toBe(p.items.length);
    }
  });
  it("time stats are neutral averages", () => {
    const s = timeStats([{ predicted: 10, actual: 15, activity: "a" }, { predicted: 20, actual: 20, activity: "b" }])!;
    expect(s.avg).toBe(2.5); expect(s.within).toBe(1);
  });
});
