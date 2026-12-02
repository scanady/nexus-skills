// Assemble out.html for a shot-led job: the skill's player and engine, the shot layer (assets/shot.js), the composer
// (assets/compose.js), and cut.json, with fonts and
// images embedded. Recorded frames stay in clips/ beside it and load as the page plays.
// Usage: node build.mjs   (after cut.mjs)
// The job's scenes.js, when it exists, is added after the composer: it draws the plan's "scene" beats.
import "../job.mjs";
import fs from "node:fs";
import path from "node:path";
import { ASSETS_DIR, config, jobPath, readJson, die } from "../config.mjs";
import { assemblePage, b64, fontFaces, loadImages } from "../page.mjs";
import { motionFor, MOTION_HELP } from "../motion.mjs";

if (!fs.existsSync(jobPath("cut.json"))) die("missing cut.json: run cut.mjs");
const cut = readJson("cut.json"), brief = readJson("brief.json", {});
const motion = motionFor(brief) ?? die(`brief.json names no motion level: ${MOTION_HELP}`);
if (motion.level !== cut.level || motion.pace !== cut.pace) die(`cut.json was cut at the ${cut.level} level and the ${cut.pace} pace, but brief.json now says ${motion.level} and ${motion.pace}: run voice.mjs and cut.mjs again`);
const { css, families } = fontFaces();
const images = loadImages();
const clips = {};
for (const b of cut.beats.filter(b => b.kind === "shot")) {
  const c = readJson(`clips/${b.clip}/clip.json`);
  clips[b.clip] = { dir: `clips/${b.clip}/`, w: c.viewport[0] * c.scale, h: c.viewport[1] * c.scale, frames: c.frames };
}
for (const b of cut.beats) if (b.kind === "image" && !images[b.image]) die(`beat "${b.name}" shows image "${b.image}", which is not in assets/extra/ or assets/`);

const { width, height, fps } = config.video;
const data = {
  title: brief.title || brief.product || "Product video", width, height, fps, dur: cut.dur,
  seed: brief.title ?? "product-video", language: brief.language ?? config.language,
  cues: [], images, audio: fs.existsSync(jobPath("mix.m4a")) ? "data:audio/mp4;base64," + b64("mix.m4a") : null,
  fontFamilies: families, motion, cut, clips,
};
const asset = f => fs.readFileSync(path.join(ASSETS_DIR, f), "utf8");
const drawn = cut.beats.filter(b => b.kind === "scene"), own = fs.existsSync(jobPath("scenes.js")) ? fs.readFileSync(jobPath("scenes.js"), "utf8") : "";
for (const b of drawn) if (!new RegExp(`drawn\\(\\s*["'\`]${b.scene}["'\`]`).test(own)) die(`beat "${b.scene}" is a drawn scene, but the job's scenes.js has no drawn("${b.scene}", (t, b) => { … }) (references/shot-direction.md → Drawn scenes)`);
const html = assemblePage({ data, scenesJs: [asset("shot.js"), asset("compose.js"), own].join("\n"), faces: css });
fs.writeFileSync(jobPath("out.html"), html);
const frames = Object.values(clips).reduce((n, c) => n + c.frames.length, 0);
console.log(`out.html ${(Buffer.byteLength(html) / 1048576).toFixed(1)} MB  ${width}x${height}@${fps}  dur ${cut.dur}s  motion ${motion.level}  ${Object.keys(clips).length} clips (${frames} frames in clips/)  fonts ${families.join(", ") || "(none: system sans-serif)"}  audio ${data.audio ? "final mix" : "none yet"}`);
