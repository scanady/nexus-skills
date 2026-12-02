// Build the pack a fresh reviewer reads: what a stranger gets from the video, and nothing about how it was made.
// Usage: node review-pack.mjs [video.mp4 | draft.mp4]   (default: video.mp4, or draft.mp4 before the final render)
// Writes review-pack/ (replaced on every run):
//   PACK.md         the viewer, the goal, the motion level, each beat with its times, its words, and its spoken line, what was measured
//   facts.md        the sourced claims
//   hook.jpg        0 to 4 s, one frame every 0.5 s, at phone width
//   phone-NN.jpg    one frame a second at phone width
//   beat-NN.jpg     8 frames across each beat, in order
//   full-NN.jpg     one full-size frame from the middle of each shot
// Never add plan.json's concept, the shot scripts, the chat, or an earlier review: they anchor the reviewer.
import "../job.mjs";
import fs from "node:fs";
import { args, ff, jobPath, readJson, die } from "../config.mjs";
import { motionLabel, motionLevel } from "../motion.mjs";

const a = args();
const name = a._[0] ?? (fs.existsSync(jobPath("video.mp4")) ? "video.mp4" : "draft.mp4"), video = jobPath(name);
if (!fs.existsSync(video)) die(`missing ${name}: run render.mjs (or render.mjs --draft) first`);
const brief = readJson("brief.json", {}), cut = readJson("cut.json"), cues = readJson("cues.json", []);
const verify = name === "video.mp4" ? readJson("verify.json", null) : null;
const pack = jobPath("review-pack"), to = f => jobPath("review-pack", f), nn = k => String(k + 1).padStart(2, "0");
fs.rmSync(pack, { recursive: true, force: true }); fs.mkdirSync(pack);
if (fs.existsSync(jobPath("facts.md"))) fs.copyFileSync(jobPath("facts.md"), to("facts.md"));

ff(["-y", "-t", "4.5", "-i", video, "-vf", "fps=2,scale=360:-2,tile=9x1:padding=4:color=black", "-frames:v", "1", "-q:v", "3", to("hook.jpg")]);
for (let s = 0, k = 0; s < cut.dur; s += 40, k++) ff(["-y", "-ss", String(s), "-t", "40", "-i", video, "-vf", "fps=1,scale=360:-2,tile=8x5:padding=4:color=black", "-frames:v", "1", "-q:v", "3", to(`phone-${nn(k)}.jpg`)]);
cut.beats.forEach((b, k) => {
  const len = Math.max(0.6, b.end - b.start);
  ff(["-y", "-ss", String(b.start), "-t", (len * 9 / 8).toFixed(2), "-i", video, "-vf", `fps=${(8 / len).toFixed(4)},scale=640:-2,tile=4x2:padding=3:color=black`, "-frames:v", "1", "-q:v", "3", to(`beat-${nn(k)}.jpg`)]);
  if (b.kind === "shot" || b.kind === "scene") ff(["-y", "-ss", ((b.start + b.end) / 2).toFixed(2), "-i", video, "-frames:v", "1", "-q:v", "2", to(`full-${nn(k)}.jpg`)]);
});

const clock = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;
const lockup = b => [b.logo ? "the logo" : "", ...[b.text, b.sub, b.cta].filter(Boolean).map(x => `"${x}"`)].filter(Boolean).join(", ");
const said = b => (b.words ? `"${b.words.map(w => w.w).join(" ")}"` : b.kind === "stat" ? `"${b.prefix}${b.value} ${b.unit}", "${b.label}"${b.note ? `, small: "${b.note}"` : ""}` : b.kind === "intro" || b.kind === "outro" ? lockup(b) : b.kind === "scene" ? `a drawn scene: ${b.visual || b.scene}` : b.kind === "image" ? `a picture ("${b.image}")` : `the product on screen${b.headline ? `, opening on the words "${b.headline.map(w => w.w).join(" ")}"` : ""}${b.caption ? `, caption "${b.caption}"` : ""}; the camera goes to: ${b.cam.slice(1).map(m => m.on).filter(Boolean).join("; ") || "nothing (it stays wide)"}`);
const list = rows => rows.map(r => `- ${r}`).join("\n") || "- none";
fs.writeFileSync(to("PACK.md"), `# Product video under review${name === "draft.mp4" ? " (a draft: half size, 15 frames a second, no sound yet)" : ""}

Length ${clock(cut.dur)}. ${cues.length ? `A voice speaks ${cues.length} lines over music; you cannot hear it, so judge the words and where they fall from "What the voice says".` : "There is no voice-over: titles and the product itself carry the story."}

Product: ${brief.product || "not stated"}
Audience: ${brief.audience || "not stated"}
What the viewer wants: ${brief.viewer?.wants || "not stated"}
What the viewer already knows: ${brief.viewer?.knows || "not stated"}
The video must speak to the viewer as "you", never: ${[].concat(brief.viewer?.thirdPerson ?? []).map(x => `"${x}"`).join(", ") || "not stated"}
What it must do: ${brief.goal || "not stated"}
Brand tone of voice: ${brief.tone || "not stated"}
Motion level: ${motionLabel(motionLevel(cut.level))}
Call to action: ${brief.cta || "none"}
Words this audience searches for: ${(brief.terms ?? []).join(", ") || "not stated"}

## The beats

${cut.beats.map((b, k) => `- ${clock(b.start)}–${clock(b.end)}  \`beat-${nn(k)}.jpg\`  ${b.kind}: ${said(b)}`).join("\n")}

## What the voice says

${cues.length ? cues.map(c => `- ${clock(c.start)}–${clock(c.start + c.dur)}  "${c.text}"`).join("\n") : "- nothing: this video has no voice-over"}

## What was measured

${verify ? list([...verify.notes, ...verify.problems.map(p => `FAIL: ${p}`), ...verify.warnings.map(w => `warning: ${w}`)]) : "- nothing yet: verify.mjs runs on the final render"}

## Files

A phone shows this video about 360 px wide. \`hook.jpg\` and \`phone-NN.jpg\` use that width, so judge text size from them.

- \`hook.jpg\`: 0 to 4 s, one frame every 0.5 s. Judge it as someone scrolling past with the sound off.
- \`phone-NN.jpg\`: one frame a second. Each sheet holds 40 s.
- \`beat-NN.jpg\`: 8 frames across beat NN, in the order above. Judge the camera and the pace inside a beat from these.
- \`full-NN.jpg\`: a full-size frame from the middle of each shot and each drawn scene. Judge sharpness and framing from these.
${fs.existsSync(jobPath("facts.md")) ? "- `facts.md`: the sourced claims. Each claim on a title or a card must be in it." : "- There is no `facts.md`: mark truth as unverifiable."}
`);
console.log(`review-pack/: ${fs.readdirSync(pack).length} files from ${name}. Hand it to a new agent with the video brief in references/reviewer-brief-shots.md`);
