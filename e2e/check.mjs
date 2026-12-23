// Playwright checks for the Minimalist Edition. Usage: node e2e/check.mjs <baseUrl> <label>
import { chromium } from "playwright";
import fs from "node:fs";
const base = process.argv[2] || "http://localhost:4795/brilliant-brain-minimal/";
const label = process.argv[3] || "local";
const shots = process.argv.includes("--shots");
const results = [];
const browser = await chromium.launch();
for (const vp of [{ name: "mobile", width: 390, height: 844 }, { name: "desktop", width: 1280, height: 800 }]) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.name === "mobile" ? 2 : 1 });
  const page = await ctx.newPage();
  const errors = [], failed = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("requestfailed", (r) => failed.push(r.url()));
  page.on("response", (r) => { if (r.status() >= 400) failed.push(r.status() + " " + r.url()); });
  const ok = (name, cond, extra = "") => { results.push({ vp: vp.name, name, pass: !!cond, extra }); };
  const overflow = async () => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  const backVisible = async () => { const b = page.getByTestId("back"); if (!(await b.count())) return false; const box = await b.boundingBox(); return !!box && box.x < vp.width / 2 && box.y < 120; };

  const resp = await page.goto(base, { waitUntil: "networkidle" });
  ok("HTTP 200", resp.status() === 200, String(resp.status()));
  ok("noindex, nofollow", (await page.locator('meta[name="robots"]').getAttribute("content")) === "noindex, nofollow");
  ok("landing shows 4 steps", (await page.locator("[data-testid^='step-']").count()) === 4);
  ok("landing greets Sofie", (await page.locator("body").innerText()).includes("Hi Sofie"));
  ok("no bottom nav or menu", (await page.locator("nav[aria-label='Quick navigation'], button[aria-label='Open menu']").count()) === 0);
  ok("no landing overflow", !(await overflow()));
  if (shots) { fs.mkdirSync("docs", { recursive: true }); await page.screenshot({ path: `docs/preview-${vp.name}${label === "live" ? "" : "-local"}.png`, fullPage: true }); }

  // 01 Understand
  await page.getByTestId("open-01").click(); await page.waitForTimeout(200);
  await page.getByTestId("lesson-title").waitFor();
  const first = await page.getByTestId("lesson-title").innerText();
  ok("lesson 1 opens", first.length > 0, first);
  ok("lesson has Back top-left", await backVisible());
  await page.getByTestId("lesson-next").click(); await page.waitForTimeout(200);
  const second = await page.getByTestId("lesson-title").innerText();
  ok("Next moves to lesson 2", second !== first, second);
  await page.getByTestId("lesson-prev").click(); await page.waitForTimeout(200);
  ok("Previous returns to lesson 1", (await page.getByTestId("lesson-title").innerText()) === first);
  // walk to the kinds lesson (3rd? find by title)
  for (let i = 0; i < 11; i++) { if ((await page.getByTestId("lesson-title").innerText()) === "Different kinds of difficulties") break; const nx = page.getByTestId("lesson-next"); if (!(await nx.count())) break; await nx.click(); await page.waitForTimeout(200); }
  ok("kinds lesson lists difficulty cards", (await page.locator("main li").count()) >= 10);
  ok("no lesson overflow", !(await overflow()));
  if (shots && vp.name === "mobile") await page.screenshot({ path: `docs/lesson-${label}.png` });
  await page.getByTestId("back").click(); await page.waitForTimeout(200);
  ok("Back from lesson returns home", (await page.locator("[data-testid^='step-']").count()) === 4);

  // 02 Practice
  await page.getByTestId("open-02").click(); await page.waitForTimeout(200);
  await page.getByTestId("today-exercise").waitFor();
  ok("practice list has 15 exercises", (await page.locator("[data-testid^='ex-']").count()) === 15);
  ok("practice has Back", await backVisible());
  await page.getByTestId("today-exercise").click(); await page.waitForTimeout(200);
  await page.getByTestId("exercise-area").waitFor();
  ok("today's exercise opens", (await page.getByTestId("exercise-title").innerText()).length > 0);
  await page.getByTestId("back").click(); await page.waitForTimeout(200);
  ok("Back from exercise returns to practice list", (await page.getByTestId("today-exercise").count()) === 1);
  let exercised = 0;
  for (const id of ["mental", "numbersense", "clock", "fractions", "estimate", "numberline", "shopping", "money", "kitchen", "multiply", "timedetective", "directions", "map", "planner", "games"]) {
    await page.getByTestId("ex-" + id).click(); await page.waitForTimeout(200);
    await page.getByTestId("exercise-area").waitFor();
    const ms = page.getByTestId("mode-select");
    if (await ms.count()) { const opts = await ms.locator("option").count(); for (let k = 0; k < opts; k++) { await ms.selectOption({ index: k }); await page.waitForTimeout(80); } }
    await page.getByTestId("level-select").selectOption("3");
    const txt = await page.getByTestId("exercise-area").innerText();
    if (txt.trim().length > 5 && !(await overflow())) exercised++;
    else results.push({ vp: vp.name, name: "exercise problem " + id, pass: false, extra: txt.slice(0, 80) });
    if (shots && id === "mental" && vp.name === "desktop") await page.screenshot({ path: `docs/exercise-${label}.png` });
    await page.getByTestId("back").click(); await page.waitForTimeout(200);
    await page.getByTestId("today-exercise").waitFor();
  }
  ok("all 15 exercises render, all modes, no overflow", exercised === 15, exercised + "/15");
  // try answering one mental maths question
  await page.getByTestId("ex-mental").click(); await page.waitForTimeout(200);
  await page.getByTestId("exercise-area").waitFor();
  const btns = await page.getByTestId("exercise-area").locator("button").allInnerTexts();
  ok("mental maths shows interactive controls", btns.length >= 2, btns.slice(0, 14).join("|"));
  await page.getByTestId("back").click(); await page.waitForTimeout(200);
  await page.getByTestId("back").click(); await page.waitForTimeout(200);
  ok("Back from practice returns home", (await page.locator("[data-testid^='step-']").count()) === 4);

  // 03 Tools
  await page.getByTestId("open-03").click(); await page.waitForTimeout(200);
  await page.getByTestId("tool-math-clock").waitFor();
  ok("tools picker lists 8 tools", (await page.locator("[data-testid^='tool-']").count()) === 8);
  await page.getByTestId("tool-math-clock").click(); await page.waitForTimeout(200);
  await page.getByTestId("tool-title").waitFor();
  const img = page.locator("main img");
  await img.scrollIntoViewIfNeeded();
  ok("tool image loads", await img.evaluate((i) => new Promise((res) => { if (i.complete) return res(i.naturalWidth > 0); i.onload = () => res(i.naturalWidth > 0); i.onerror = () => res(false); setTimeout(() => res(false), 8000); })));
  ok("tool launch link", (await page.getByTestId("launch-math-clock").getAttribute("href")).startsWith("https://apps.mathlearningcenter.org/"));
  await page.getByTestId("challenge-clock-1").click(); await page.waitForTimeout(200);
  await page.getByTestId("challenge-title").waitFor();
  await page.getByTestId("tool-show-answer").click(); await page.waitForTimeout(200);
  ok("challenge answer reveals", (await page.getByTestId("tool-answer").count()) === 1);
  await page.getByTestId("challenge-done").click(); await page.waitForTimeout(200);
  ok("challenge marked done", (await page.getByTestId("challenge-done").innerText()).includes("Done"));
  ok("no challenge overflow", !(await overflow()));
  await page.getByTestId("back").click(); await page.waitForTimeout(200);
  ok("Back from challenge returns to tool", (await page.getByTestId("tool-title").count()) === 1);
  await page.getByTestId("back").click(); await page.waitForTimeout(200);
  ok("Back from tool returns to picker", (await page.getByTestId("tool-math-clock").count()) === 1);
  await page.getByTestId("back").click(); await page.waitForTimeout(200);
  ok("Back from tools returns home", (await page.locator("[data-testid^='step-']").count()) === 4);

  // 04 Routine & Notes
  await page.getByTestId("open-04").click(); await page.waitForTimeout(200);
  await page.getByTestId("check-read").waitFor();
  await page.getByTestId("check-read").check();
  ok("checklist ticks", (await page.getByTestId("checklist-count").innerText()).startsWith("1 of 4"));
  await page.getByTestId("tab-strategies").click(); await page.waitForTimeout(200);
  await page.getByTestId("strategy-input").fill("Write each step down");
  await page.getByTestId("strategy-add").click(); await page.waitForTimeout(200);
  ok("strategy saved", (await page.getByTestId("my-strategies").innerText()).includes("Write each step down"));
  await page.getByTestId("tab-journal").click(); await page.waitForTimeout(200);
  await page.getByTestId("journal-text").fill("Fractions felt easier today.");
  await page.getByTestId("journal-save").click(); await page.waitForTimeout(200);
  ok("journal entry saved", (await page.getByTestId("journal-entries").innerText()).includes("Fractions felt easier today."));
  await page.reload({ waitUntil: "networkidle" });
  ok("refresh on sub-view keeps working (no 404)", (await page.getByTestId("journal-entries").innerText()).includes("Fractions felt easier today."));
  await page.getByTestId("tab-routine").click(); await page.waitForTimeout(200);
  ok("checklist persists after reload", (await page.getByTestId("checklist-count").innerText()).startsWith("1 of 4"));
  ok("no notes overflow", !(await overflow()));
  await page.getByTestId("back").click(); await page.waitForTimeout(200);
  ok("Back from notes returns home", (await page.locator("[data-testid^='step-']").count()) === 4);

  const body = await page.locator("body").innerText();
  ok("no em or en dashes on landing", !/[\u2013\u2014]/.test(body));
  ok("no 'Sophie'", !/Sophie/.test(body));
  ok("zero console errors", errors.length === 0, errors.join(" | "));
  ok("zero failed requests", failed.length === 0, failed.join(" | "));
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`e2e/results-${label}.json`, JSON.stringify(results, null, 2));
const bad = results.filter((r) => !r.pass);
for (const r of results) console.log((r.pass ? "PASS" : "FAIL") + " [" + r.vp + "] " + r.name + (r.extra ? " :: " + r.extra : ""));
console.log(`${results.length - bad.length}/${results.length} passed`);
process.exit(bad.length ? 1 : 0);
