// Assemble a self-contained out.html from the skill's player + engine and the job's scenes.js,
// embedding fonts, images, per-word cues and the best available audio (mix.m4a > narration).
// Usage: node build.mjs [--title "..."] [--seed name] [--publish <dir>]   (--publish copies to <dir>/index.html)
import "./lib/job.mjs";
import fs from "node:fs";
import path from "node:path";
import { args, config, ff, jobPath, readJson, die } from "./lib/config.mjs";
import { assemblePage, b64, fontFaces, loadImages } from "./lib/page.mjs";
import { motionFor, MOTION_HELP } from "./lib/motion.mjs";
import { paceOf } from "./lib/pace.mjs";
import { JOB } from "./lib/config.mjs";
import { trackOf } from "./lib/skill.mjs";
import { ASSETS_DIR } from "./lib/config.mjs";
import { pacedLevel } from "./lib/levels.mjs";
import { cutShot, recordedShots } from "./lib/shotcut.mjs";

// A shot-led job (it has a plan.json) has its own build step.
if (trackOf(JOB) === "shots") { await import("./lib/shots/build.mjs"); process.exit(process.exitCode ?? 0); }

const a = args();
const { dur } = readJson("timeline.json");
const cues = readJson("cues.json").map(c => ({ start: c.start, dur: c.dur, text: c.text, words: c.words }));
if (!fs.existsSync(jobPath("scenes.js"))) die("missing scenes.js (start from assets/example/scenes.js in the skill)");
const brief = readJson("brief.json", {});
const motion = motionFor(brief) ?? die(`brief.json names no motion level: ${MOTION_HELP}`);
const { css, families } = fontFaces();
const images = loadImages();

// Player audio: the final mix when it exists, otherwise narration only (preview before mixing).
let audio = null;
if (fs.existsSync(jobPath("mix.m4a"))) audio = "data:audio/mp4;base64," + b64("mix.m4a");
else if (fs.existsSync(jobPath("narration.wav"))) {
  ff(["-y", "-i", jobPath("narration.wav"), "-c:a", "libmp3lame", "-b:a", "96k", jobPath("narration.mp3")]);
  audio = "data:audio/mpeg;base64," + b64("narration.mp3");
}

// Recorded product shots a scene can play with shot("<name>") (assets/shot.js): every clip in clips/, cut at this
// motion level. A scene in storyboard.json may set options for its shot:
// "shot": "results", or "shot": { "name": "results", "zoom": 1.8, "speed": 1.2, "trim": [0, 9] }.
const specs = Object.fromEntries((readJson("storyboard.json", {}).scenes ?? []).filter(s => s.shot).map(s => (typeof s.shot === "string" ? [s.shot, {}] : [s.shot.name, s.shot])));
const shots = {}, clips = {};
for (const name of recordedShots()) {
  const c = readJson(`clips/${name}/clip.json`);
  shots[name] = cutShot({ ...specs[name], shot: name }, pacedLevel(motion.level, paceOf(brief.pace)));
  clips[name] = { dir: `clips/${name}/`, w: c.viewport[0] * c.scale, h: c.viewport[1] * c.scale, frames: c.frames };
  if (c.sketch) console.log(`shot ${name}: storyboard stills, not a recording. Run capture.mjs ${name} before the final render`);
}
for (const name of Object.keys(specs)) if (!shots[name]) die(`storyboard.json plays the shot "${name}", but clips/${name}/ has no recording: run capture.mjs ${name} (references/shot-capture.md)`);

const { width, height, fps } = config.video;
const data = {
  title: a.title ?? brief.title ?? "Explainer",
  width, height, fps, dur,
  seed: a.seed ?? brief.seed ?? brief.title ?? cues[0]?.text ?? "explainer",
  language: brief.language ?? config.language,
  cues, images, audio,
  fontFamilies: families, motion, shots, clips,
};
const shotJs = Object.keys(shots).length ? fs.readFileSync(path.join(ASSETS_DIR, "shot.js"), "utf8") + "\n" : "";
const html = assemblePage({ data, scenesJs: shotJs + fs.readFileSync(jobPath("scenes.js"), "utf8"), faces: css });
fs.writeFileSync(jobPath("out.html"), html);

const mb = Buffer.byteLength(html) / 1048576;
console.log(`out.html ${mb.toFixed(1)} MB  ${width}x${height}@${fps}  dur ${dur}s  motion ${motion.level}  images ${Object.keys(images).length}  fonts ${families.join(", ") || "(none: system sans-serif)"}  audio ${audio ? (audio.includes("audio/mp4") ? "final mix" : "narration only") : "none"}`);
for (const [name, s] of Object.entries(shots)) console.log(`shot("${name}"): ${s.dur.toFixed(1)} s at ${motion.level}, ${s.cam.length - 1} camera moves. Its frames stay in clips/: out.html needs that folder beside it`);
if (mb > 40) console.log("warning: over 40 MB; lower EXPLAINER_IMAGE_RESOLUTION or use fewer images so the HTML stays shareable");
if (a.publish) {
  fs.mkdirSync(a.publish, { recursive: true });
  fs.copyFileSync(jobPath("out.html"), path.join(a.publish, "index.html"));
  console.log(`published ${path.join(a.publish, "index.html")}`);
}
