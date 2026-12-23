import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const svg = readFileSync(new URL("../public/icon.svg", import.meta.url), "utf8");
const b = await chromium.launch();
const p = await b.newPage();
async function shot(size, file, pad = 0, bg = "transparent") {
  await p.setViewportSize({ width: size, height: size });
  const inner = Math.round(size * (1 - pad * 2));
  await p.setContent(`<html><body style="margin:0;background:${bg};display:grid;place-items:center;width:${size}px;height:${size}px">${svg.replace("<svg", `<svg width="${inner}" height="${inner}"`)}</body></html>`);
  await p.screenshot({ path: new URL("../public/" + file, import.meta.url).pathname, omitBackground: bg === "transparent" });
}
await shot(192, "pwa-192.png");
await shot(512, "pwa-512.png");
await shot(512, "pwa-512-maskable.png", 0.1, "#6d5dfc");
await shot(180, "apple-touch-icon.png", 0.06, "#ffffff");
await b.close();
console.log("icons done");
