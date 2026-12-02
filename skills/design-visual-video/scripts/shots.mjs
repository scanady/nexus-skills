// Visual QA: render exact timeline moments into labelled 2×2 contact sheets (four frames per image read).
// Usage: node shots.mjs 3.2 12 18.5 40        → shots/sheet-01.jpg (+ more sheets if >4 times)
//        node shots.mjs --auto                 → per scene: just after entry, middle, just before exit
//        node shots.mjs --scene recap,hook     → the same three moments for the named scene(s)
//        node shots.mjs 12.4 --full            → also writes shots/t12.4.jpg at full resolution (for detail checks)
//        node shots.mjs --marks                → shots/marks-NN.jpg: every screen().mark() callout, cropped at full
//                                                resolution when it is fully drawn (--auto includes this)
// Prints console errors and the text visible at each moment.
import "./lib/job.mjs";
import fs from "node:fs";
import { args, jobPath } from "./lib/config.mjs";
import { launch, openPage } from "./lib/browser.mjs";

const a = args();
const browser = await launch();
const { page, errors, meta } = await openPage(browser);
let times = a._.map(Number).filter(Number.isFinite);
if (a.auto || a.scene) {
  const want = a.scene ? new Set(String(a.scene).split(",")) : null;
  for (const s of meta.scenes.filter(s => !want || want.has(s.name))) {
    const len = s.end - s.start;
    times.push(s.start + Math.min(0.9, len * 0.2), s.start + len * 0.55, s.end - Math.min(0.5, len * 0.1));
  }
}
times = [...new Set(times.map(t => +Math.min(Math.max(0, t), meta.dur - 0.01).toFixed(2)))].sort((x, y) => x - y);
fs.mkdirSync(jobPath("shots"), { recursive: true });

// Callout crops: each mark 0.8 s into its first stretch on screen (once its ring has drawn on), at 1:1 pixels, with
// its measured box dashed in yellow. Read them to check the ring sits on the element, not beside it.
if (a.auto || a.marks) {
  const crops = await page.evaluate(async ({ dur }) => {
    const runs = new Map();
    for (let t = 0; t < dur; t += 0.1) {
      await window.__render(t);
      const now = new Set();
      for (const m of window.__marks()) {
        const k = `${m.id}.${m.name}`; now.add(k);
        const r = runs.get(k);
        if (!r) runs.set(k, { k, a: t, b: t, m, open: true });
        else if (r.open) { r.b = t; r.m = m; }
      }
      for (const r of runs.values()) if (!now.has(r.k)) r.open = false;
    }
    const src = window.__canvas, out = [];
    for (const r of runs.values()) {
      const t = Math.min(r.a + 0.8, r.b);
      await window.__render(t);
      const m = window.__marks().find(x => `${x.id}.${x.name}` === r.k) ?? r.m;
      const bw = m.x1 - m.x0, bh = m.y1 - m.y0, pad = Math.max(80, Math.max(bw, bh) * 0.6);
      const x = Math.max(0, m.x0 - pad), y = Math.max(0, m.y0 - pad), w = Math.min(src.width, m.x1 + pad) - x, h = Math.min(src.height, m.y1 + pad) - y;
      const tile = document.createElement("canvas"); tile.width = 960; tile.height = 540;
      const c = tile.getContext("2d"); c.fillStyle = "#222"; c.fillRect(0, 0, 960, 540);
      const s = Math.min(960 / w, 540 / h, 1), dx = (960 - w * s) / 2, dy = (540 - h * s) / 2;
      c.drawImage(src, x, y, w, h, dx, dy, w * s, h * s);
      c.setLineDash([8, 6]); c.strokeStyle = "#ffe066"; c.lineWidth = 2;
      c.strokeRect(dx + (m.x0 - x) * s, dy + (m.y0 - y) * s, bw * s, bh * s);
      const label = `${t.toFixed(2)}s  ${r.k}${m.inside ? "" : "  OUTSIDE ITS SCREEN"}`;
      c.setLineDash([]); c.font = "bold 24px sans-serif"; c.fillStyle = "rgba(0,0,0,.75)"; c.fillRect(6, 6, c.measureText(label).width + 20, 36);
      c.fillStyle = m.inside ? "#ffe066" : "#ff6b6b"; c.fillText(label, 16, 32);
      out.push({ label, tile: tile.toDataURL("image/jpeg", 0.9) });
    }
    return out;
  }, { dur: meta.dur });
  for (let g = 0; g < crops.length; g += 4) {
    const tiles = crops.slice(g, g + 4);
    const sheet = await page.evaluate(async tiles => {
      const s = document.createElement("canvas"); s.width = 1920; s.height = 1080;
      const c = s.getContext("2d"); c.fillStyle = "#000"; c.fillRect(0, 0, 1920, 1080);
      for (const [k, d] of tiles.entries()) { const im = new Image(); im.src = d; await im.decode(); c.drawImage(im, (k % 2) * 960, Math.floor(k / 2) * 540); }
      return s.toDataURL("image/jpeg", 0.88);
    }, tiles.map(x => x.tile));
    const name = `shots/marks-${String(g / 4 + 1).padStart(2, "0")}.jpg`;
    fs.writeFileSync(jobPath(name), Buffer.from(sheet.split(",")[1], "base64"));
    console.log(`${name}  ${tiles.map(x => x.label).join(" | ")}`);
  }
  if (!crops.length && a.marks) console.log("no screen().mark() callouts in this video");
}
if (!times.length && a.marks) { await browser.close(); process.exit(0); }
if (!times.length) { console.error("give times in seconds, or --auto, --scene <name>, or --marks"); process.exit(1); }

for (let g = 0; g < times.length; g += 4) {
  const group = times.slice(g, g + 4);
  const res = await page.evaluate(async ({ group, full }) => {
    const src = window.__canvas, W = src.width, H = src.height;
    const sheet = document.createElement("canvas"); sheet.width = W; sheet.height = H;
    const c = sheet.getContext("2d"); c.fillStyle = "#222"; c.fillRect(0, 0, W, H);
    const info = [], fulls = {};
    for (const [k, t] of group.entries()) {
      await window.__render(t);
      if (full) fulls[t] = src.toDataURL("image/jpeg", 0.9);
      const x = (k % 2) * W / 2, y = Math.floor(k / 2) * H / 2;
      c.drawImage(src, x, y, W / 2, H / 2);
      const label = `${t.toFixed(2)}s  ${window.__active(t).join(" → ")}`;
      c.font = "bold 26px sans-serif"; const w = c.measureText(label).width;
      c.fillStyle = "rgba(0,0,0,.72)"; c.fillRect(x + 8, y + 8, w + 20, 40);
      c.fillStyle = "#ffe066"; c.fillText(label, x + 18, y + 38);
      info.push({ t, scenes: window.__active(t), text: window.__text().filter(b => b.alpha > 0.3).map(b => b.str) });
    }
    c.strokeStyle = "#000"; c.lineWidth = 4; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.stroke();
    return { sheet: sheet.toDataURL("image/jpeg", 0.85), info, fulls };
  }, { group, full: !!a.full });
  const name = `shots/sheet-${String(g / 4 + 1).padStart(2, "0")}.jpg`;
  fs.writeFileSync(jobPath(name), Buffer.from(res.sheet.split(",")[1], "base64"));
  for (const [t, d] of Object.entries(res.fulls)) { fs.writeFileSync(jobPath(`shots/t${t}.jpg`), Buffer.from(d.split(",")[1], "base64")); console.log(`shots/t${t}.jpg`); }
  console.log(name);
  for (const i of res.info) console.log(`  ${i.t.toFixed(2)}s [${i.scenes.join(", ") || "NO SCENE"}] ${i.text.map(s => JSON.stringify(s.slice(0, 50))).join(" | ")}`);
}
const uniq = [...new Set(errors)];
if (uniq.length) { console.log(`\nconsole errors (${uniq.length}):`); uniq.slice(0, 30).forEach(e => console.log("  " + e)); }
await browser.close();
