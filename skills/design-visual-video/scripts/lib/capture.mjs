// Drive a real web product in a browser and capture it: stills with measured marks, and recorded clips.
// A capture script is one .mjs file in the job folder exporting `async function run(act)`. It drives the page
// only through `act`, so every move, click, and keystroke is logged with its time and the box of its element.
//   act.still(id, {marks})   assets/extra/<id>.png at viewport × scale pixels, and the marks in assets/marks.json
//   a recorded run           clips/<name>/f00001.jpg … (frames from the browser's screencast, about 20 a second
//                            at 2×) and clips/<name>/clip.json { viewport, scale, dur, frames, cursor, events, marks }
//   a sketched run           the same clip.json with "sketch": true and one still per action, on a clock that
//                            counts what a recording would take: enough to cut and storyboard a shot in seconds
// Times are seconds from the start of the run. Positions and boxes are CSS pixels of the viewport; a still's marks
// are [x0, y0, x1, y1] in 0..1 of the image. Nothing is drawn onto the page itself.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { env, jobPath, readJson, writeJson, die } from "./config.mjs";

const sleep = ms => new Promise(r => setTimeout(r, ms));
const now = () => Date.now() / 1000;
const inOut = k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

// c: { base, viewport: [w, h], scale, hide: [css selectors], colorScheme }, from the job's plan or screens file.
export function captureConfig(c, where) {
  if (!c?.base) die(`${where} has no "base": the address the scripts open, such as "http://localhost:3000"`);
  const [width, height] = c.viewport ?? [1440, 810];
  return { base: c.base.replace(/\/+$/, ""), viewport: { width, height }, scale: c.scale ?? 2, hide: c.hide ?? [], colorScheme: c.colorScheme ?? "light" };
}
// Frames and stills come out at the browser's own scale, not a context's deviceScaleFactor, so sharp captures
// need a browser launched with these flags.
export const captureFlags = cfg => [`--force-device-scale-factor=${cfg.scale}`];

const loadScript = async file => {
  if (!fs.existsSync(jobPath(file))) die(`missing ${file}`);
  const mod = await import(pathToFileURL(jobPath(file)).href + `?t=${Date.now()}`);
  if (typeof mod.run !== "function") die(`${file} must export async function run(act)`);
  return mod.run;
};

// Sign in once, uncaptured, and keep the session for every run. `script` (such as shots/_session.mjs) is optional.
// It gets { page, goto, env }: env(name) reads the job's .env, so credentials stay out of the script.
// `state` is the file the session is saved to. It holds sign-in tokens: keep it in the job folder.
export async function ensureSession(browser, cfg, { script, state, fresh = false }) {
  if (!fs.existsSync(jobPath(script))) return undefined;
  if (!fresh && fs.existsSync(jobPath(state))) return jobPath(state);
  const run = await loadScript(script);
  const ctx = await browser.newContext({ viewport: cfg.viewport, colorScheme: cfg.colorScheme });
  const page = await ctx.newPage();
  await run({ page, env, base: cfg.base, goto: p => page.goto(p.startsWith("http") ? p : cfg.base + p, { waitUntil: "networkidle" }) });
  fs.mkdirSync(path.dirname(jobPath(state)), { recursive: true });
  await ctx.storageState({ path: jobPath(state) });
  await ctx.close();
  console.log(`session saved to ${state} (it holds sign-in tokens: it stays in the job folder)`);
  return jobPath(state);
}

// Run one capture script.
//   record: false  no frames and no pacing: the script runs fast, every target must resolve, and stills are saved
//   record: true   the same, paced for the camera, with the screencast and the log written to clips/<name>/
//   sketch: true   (with record: false) runs fast, and writes clips/<name>/ with one still after each action
//   stills: false  act.still() checks its targets but saves nothing (a rehearsal)
// Returns { ok, problems, clip, stills }.
export async function capture(browser, name, { cfg, script, record = false, sketch = false, stills = true, storageState }) {
  const run = await loadScript(script);
  const ctx = await browser.newContext({ viewport: cfg.viewport, colorScheme: cfg.colorScheme, storageState });
  const page = await ctx.newPage();
  const css = cfg.hide.length ? `${cfg.hide.join(",")}{display:none!important}` : "";
  if (css) await page.addInitScript(css => { const add = () => { const s = document.createElement("style"); s.textContent = css; document.documentElement.append(s); }; document.documentElement ? add() : document.addEventListener("DOMContentLoaded", add); }, css);

  const dir = jobPath("clips", name), problems = [], saved = [];
  const frames = [], cursor = [], events = [], marks = {};
  let mouse = { x: cfg.viewport.width * 0.62, y: cfg.viewport.height * 0.7 }, t0 = 0, cdp = null, writes = [], n = 0;
  // A recording runs on the real clock. Any other run does not wait: it counts the time a recording would take.
  let counted = 0;
  const T = () => +(record ? now() - t0 : counted).toFixed(3);
  const pace = s => (record ? sleep(s * 1000) : ((counted += s), Promise.resolve()));
  // A sketch keeps the page as it looks after each action.
  const snap = async () => {
    if (!sketch) return;
    await sleep(250); // let the page paint what the action changed
    const shot = await (cdp ?? (cdp = await ctx.newCDPSession(page))).send("Page.captureScreenshot", { format: "jpeg", quality: 88 });
    const file = `f${String(++n).padStart(5, "0")}.jpg`;
    fs.writeFileSync(path.join(dir, file), Buffer.from(shot.data, "base64"));
    frames.push([T(), file]);
  };
  const loc = target => (typeof target === "string" ? page.locator(target).first() : target);
  const describe = target => (Array.isArray(target) ? target.map(describe).join(" + ") : typeof target === "string" ? target : String(target).replace(/^locator\(|\)$/g, "")).slice(0, 90);
  // The element's box in the viewport, after scrolling it into view. null (and a logged problem) when it is not there.
  // An array of targets gives the box around all of them: a region, such as a whole row or a diagram.
  // still: measure for a still. The page must not move between two marks of one picture, so nothing is scrolled,
  // and the box is the element's words when it has words (a heading is as wide as its column; its text is not).
  const boxOf = async (target, label, { still = false } = {}) => {
    const boxes = [];
    for (const one of Array.isArray(target) ? target : [target]) {
      const l = loc(one);
      try {
        await l.waitFor({ state: "visible", timeout: record ? 15000 : 5000 });
        if (!boxes.length && !still) await l.scrollIntoViewIfNeeded();
        const b = still ? await l.evaluate(el => {
          const r = document.createRange(); r.selectNodeContents(el);
          const t = r.getBoundingClientRect(), e = el.getBoundingClientRect();
          const b = el.innerText?.trim() && t.width > 0 && !["BUTTON", "INPUT", "SELECT", "TEXTAREA"].includes(el.tagName) ? t : e;
          return { x: b.left, y: b.top, width: b.width, height: b.height };
        }) : await l.boundingBox();
        if (b) { boxes.push(b); continue; }
      } catch {}
      problems.push(`${label}: nothing visible matches ${describe(one)}`);
      console.log(`MISSING  ${label}: ${describe(one)}`);
      return null;
    }
    if (!record) console.log(`ok       ${label}`);
    const x0 = Math.min(...boxes.map(b => b.x)), y0 = Math.min(...boxes.map(b => b.y));
    return [x0, y0, Math.max(...boxes.map(b => b.x + b.width)) - x0, Math.max(...boxes.map(b => b.y + b.height)) - y0].map(v => +v.toFixed(1));
  };
  // The card, table, or row a look sits in: the nearest ancestor of all its targets that is drawn as a block (a border,
  // a shadow, a filled rounded box, or a table, section, row) and fits the window. The camera keeps it whole, so a
  // close look never cuts the heading or the number beside the thing it points at. null when there is none.
  const blockOf = async target => {
    try {
      const els = await Promise.all((Array.isArray(target) ? target : [target]).map(one => loc(one).elementHandle()));
      return await page.evaluate(els => {
        const rects = els.map(e => e.getBoundingClientRect());
        const uw = Math.max(...rects.map(r => r.right)) - Math.min(...rects.map(r => r.left)), uh = Math.max(...rects.map(r => r.bottom)) - Math.min(...rects.map(r => r.top));
        const drawn = el => {
          const s = getComputedStyle(el);
          return /^(TABLE|SECTION|ARTICLE|FORM|FIELDSET|LI|DIALOG)$/.test(el.tagName) || ["row", "table", "region", "group", "dialog", "tabpanel", "listitem"].includes(el.getAttribute("role"))
            || (parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== "none") || s.boxShadow !== "none" || (parseFloat(s.borderTopLeftRadius) > 0 && s.backgroundColor !== "rgba(0, 0, 0, 0)");
        };
        for (let el = els[0]; el && el !== document.body; el = el.parentElement) {
          if (!els.every(e => el.contains(e))) continue;
          const r = el.getBoundingClientRect();
          if (r.width > innerWidth * 0.96 || r.height > innerHeight * 0.96) return null;
          if (drawn(el) && (r.width >= uw * 1.15 || r.height >= uh * 1.15)) return [r.left, r.top, r.width, r.height].map(v => +v.toFixed(1));
        }
        return null;
      }, els);
    } catch { return null; }
  };
  const moveTo = async (x, y) => {
    const dx = x - mouse.x, dy = y - mouse.y, dist = Math.hypot(dx, dy);
    const dur = Math.min(1.1, Math.max(0.4, 0.3 + dist / 1500));
    if (dist < 2) { await page.mouse.move(x, y); mouse = { x, y }; return; }
    if (!record) { // no glide: where it starts, how long it would take, where it ends
      cursor.push([T(), +mouse.x.toFixed(1), +mouse.y.toFixed(1)]);
      await page.mouse.move(x, y); mouse = { x, y }; counted += dur;
      cursor.push([T(), +x.toFixed(1), +y.toFixed(1)]);
      return;
    }
    const steps = Math.ceil(dur * 60), start = now(), from = mouse;
    for (let i = 1; i <= steps; i++) {
      const k = inOut(i / steps), bow = Math.sin(Math.PI * k) * 0.05;
      mouse = { x: from.x + dx * k - dy * bow, y: from.y + dy * k + dx * bow };
      await page.mouse.move(mouse.x, mouse.y);
      cursor.push([T(), +mouse.x.toFixed(1), +mouse.y.toFixed(1)]);
      const wait = start + (i / steps) * dur - now();
      if (wait > 0) await sleep(wait * 1000);
    }
  };
  const settle = () => page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});

  const act = {
    page, base: cfg.base,
    // Open a page. Loading time is cut from a recording.
    async goto(p) {
      const a = T();
      await page.goto(p.startsWith("http") ? p : cfg.base + p, { waitUntil: "networkidle" });
      await pace(0.4);
      events.push({ type: "skip", t0: a, t1: T(), label: `open ${p}` });
      await snap();
    },
    // Move the cursor to the element and click it. follow: false keeps the camera where it is (the click matters
    // for what it starts somewhere else).
    async click(target, o = {}) {
      const label = o.label ?? `click ${describe(target)}`, box = await boxOf(target, label);
      if (!box) return;
      const x = box[0] + box[2] * (o.at?.[0] ?? 0.5), y = box[1] + box[3] * (o.at?.[1] ?? 0.5);
      await moveTo(x, y); await pace(0.18);
      events.push({ type: "click", t: T(), x: +x.toFixed(1), y: +y.toFixed(1), box, label, zoom: o.zoom, follow: o.follow });
      await page.mouse.down(); await pace(0.07); await page.mouse.up();
      // Waiting is cut: the viewer sees the click land, then the page it led to, not the loading in between.
      const clicked = T();
      await settle();
      if (record && T() - clicked > 0.7) events.push({ type: "skip", t0: +(clicked + 0.25).toFixed(3), t1: T(), label: "loading after the click" });
      await pace(0.1); await snap(); await pace(Math.max(0, (o.hold ?? 0.6) - 0.1));
    },
    // Click the field, then type into it key by key.
    async type(target, text, o = {}) {
      const label = o.label ?? `type into ${describe(target)}`, box = await boxOf(target, label);
      if (!box) return;
      await moveTo(box[0] + box[2] - Math.min(36, box[2] * 0.15), box[1] + box[3] / 2); await pace(0.15); // the far end: the cursor stays off the words
      await page.mouse.down(); await page.mouse.up(); await pace(0.25);
      const a = T();
      if (!record) { await page.keyboard.type(text); counted += text.length * 0.06; await snap(); }
      else for (const ch of text) { await page.keyboard.type(ch); await sleep(o.delay ?? (ch === " " ? 70 : 38 + (ch.charCodeAt(0) % 5) * 9)); }
      events.push({ type: "type", t0: a, t1: T(), box, text, label, zoom: o.zoom, follow: o.follow });
      await pace(o.hold ?? 0.7);
    },
    // Move the cursor over the element without clicking.
    async hover(target, o = {}) {
      const label = o.label ?? `hover ${describe(target)}`, box = await boxOf(target, label);
      if (!box) return;
      await moveTo(box[0] + box[2] / 2, box[1] + box[3] / 2);
      await snap();
      events.push({ type: "look", t: T(), hold: o.hold ?? 1.2, dwell: o.dwell, box, block: o.tight ? null : await blockOf(target), label, zoom: o.zoom });
      await pace(o.hold ?? 1.2);
    },
    // Point the camera at the element, with no cursor move: "look here". The video stays on it for the motion
    // level's dwell, whatever `hold` is: `hold` only has to be long enough for the page to finish what it is doing.
    async look(target, o = {}) {
      const label = o.label ?? `look at ${describe(target)}`, box = await boxOf(target, label);
      if (!box) return;
      events.push({ type: "look", t: T(), hold: o.hold ?? 2, dwell: o.dwell, box, block: o.tight ? null : await blockOf(target), label, zoom: o.zoom });
      await pace(o.hold ?? 2);
    },
    // Travel across something too wide or too tall to read whole: the camera arrives on `from`, then moves to `to`
    // at one zoom. over: seconds the travel takes (default: by the distance). Nothing happens on the page.
    async pan(fromTarget, toTarget, o = {}) {
      const label = o.label ?? `pan from ${describe(fromTarget)} to ${describe(toTarget)}`, box = await boxOf(fromTarget, label), box2 = box && await boxOf(toTarget, label);
      if (!box || !box2) return;
      events.push({ type: "pan", t: T(), hold: o.hold ?? 4, over: o.over, box, box2, label, zoom: o.zoom });
      await pace(o.hold ?? 4);
    },
    // Show the whole page.
    async wide(o = {}) { events.push({ type: "wide", t: T(), hold: o.hold ?? 1.5, label: o.label ?? "the whole page" }); await pace(o.hold ?? 1.5); },
    // Leave the page as it is for a moment (an animation playing, a result to read).
    async hold(seconds = 1) { events.push({ type: "hold", t0: T(), t1: +(T() + seconds).toFixed(3) }); await pace(seconds); await snap(); },
    // Scroll the page by dy pixels, smoothly.
    async scroll(dy, o = {}) {
      const a = T(), steps = record ? Math.max(8, Math.round(Math.abs(dy) / 40)) : 1;
      for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, dy / steps); await pace(0.016); }
      await pace(o.hold ?? 0.6);
      events.push({ type: "scroll", t0: a, t1: T(), dy });
      await snap();
    },
    // Run fn, and cut the time it takes out of a recording (a slow load, a wait for a job).
    async skip(fn, label = "wait") { const a = T(); await fn(); events.push({ type: "skip", t0: a, t1: T(), label }); await snap(); },
    // Name an element's box, for a camera target in a recording.
    async mark(nameOfMark, target) { const box = await boxOf(target, `mark ${nameOfMark}`); if (box) marks[nameOfMark] = box; },
    // Save the page as it is now to assets/extra/<id>.png, with the measured box of each named element in
    // assets/marks.json: { name: target }. A callout in the video is placed from these, never by eye.
    async still(id, o = {}) {
      await settle(); await sleep(350);
      const { width, height } = cfg.viewport, found = {};
      for (const [k, target] of Object.entries(o.marks ?? {})) {
        const b = await boxOf(target, `still ${id}: mark ${k}`, { still: true });
        if (b) found[k] = [b[0] / width, b[1] / height, (b[0] + b[2]) / width, (b[1] + b[3]) / height].map(v => +v.toFixed(4));
      }
      for (const [k, b] of Object.entries(found)) if (b[0] < 0 || b[1] < 0 || b[2] > 1 || b[3] > 1) { problems.push(`still ${id}: mark ${k} is outside the picture: scroll so that every marked element is in the window (act.scroll), or take two stills`); console.log(`OUTSIDE  still ${id}: mark ${k}`); delete found[k]; }
      if (!stills) return;
      fs.mkdirSync(jobPath("assets/extra"), { recursive: true });
      if (!record && !o.keepPointer) { await page.mouse.move(width - 2, height - 2); await sleep(150); } // off any hover state
      // Through the DevTools protocol, which captures at the browser's scale (captureFlags); page.screenshot gives 1×.
      const shot = await (cdp ?? (cdp = await ctx.newCDPSession(page))).send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width, height, scale: 1 } });
      fs.writeFileSync(jobPath("assets/extra", `${id}.png`), Buffer.from(shot.data, "base64"));
      writeJson("assets/marks.json", { ...readJson("assets/marks.json", {}), [id]: found });
      saved.push(id);
      console.log(`still    assets/extra/${id}.png${Object.keys(found).length ? `, marks: ${Object.keys(found).join(", ")}` : ""}`);
    },
  };

  if (record || sketch) { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); }
  if (record) {
    cdp ??= await ctx.newCDPSession(page);
    cdp.on("Page.screencastFrame", f => {
      const file = `f${String(++n).padStart(5, "0")}.jpg`;
      frames.push([f.metadata.timestamp, file]);
      writes.push(fs.promises.writeFile(path.join(dir, file), Buffer.from(f.data, "base64")));
      cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
    });
  }
  t0 = now();
  let error = null;
  try {
    if (cdp) await cdp.send("Page.startScreencast", { format: "jpeg", quality: 88, everyNthFrame: 1, maxWidth: cfg.viewport.width * cfg.scale, maxHeight: cfg.viewport.height * cfg.scale });
    await run(act);
    await pace(0.5);
  } catch (e) { error = e; problems.push(`the script stopped: ${e.message.split("\n")[0]}`); }
  const dur = T();
  if (cdp) { await cdp.send("Page.stopScreencast").catch(() => {}); await Promise.all(writes); }
  await ctx.close();
  if (sketch && !error) {
    if (!frames.length) { problems.push("the script opened no page: start it with act.goto()"); return { ok: false, problems, stills: saved }; }
    const clip = { name, sketch: true, viewport: [cfg.viewport.width, cfg.viewport.height], scale: cfg.scale, dur, frames, cursor, events: events.sort((p, q) => (p.t ?? p.t0) - (q.t ?? q.t0)), marks };
    writeJson(`clips/${name}/clip.json`, clip);
    return { ok: !problems.length, problems, clip, stills: saved };
  }
  if (!record || error) return { ok: !problems.length, problems, stills: saved };

  // Frame times are the browser's own clock: put them on the run's clock, and keep the last frame before the start.
  const rel = frames.map(([t, f]) => [+(t - t0).toFixed(3), f]).sort((p, q) => p[0] - q[0]);
  const first = Math.max(0, rel.findLastIndex(([t]) => t <= 0));
  for (const [, f] of rel.slice(0, first)) fs.rmSync(path.join(dir, f));
  const kept = rel.slice(first).map(([t, f]) => [Math.max(0, t), f]);
  if (!kept.length) { problems.push("the browser sent no frames"); return { ok: false, problems, stills: saved }; }
  const clip = { name, viewport: [cfg.viewport.width, cfg.viewport.height], scale: cfg.scale, dur, frames: kept, cursor, events: events.sort((p, q) => (p.t ?? p.t0) - (q.t ?? q.t0)), marks };
  writeJson(`clips/${name}/clip.json`, clip);
  return { ok: !problems.length, problems, clip, stills: saved };
}
