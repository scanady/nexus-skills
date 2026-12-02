// Measured element boxes for screenshots, so callouts land on the element instead of near it.
// assets/marks.json: { "<image id>": { "<mark name>": [x0, y0, x1, y1] } }, each 0..1 of the image.
// Best source: the browser, when you capture the screenshot yourself (exact; see engine-api.md → Marks).
// For a supplied screenshot, measure by eye on a labelled grid, then prove the result:
// Usage: node marks.mjs grid <id> [--step 0.05]  → shots/grid-<id>.jpg: the image at full size with a labelled grid
//        node marks.mjs proof [id ...]           → shots/marks-proof-<id>.jpg: every mark drawn on its image, named
// Fix any box that does not hug its element, and run proof again. screen("<id>").mark("<name>") then places it.
import "./lib/job.mjs";
import fs from "node:fs";
import { args, jobPath, readJson, die } from "./lib/config.mjs";
import { loadImages } from "./lib/page.mjs";
import { launch } from "./lib/browser.mjs";

const a = args(), [cmd, ...ids] = a._.map(String);
if (cmd !== "grid" && cmd !== "proof") die("usage: node marks.mjs grid <id> [--step 0.05] | node marks.mjs proof [id ...]");
const marks = readJson("assets/marks.json", {});
const want = cmd === "grid" ? ids.slice(0, 1) : ids.length ? ids : Object.keys(marks);
if (!want.length) die(cmd === "grid" ? "give the image id: node marks.mjs grid <id>" : "assets/marks.json has no marks yet");
const images = loadImages(new Set(want));
for (const id of want) if (!images[id]) die(`no image "${id}" in assets/ or assets/extra/`);
for (const [id, m] of Object.entries(marks)) for (const [name, b] of Object.entries(m)) {
  if (!Array.isArray(b) || b.length !== 4 || b.some(v => !(v >= 0 && v <= 1)) || b[2] <= b[0] || b[3] <= b[1]) die(`assets/marks.json ${id}.${name} must be [x0, y0, x1, y1] with 0 ≤ x0 < x1 ≤ 1 and 0 ≤ y0 < y1 ≤ 1`);
}
fs.mkdirSync(jobPath("shots"), { recursive: true });

const browser = await launch();
const page = await browser.newPage();
for (const id of want) {
  const jpg = await page.evaluate(async ({ src, cmd, step, boxes }) => {
    const im = new Image(); im.src = src; await im.decode();
    const c = document.createElement("canvas"); c.width = im.width; c.height = im.height;
    const g = c.getContext("2d"); g.drawImage(im, 0, 0);
    const W = im.width, H = im.height, fs = Math.max(14, Math.round(Math.min(W, H) / 70));
    const tag = (s, x, y, fill) => { g.font = `bold ${fs}px sans-serif`; const w = g.measureText(s).width + 10; g.fillStyle = fill; g.fillRect(x, y, w, fs + 8); g.fillStyle = "#fff"; g.fillText(s, x + 5, y + fs + 2); };
    if (cmd === "grid") {
      const n = Math.round(5 / step); // minor lines every step/5, labelled major lines every step
      for (let i = 0; i <= n; i++) {
        const k = i / n, major = i % 5 === 0;
        g.strokeStyle = major ? "rgba(255,0,90,.7)" : "rgba(255,0,90,.16)"; g.lineWidth = major ? 1.5 : 1;
        g.beginPath(); g.moveTo(k * W, 0); g.lineTo(k * W, H); g.moveTo(0, k * H); g.lineTo(W, k * H); g.stroke();
        if (major && k > 0 && k < 1) { tag(k.toFixed(2), k * W + 2, 2, "rgba(255,0,90,.85)"); tag(k.toFixed(2), 2, k * H + 2, "rgba(255,0,90,.85)"); }
      }
    } else {
      Object.entries(boxes).forEach(([name, [x0, y0, x1, y1]], i) => {
        const hue = (i * 67) % 360;
        g.strokeStyle = `hsl(${hue} 90% 45%)`; g.lineWidth = Math.max(2, fs / 6);
        g.strokeRect(x0 * W, y0 * H, (x1 - x0) * W, (y1 - y0) * H);
        tag(name, x0 * W, Math.max(0, y0 * H - fs - 10), `hsl(${hue} 90% 35%)`);
      });
    }
    return c.toDataURL("image/jpeg", 0.9);
  }, { src: images[id], cmd, step: +(a.step ?? 0.05), boxes: marks[id] ?? {} });
  const out = cmd === "grid" ? `shots/grid-${id}.jpg` : `shots/marks-proof-${id}.jpg`;
  fs.writeFileSync(jobPath(out), Buffer.from(jpg.split(",")[1], "base64"));
  console.log(`${out}${cmd === "proof" ? `  ${Object.keys(marks[id] ?? {}).length} marks` : ""}`);
}
await browser.close();
