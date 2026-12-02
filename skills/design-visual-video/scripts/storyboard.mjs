// Review gate: build storyboard.html (filmstrip + animatic + feedback) and REVIEW.md (text record)
// from brief.json, lines.json, storyboard.json, assets.json. Run it BEFORE any paid generation.
// A shot-led job (plan.json) is drawn by lib/shots/storyboard.mjs, from cut.json and out.html.
// Usage: node storyboard.mjs [--sketch-all] [--no-audio]
//   Key frames: scenes unchanged since the last build reuse a frame from out.html; new or changed
//   scenes are drawn from their `frame` spec with assets/layouts.js (--sketch-all forces sketches).
//   Animatic audio: lines already voiced play their real clip; new lines use the browser's speech voice.
// Exit 0 = written; 7 = the plan has errors (also shown at the top of the page).
import "./lib/job.mjs";
import fs from "node:fs";
import path from "node:path";
import { args, config, ASSETS_DIR, ff, jobPath, readJson } from "./lib/config.mjs";
import { loadPlan, fmt, frameImages } from "./lib/plan.mjs";
import { assemblePage, fontFaces, loadImages, safeJson, esc } from "./lib/page.mjs";
import { reviewMarkdown } from "./lib/review-md.mjs";
import { motionLevel, motionLabel } from "./lib/motion.mjs";
import { launch, openPage } from "./lib/browser.mjs";
import { JOB } from "./lib/config.mjs";
import { trackOf } from "./lib/skill.mjs";
import { directionOf } from "./lib/direction.mjs";

// A shot-led job (it has a plan.json) has its own storyboard step.
if (trackOf(JOB) === "shots") { await import("./lib/shots/storyboard.mjs"); process.exit(process.exitCode ?? 0); }

const a = args();
const P = loadPlan();
const { css, families } = fontFaces();
const THUMB_W = 960;

// ---------- key frames ----------
const frames = new Array(P.scenes.length).fill(null), kinds = new Array(P.scenes.length).fill("text");
const browser = await launch();
const grab = async (page, t) => page.evaluate(async ({ t, w }) => {
  await window.__render(t);
  const src = window.__canvas, c = document.createElement("canvas");
  c.width = w; c.height = Math.round(w * src.height / src.width);
  c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.86);
}, { t, w: THUMB_W });

// 1) reuse frames from the last build for unchanged scenes
if (!a["sketch-all"] && fs.existsSync(jobPath("out.html"))) {
  const { page, meta } = await openPage(browser, { file: "out.html" });
  const old = new Map(meta.scenes.map(s => [s.name, s]));
  for (const [k, s] of P.scenes.entries()) {
    const o = old.get(s.name);
    if (!o || s.changed) continue;
    const len = o.end - o.start;
    frames[k] = await grab(page, Math.max(o.start + 0.3, Math.min(o.start + len * 0.85, o.end - 0.5)));
    kinds[k] = "render";
  }
  await page.close();
}
// 2) sketch frames for the rest
const todo = P.scenes.map((s, k) => (!frames[k] && s.frame ? k : -1)).filter(k => k >= 0);
if (todo.length) {
  const used = new Set(todo.flatMap(k => frameImages(P.scenes[k].frame)));
  const prompts = Object.fromEntries((P.assets.images ?? []).map(x => [x.id, x.prompt]));
  const SB = { theme: P.sb.design?.theme ?? {}, frames: P.scenes.map((s, k) => (todo.includes(k) ? s.frame : null)), prompts };
  const { width, height, fps } = config.video;
  // Sketches are stills, and layouts.js sets its own finish, so any level serves when the brief names none yet.
  const data = { title: "storyboard", width, height, fps, dur: P.scenes.length, seed: "storyboard", cues: [], images: loadImages(used), audio: null, fontFamilies: families, motion: P.motion ?? motionLevel("minimal") };
  const scenesJs = `const SB = ${safeJson(SB)};\n` + fs.readFileSync(path.join(ASSETS_DIR, "layouts.js"), "utf8");
  fs.writeFileSync(jobPath("storyboard-frames.html"), assemblePage({ data, scenesJs, faces: css }));
  const { page, errors } = await openPage(browser, { file: "storyboard-frames.html" });
  for (const k of todo) { frames[k] = await grab(page, k + 0.5); kinds[k] = "sketch"; }
  for (const e of new Set(errors)) console.log("frame console: " + e);
  await page.close();
  fs.rmSync(jobPath("storyboard-frames.html"));
}
await browser.close();
// 3) a scene that plays a recorded shot shows the product itself: the middle still of its sketch or recording
for (const [k, s] of P.scenes.entries()) {
  const name = typeof s.shot === "string" ? s.shot : s.shot?.name;
  if (!name || frames[k]) continue;
  const clip = readJson(`clips/${name}/clip.json`, null);
  if (!clip) { P.notes.push(`scene "${s.name}" plays the shot "${name}", which is not sketched yet: run capture.mjs ${name} --sketch (references/shot-capture.md)`); continue; }
  frames[k] = "data:image/jpeg;base64," + fs.readFileSync(jobPath("clips", name, clip.frames[clip.frames.length >> 1][1])).toString("base64");
  kinds[k] = "still";
}

// ---------- per-line audio for the animatic ----------
fs.mkdirSync(jobPath("storyboard-audio"), { recursive: true });
const lineAudio = P.times.map(t => {
  if (a["no-audio"] || t.estimated || t.cue === undefined) return null;
  const src = jobPath(`vo/line${t.cue}.wav`);
  if (!fs.existsSync(src)) return null;
  const mp3 = jobPath(`storyboard-audio/l${t.cue}.mp3`);
  if (!fs.existsSync(mp3) || fs.statSync(mp3).mtimeMs < fs.statSync(src).mtimeMs) ff(["-y", "-i", src, "-ac", "1", "-b:a", "48k", mp3]);
  return "data:audio/mpeg;base64," + fs.readFileSync(mp3).toString("base64");
});

// ---------- page ----------
const d = P.sb.design ?? {};
const payload = {
  title: P.brief.title || "Explainer video", kind: "Explainer video",
  generated: new Date().toLocaleString("sv-SE").slice(0, 16),
  brief: { goal: P.brief.goal, audience: P.brief.audience, viewer: P.brief.viewer ?? {}, tone: P.brief.tone ?? "", cta: P.brief.cta, language: P.brief.language ?? config.language, target: P.brief.lengthSec },
  speed: P.speed,
  direction: directionOf(P.brief, { voice: P.voice.voice ?? config.tts.voice, lengthSec: P.end }),
  stats: { end: P.end, words: P.totalWords, wpm: Math.round(P.wpm), lines: P.lines.length, measured: P.measured },
  design: { ...d, motionLevel: motionLabel(P.motion), imageStyle: d.imageStyle ?? P.assets.style ?? "", voice: d.voice ?? `${P.voice.voice ?? config.tts.voice}: ${P.voice.style ?? ""}`, music: d.music ?? P.music?.prompt ?? config.music.provider, families },
  scenes: P.scenes.map((s, k) => ({
    n: s.n, name: s.name, title: s.title ?? s.name, chapter: s.chapter ?? "", a: s.a0, b: s.b0, changed: s.changed, signature: !!s.signature,
    frame: frames[k], frameKind: kinds[k],
    lines: (s.lines ?? []).map(i => ({ i, text: P.lines[i]?.text ?? "", changed: P.measured > 0 && P.times[i]?.estimated, audio: lineAudio[i], dur: P.times[i]?.dur, pauseAfter: P.times[i]?.pauseAfter, at: P.times[i]?.a })),
    onScreen: s.onScreen ?? [], motion: s.motion ?? "", notes: s.notes ?? "", visual: s.visual ?? "", bridge: s.bridge ?? "",
    assets: [...new Set([...(s.assets ?? []), ...frameImages(s.frame)])].map(id => ({ id, status: P.assetStatus(id) })),
  })),
  changes: P.sb.changes ?? [], questions: P.sb.questions ?? [], userFacts: P.sb.userFacts ?? [],
  images: P.toMake.map(x => ({ id: x.id, prompt: x.prompt, background: x.background ?? "scene" })),
  sources: P.sources, factCount: P.factCount, cost: P.cost, costTotal: P.costTotal, budget: config.budgetUsd,
  errors: P.errors, notes: P.notes,
};
let html = fs.readFileSync(path.join(ASSETS_DIR, "storyboard.html"), "utf8");
html = html.split("{{TITLE}}").join(esc(payload.title));
html = html.replace("/*{{FONT_FACES}}*/", () => css);
html = html.replace("/*{{SB}}*/", () => safeJson(payload));
fs.writeFileSync(jobPath("storyboard.html"), html);
fs.writeFileSync(jobPath("REVIEW.md"), reviewMarkdown(P));

// ---------- plan-pack/: what a fresh reviewer reads before the user sees the plan (references/reviewer-brief.md) ----------
// Holds what the viewer will get. Never add the chat, questions, notes, costs, an earlier review, or the concept:
// the reviewer's recall is compared with design.concept.takeaway, so it must not be told the takeaway.
const pack = jobPath("plan-pack");
fs.rmSync(pack, { recursive: true, force: true });
fs.mkdirSync(pack);
const frameFile = k => `frame-${String(k + 1).padStart(2, "0")}.jpg`;
frames.forEach((f, k) => { if (f) fs.writeFileSync(path.join(pack, frameFile(k)), Buffer.from(f.split(",")[1], "base64")); });
if (fs.existsSync(jobPath("facts.md"))) fs.copyFileSync(jobPath("facts.md"), path.join(pack, "facts.md"));
fs.writeFileSync(path.join(pack, "PLAN.md"), `# Video plan under review

Length about ${fmt(P.end)}. ${Math.round(P.wpm)} wpm, voice at ${P.speed}×.

Audience: ${P.brief.audience || "not stated"}
What the viewer wants: ${P.brief.viewer?.wants || "not stated"}
What the viewer already knows: ${P.brief.viewer?.knows || "not stated"}
The script must call the viewer "you", never: ${(P.brief.viewer?.thirdPerson ?? []).map(x => `"${x}"`).join(", ") || "not stated"}
What it must do: ${P.brief.goal || "not stated"}
Brand tone of voice: ${P.brief.tone || "not stated"}
Motion level: ${motionLabel(P.motion)}
Call to action: ${P.brief.cta || "none"}
Words this audience searches for: ${(P.brief.terms ?? []).join(", ") || "not stated"}

Each frame is one still from its scene. A sketch shows layout and words, not final art. It uses a fixed layout, so when it differs from the "Picture" line, the "Picture" line is the plan. "Link" says how the scene picks up from the one before; judge the link from the words spoken, not from that line alone. "Motion" says what moves. "IMAGE TO GENERATE" marks art that does not exist yet.
${fs.existsSync(jobPath("facts.md")) ? "`facts.md` holds the sourced claims." : "There is no `facts.md`: mark truth as unverifiable."}

${P.scenes.map((s, k) => `## Scene ${s.n}: ${fmt(s.a0)}–${fmt(s.b0)}

Frame: ${frames[k] ? `\`${frameFile(k)}\` (${kinds[k] === "render" ? "from the current video" : kinds[k] === "still" ? "the product, from the shot this scene plays" : "sketch"})` : "none"}
Words spoken:
${(s.lines ?? []).map(i => `- ${P.lines[i]?.text ?? "?"}`).join("\n")}
${k ? `Link: ${s.bridge || "none planned"}\n` : ""}Picture: ${s.visual ?? "not stated"}
On screen: ${(s.onScreen ?? []).map(x => `"${x}"`).join(", ") || "nothing"}
Motion and sound: ${s.motion || "not stated"}
`).join("\n")}
## Seams

The last line of each scene, then the first line of the next.

${P.seams.map(s => `- Scene ${s.from.n} → ${s.to.n}: "${s.last}" → "${s.first}"`).join("\n") || "- only one scene"}
`);

const counts = kinds.reduce((m, k) => ((m[k] = (m[k] ?? 0) + 1), m), {});
console.log(`storyboard.html ${(Buffer.byteLength(html) / 1048576).toFixed(1)} MB: ${P.scenes.length} scenes (${Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(", ")}), ${fmt(P.end)}, ${P.lines.length} lines (${lineAudio.filter(Boolean).length} with real voice), build cost about $${P.costTotal.toFixed(2)}`);
console.log("REVIEW.md: text record of the same plan");
console.log("plan-pack/: hand it to a new agent with the plan review in references/reviewer-brief.md, before the user sees the plan");
P.errors.forEach(e => console.log("ERROR " + e));
P.notes.forEach(n => console.log("note  " + n));
process.exitCode = P.errors.length ? 7 : 0;
