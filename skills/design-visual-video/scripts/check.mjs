// Check the cut before anyone watches it: the plan against the craft rules, and the built page frame by frame.
// Usage: node check.mjs [--step 0.2]   (after build.mjs)
// Plan: a level, a concept, an intro and an outro, a voice, how much of the video is the product, shot and title lengths, the length
//   against the brief, numbers and words against facts.md and brief.json, clips older than their shot script.
// Page: console errors, gaps with no beat, text outside the safe area or overlapping, a blank first frame,
//   a title that leaves before it can be read, sound effects the motion level does not have.
// Exit 0 = clean or warnings only; 5 = errors to fix before rendering.
import "./lib/job.mjs";
import fs from "node:fs";
import { JOB, args, config, jobPath, readJson } from "./lib/config.mjs";
import { TYPES, typeOf } from "./lib/skill.mjs";
import { launch, openPage } from "./lib/browser.mjs";

const a = args(), STEP = +(a.step ?? 0.2), MARGIN = 0.04;
const { width: W, height: H } = config.video;
const brief = readJson("brief.json", {}), plan = readJson("plan.json"), cut = readJson("cut.json");
const facts = fs.existsSync(jobPath("facts.md")) ? fs.readFileSync(jobPath("facts.md"), "utf8") : "";
const errs = [], warns = [];
// What a type allows (lib/skill.mjs): a demo is short shots and few words; an overview or a walkthrough explains more.
const type = typeOf(JOB), T = TYPES[type], long = type !== "demo", hybrid = type === "hybrid";
// A hybrid explains first: drawn scenes open it, and the product may wait for them and fill less of the video.
const LIMIT = { shot: long ? 30 : 16, talk: long ? 0.9 : 0.75, product: hybrid ? 0.4 : 0.6 };
const target = brief.lengthSec;
const wordsOf = b => (b.words ? [b.kicker, b.words.map(w => w.w).join(" ")].filter(Boolean).join(" ") : [b.text, b.sub, b.cta, b.label, b.note, b.caption, b.headline?.map(w => w.w).join(" ")].filter(Boolean).join(" "));
const mmss = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;

// ---------- the plan ----------
const shots = cut.beats.filter(b => b.kind === "shot"), titles = cut.beats.filter(b => b.kind === "title");
const headed = [...titles, ...shots.filter(b => b.headline).map(b => ({ words: b.headline }))]; // every block of title words
const concept = plan.concept ?? {};
const unset = ["takeaway", "throughLine", "tension", "signature"].filter(k => !concept[k]);
if (unset.length) warns.push(`plan.json concept has no ${unset.join(", ")}: decide the concept before the beats`);
if ((concept.alternatives ?? []).length < 2) warns.push("plan.json concept lists fewer than 2 alternatives: write three concepts, keep the two you did not pick");
if (!brief.viewer?.wants) warns.push("brief.json has no viewer.wants: say what the viewer wants, in their words");
if (!shots.length) errs.push("the cut has no shot: a product video shows the product in use");
const sketched = shots.filter(b => b.sketch).map(b => b.name);
if (sketched.length) warns.push(`${sketched.join(", ")}: storyboard stills, not a recording. Fine for the storyboard; run capture.mjs before the draft and the final render`);
const firstShot = shots[0];
if (cut.beats[0].kind !== "intro") warns.push("the first beat is not an intro: open on the product's name, for two or three seconds");
const openers = cut.beats.slice(0, firstShot ? cut.beats.indexOf(firstShot) : 0).filter(b => b.kind === "scene");
if (hybrid && !openers.length) warns.push("a hybrid opens on drawn scenes that explain the problem and the idea, before the first shot: add \"scene\" beats after the intro (references/video-types.md → The hybrid shape)");
if (hybrid && firstShot && firstShot.start > Math.max(40, cut.dur * 0.4)) warns.push(`the product first appears at ${mmss(firstShot.start)}: the explanation before it is too long. Cut a scene, or move one between the shots`);
if (!hybrid && cut.beats.filter(b => b.kind === "scene").length > 2) warns.push(`${cut.beats.filter(b => b.kind === "scene").length} drawn scenes in a ${type}: more than two, and the video is a hybrid (--type hybrid) or an explainer that plays shots`);
if (!hybrid && firstShot && firstShot.start > 3.5) warns.push(`the product first appears at ${mmss(firstShot.start)}: show it right after the intro. Give the first shot the opening question as its "headline", not a title card of its own`);
const cues = readJson("cues.json", []);
if (!cues.length) warns.push('no beat has a spoken line ("say"): a product video is narrated unless the user asked for none');
if (cues.some(c => c.timing === "silent")) warns.push("the spoken lines are silent stand-ins: run voice.mjs for the real voice before the final render");
const spoken = cues.reduce((n, c) => n + c.text.split(/\s+/).length, 0), talk = cues.reduce((s, c) => s + c.dur, 0);
if (talk > cut.dur * LIMIT.talk) warns.push(`the voice talks for ${Math.round(talk / cut.dur * 100)}% of the video: leave room for the product and the music, and cut ${Math.round(spoken * 0.2)} words`);
const share = shots.reduce((s, b) => s + b.dur, 0) / cut.dur;
if (share < LIMIT.product) warns.push(`the product is on screen for ${Math.round(share * 100)}% of the video: aim for ${LIMIT.product * 100}% or more, and cut a title or a card`);
for (const b of shots) {
  if (b.dur > LIMIT.shot) warns.push(`shot "${b.name}" runs ${b.dur.toFixed(1)} s: one task fits in ${long ? "8 to 25" : "6 to 14"} s. Split it, or drop a look`);
  if (b.dur < 3.5) warns.push(`shot "${b.name}" runs ${b.dur.toFixed(1)} s: too short to follow`);
  if (b.cam.length === 1 && cut.level !== "minimal") warns.push(`shot "${b.name}" never moves the camera: give it a click, a typed field, or a look`);
  const script = jobPath("shots", `${b.name}.mjs`), clip = jobPath("clips", b.clip, "clip.json");
  if (fs.existsSync(script) && fs.statSync(script).mtimeMs > fs.statSync(clip).mtimeMs) warns.push(`shots/${b.name}.mjs changed after its clip was recorded: run capture.mjs ${b.name}, then cut.mjs`);
}
for (const b of headed) if (b.words.length > 8) warns.push(`title "${wordsOf(b).slice(0, 50)}" has ${b.words.length} words: 3 to 7 read at a glance`);
for (const b of headed) if (!b.words.some(w => w.accent)) warns.push(`title "${wordsOf(b).slice(0, 50)}" marks no words with *asterisks*: accent the words that carry the benefit`);
if (titles.length && titles.length > shots.length + 1) warns.push(`${titles.length} titles for ${shots.length} shots: one title sets up one shot`);
if (long && cut.dur > 90 && titles.filter(b => b.kicker).length < 2) warns.push(`a ${Math.round(cut.dur)} s video needs parts the viewer can follow: give the title before each part a "kicker" ("Part 2 of 4", or the part's name)`);
if (target && (target < T.range[0] || target > T.range[1])) warns.push(`brief.json lengthSec is ${target} s, outside what a ${type} is for (${T.range[0]} to ${T.range[1]} s): change the type, or split the subject into a series (references/video-types.md)`);
if (cut.beats.at(-1).kind !== "outro") warns.push("the last beat is not an outro: close on the product's name and the takeaway");
if (target && Math.abs(cut.dur - target) / target > 0.2) warns.push(`the cut runs ${mmss(cut.dur)}, more than 20% off the ${mmss(target)} target: ${cut.dur > target ? "drop a beat, or shorten the looks" : "add a task the viewer needs, or lower lengthSec in brief.json"}`);
// Numbers and words on title cards: every number has a source, the audience's words are there, the viewer is "you".
const shown = cut.beats.map(wordsOf).join(" ");
const known = new Set((facts.replace(/https?:\/\/\S+/g, "").match(/\d[\d,.]*\d|\d/g) ?? []).map(n => n.replace(/,/g, "")));
for (const n of new Set((shown.match(/\d[\d,.]*\d|\d/g) ?? []).map(n => n.replace(/,/g, "")))) if (!known.has(n)) warns.push(`number ${n} is on a card but not in facts.md: add it with a source, or cut it`);
for (const name of brief.viewer?.thirdPerson ?? []) if (new RegExp(`(^|[^\\p{L}])${name.replace(/[.*+?^$()|[\]{}\\]/g, "\\$&")}(?![\\p{L}])`, "iu").test(shown)) warns.push(`a card calls the viewer "${name}": say "you" or "your"`);
// The spoken lines: short, to "you", and no number without a source.
for (const c of cues) {
  const n = c.text.split(/\s+/).length, quote = `"${c.text.slice(0, 44)}${c.text.length > 44 ? "…" : ""}"`;
  if (n > (long ? 34 : 22)) warns.push(`the line ${quote} has ${n} words: ${long ? "one or two sentences a beat, up to 30 words" : "one short sentence a beat, 8 to 18 words"}`);
  for (const name of brief.viewer?.thirdPerson ?? []) if (new RegExp(`(^|[^\\p{L}])${name.replace(/[.*+?^$()|[\]{}\\]/g, "\\$&")}(?![\\p{L}])`, "iu").test(c.text)) warns.push(`the line ${quote} calls the viewer "${name}": say "you" or "your"`);
  for (const num of new Set((c.text.match(/\d[\d,.]*\d|\d/g) ?? []).map(x => x.replace(/,/g, "")))) if (!known.has(num)) warns.push(`number ${num} is spoken in ${quote} but not in facts.md: add it with a source, or cut it`);
}
for (const b of [cut.beats[0], cut.beats.at(-1)]) if ((b.kind === "intro" || b.kind === "outro") && !(b.logo && ["svg", "png", "webp", "jpg"].some(e => fs.existsSync(jobPath("assets/extra", `${b.logo}.${e}`))))) warns.push(`the ${b.kind} shows no logo: save the product's mark to assets/extra/logo.svg and set "logo": "logo" on the beat`);

// ---------- the page ----------
const browser = await launch();
const { page, errors, meta } = await openPage(browser);
const samples = await page.evaluate(async ({ dur, step }) => {
  const out = [];
  for (let t = 0; t < dur; t += step) { await window.__render(t); out.push({ t: +t.toFixed(3), scenes: window.__active(t), text: window.__text() }); }
  return out;
}, { dur: meta.dur, step: STEP });
const sfx = await page.evaluate(() => window.__sfx());
const frame0 = await page.evaluate(async () => {
  await window.__render(0);
  const c = window.__canvas, copy = Object.assign(document.createElement("canvas"), { width: c.width, height: c.height }), g = copy.getContext("2d", { willReadFrequently: true });
  g.drawImage(c, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data, v = [];
  for (let i = 0; i < d.length; i += 64) v.push(d[i] * 0.2126 + d[i + 1] * 0.7152 + d[i + 2] * 0.0722);
  const mean = v.reduce((s, x) => s + x, 0) / v.length;
  return { mean, std: Math.sqrt(v.reduce((s, x) => s + (x - mean) ** 2, 0) / v.length) };
});
await browser.close();

for (const e of new Set(errors)) errs.push(`console: ${e}`);
// The audience's words: on a title, a card, or in a drawn scene.
const onScreen = `${shown} ${samples.flatMap(x => x.text.map(t => t.str)).join(" ")}`.toLowerCase();
for (const term of brief.terms ?? []) if (!onScreen.includes(term.toLowerCase())) warns.push(`term "${term}" from brief.json is on no title, card, or drawn scene`);
let gap = null;
for (const s of samples) {
  const empty = !s.scenes.length && s.t < meta.dur - 0.2;
  if (empty && gap === null) gap = s.t;
  if (!empty && gap !== null) { errs.push(`no beat from ${gap.toFixed(2)}s to ${s.t.toFixed(2)}s (black frames)`); gap = null; }
}
const once = new Set(), warnOnce = (k, m) => { if (!once.has(k)) { once.add(k); warns.push(m); } };
const spans = new Map();
// While one beat pushes or zooms the last one out, its words move through the frame edge on purpose.
const changing = t => cut.overlap > 0 && cut.beats.some((b, i) => i && t >= b.start - 0.05 && t <= b.start + cut.overlap + 0.3);
for (const s of samples) {
  const vis = s.text.filter(b => b.alpha >= 0.5);
  for (const b of vis) {
    const mx = W * MARGIN, my = H * MARGIN;
    if (!changing(s.t) && (b.x0 < mx || b.y0 < my || b.x1 > W - mx || b.y1 > H - my) && !(b.x1 < 0 || b.x0 > W || b.y1 < 0 || b.y0 > H)) warnOnce(`safe:${b.str}`, `${s.t.toFixed(1)}s text outside the safe area: "${b.str.slice(0, 50)}"`);
    if (b.alpha >= 0.95) { const sp = spans.get(b.str) ?? { a: s.t, b: s.t }; sp.b = s.t; spans.set(b.str, sp); }
  }
  if (changing(s.t)) continue; // two beats cross: their words lie over each other for a moment, on purpose
  for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) {
    const p = vis[i], q = vis[j], ix = Math.min(p.x1, q.x1) - Math.max(p.x0, q.x0), iy = Math.min(p.y1, q.y1) - Math.max(p.y0, q.y0);
    if (ix > 0 && iy > 0 && ix * iy > 0.12 * Math.min((p.x1 - p.x0) * (p.y1 - p.y0), (q.x1 - q.x0) * (q.y1 - q.y0)) && p.str !== q.str) warnOnce(`ov:${p.str}|${q.str}`, `${s.t.toFixed(1)}s overlapping text: "${p.str.slice(0, 40)}" × "${q.str.slice(0, 40)}"`);
  }
}
// A card is read as a whole: every word must be fully there for 0.4 s plus 0.2 s a word.
for (const b of cut.beats.filter(b => b.kind === "title")) {
  const last = spans.get(b.words.at(-1).w), need = (0.4 + 0.2 * b.words.length) / 1.4; // the floor: what the fast pace gives
  if (!last || last.b - last.a + STEP < need - 0.05) warns.push(`title "${wordsOf(b).slice(0, 50)}" is complete for ${(last ? last.b - last.a + STEP : 0).toFixed(1)} s; it needs ${need.toFixed(1)} s`); // a sample sees it one step late
}
if (frame0.std < 6 || frame0.mean < 8) warns.push(`the first frame is flat or black (mean ${frame0.mean.toFixed(0)}, spread ${frame0.std.toFixed(0)}): it is the thumbnail`);
const perMin = sfx.length / (meta.dur / 60);
if (perMin > meta.motion.sfxPerMin) warns.push(`${sfx.length} sound effects (${perMin.toFixed(0)} a minute); the ${meta.motion.level} level has about ${meta.motion.sfxPerMin}`);

console.log(`check: ${cut.beats.length} beats, ${mmss(cut.dur)}, the product on screen ${Math.round(share * 100)}%, ${samples.length} frames sampled`);
errs.forEach(e => console.log("ERROR " + e));
warns.forEach(w => console.log("warn  " + w));
if (!errs.length && !warns.length) console.log("clean");
process.exitCode = errs.length ? 5 : 0;
