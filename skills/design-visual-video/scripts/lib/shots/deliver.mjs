// Finish this video's output folder in the project (references/project-folder.md), then publish to shared/.
// Usage (from the job folder): node deliver.mjs   (after render.mjs and verify.mjs)
// Writes to <project>/<dir>/: <stem>.mp4 (moved from work/video.mp4), <stem>.jpg (a poster frame), <stem>.srt and
// .vtt (the captions, when the video has a voice), README.md.
// <stem> is the project name for dir "demo", <project>-<suffix> for "demo-<suffix>".
// Updates this output's entry in project.json and its section in the project README.
// Publishes to shared/: new facts.md lines; the look → brand.json, only when it does not exist yet.
// The README's Known limitations section is marked TODO for you to fill.
import "../job.mjs";
import fs from "node:fs";
import path from "node:path";
import { JOB, SCRIPTS_DIR, config, ff, jobPath, readJson, ledger, die } from "../config.mjs";
import { appendFacts, factLines, readJsonFile, setReadmeSection, stemFor, upsertOutput, writeJsonFile } from "../project.mjs";
import { SKILL, TYPES, typeOf } from "../skill.mjs";

const to = path.dirname(JOB), root = path.dirname(to), outDir = path.basename(to);
const project = readJsonFile(path.join(root, "project.json"));
const slug = stemFor(project.name || path.basename(root), outDir);
const video = path.join(to, `${slug}.mp4`);
// Move, not copy: one copy of the MP4. A re-render writes work/video.mp4 again; deliver again to replace it.
if (fs.existsSync(jobPath("video.mp4"))) fs.renameSync(jobPath("video.mp4"), video);
else if (!fs.existsSync(video)) die("missing work/video.mp4: run render.mjs and verify.mjs first");
const brief = readJson("brief.json", {}), cut = readJson("cut.json"), plan = readJson("plan.json"), cues = readJson("cues.json", []);
const mm = readJson("music/manifest.json", { provider: "none" });
// Who spoke: the first clip's provider, and the voice and model voice.mjs wrote to lines.json (or the configured defaults).
const spoke = readJson("vo/manifest.json", [])[0]?.provider, voiceDoc = readJson("lines.json", {}).voice ?? {};
for (const ext of ["srt", "vtt"]) if (fs.existsSync(jobPath(`captions.${ext}`))) fs.copyFileSync(jobPath(`captions.${ext}`), path.join(to, `${slug}.${ext}`));
const l = ledger(), spent = l.entries.reduce((s, e) => s + (e.cost || 0), 0);
const fmt = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;
const shots = cut.beats.filter(b => b.kind === "shot");
// The poster: the middle of the first shot, where the product is on screen.
const poster = shots[0] ? (shots[0].start + shots[0].end) / 2 : cut.dur / 2;
ff(["-y", "-ss", poster.toFixed(2), "-i", video, "-frames:v", "1", "-q:v", "2", path.join(to, `${slug}.jpg`)]);
const said = b => (b.words ? b.words.map(w => w.w).join(" ") : b.kind === "stat" ? `${b.prefix}${b.value} ${b.unit}: ${b.label}` : b.kind === "intro" || b.kind === "outro" ? [b.text, b.sub, b.cta].filter(Boolean).join(" · ") : b.kind === "scene" ? `drawn scene \`${b.scene}\` (\`work/scenes.js\`): ${b.visual}` : b.kind === "image" ? `picture \`${b.image}\`` : `the product: \`work/shots/${b.name}.mjs\`${b.headline ? ` (“${b.headline.map(w => w.w).join(" ")}”)` : ""}${b.caption ? ` (“${b.caption}”)` : ""}`);
const cell = s => String(s).replace(/\|/g, "\\|");

fs.writeFileSync(path.join(to, "README.md"), `# ${brief.title || brief.product || slug}

${brief.goal ? brief.goal + "\n\n" : ""}| | |
|---|---|
| Video | \`${slug}.mp4\` (${fmt(cut.dur)}, ${config.video.width}×${config.video.height} @ ${config.video.fps} fps) |
| Poster | \`${slug}.jpg\` |${cues.length ? `\n| Captions | \`${slug}.srt\`, \`${slug}.vtt\` (also a subtitle track inside the MP4) |` : ""}
| Viewer | ${brief.audience || "not stated"} |
| Motion level | ${cut.level} |
| Sources | \`work/\`: the brief, the plan, the shot scripts, the recorded clips, the cut |
| Project | \`../README.md\`: the other outputs; \`../shared/\`: brief, facts, brand |

## The cut

| Time | Beat | On screen | The voice says |
|---|---|---|---|
${cut.beats.map(b => `| ${fmt(b.start)} | ${b.kind} | ${cell(said(b))} | ${cell(b.say ?? "")} |`).join("\n")}

## How it was made

- The product: recorded live from ${plan.capture?.base ?? "the product"} in headless Chromium at ${shots[0]?.viewport?.join("×") ?? "?"} CSS pixels, ${plan.capture?.scale ?? 2}× sharp. Every click and keystroke in the video happened in the product.
- Camera, cursor, and timing: built from the log of each shot (\`work/cut.json\`). Loading time is cut out.
- Voice: ${!cues.length ? "none: the titles carry the story" : spoke === "silent" ? `silent stand-ins for ${cues.length} lines (no voice was generated)` : `generated speech (${spoke === "openrouter" ? `\`${voiceDoc.model ?? config.tts.model}\`, voice ${voiceDoc.voice ?? config.tts.voice}` : spoke}), ${cues.length} lines placed on their beats; the music ducks under them`}.
- Music: ${mm.provider === "openrouter" ? `from \`${mm.model}\` (generated; carries a SynthID watermark)` : mm.provider === "file" ? "a supplied track" : mm.provider === "synth" ? "synthesised in code" : "none"}.
- Rendered frame by frame in headless Chromium, encoded with ffmpeg (H.264 + AAC, −16 LUFS).
- API spend: $${spent.toFixed(2)} of a $${l.budgetUsd ?? config.budgetUsd} budget.

## Known limitations

TODO: say what you could not verify (for example: no person watched it at full speed or heard the music; data on screen is demo data; fixes made after the last review).

## Rebuild

The scripts live in the \`${SKILL}\` skill (\`${SCRIPTS_DIR.replace(/\\/g, "/")}\`). From inside \`work/\`: edit \`plan.json\` or a script in \`shots/\`, then run \`capture.mjs\` (only for a changed shot), \`voice.mjs\` (only for a changed spoken line), \`cut.mjs\`, \`build.mjs\`, \`check.mjs\`, \`music.mjs\`, \`mix.mjs\`, \`build.mjs\`, \`render.mjs\`, \`verify.mjs\`, \`deliver.mjs\`. The product must be running at the address in \`plan.json\` to record.
`);

const entry = `${outDir}/${slug}.mp4`;
upsertOutput(root, outDir, { entry, status: "delivered" });
const mmss = s => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;
const T = TYPES[typeOf(JOB)];
setReadmeSection(root, outDir, `## ${T.label}${outDir === T.dir ? "" : ` (${outDir})`}
\`${entry}\` (${mmss(cut.dur)}), poster \`${outDir}/${slug}.jpg\`. Details: \`${outDir}/README.md\`.`);

// Publish to shared/. Never the session, secrets, ledgers, or clips.
const shared = path.join(root, "shared"), published = [];
fs.mkdirSync(shared, { recursive: true });
const newFacts = fs.existsSync(jobPath("facts.md")) ? appendFacts(root, factLines(fs.readFileSync(jobPath("facts.md"), "utf8"))) : 0;
if (newFacts) published.push(`facts.md (+${newFacts} lines)`);
if (!fs.existsSync(path.join(shared, "brand.json"))) {
  const fams = new Map();
  for (const f of readJson("fonts.json", [])) { if (!fams.has(f.family)) fams.set(f.family, new Set()); fams.get(f.family).add(+f.weight || f.weight); }
  writeJsonFile(path.join(shared, "brand.json"), {
    palette: { background: cut.look.ground, text: cut.look.ink, accent: cut.look.accent },
    fonts: [...fams].map(([family, ws]) => ({ family, weights: [...ws].sort((x, y) => (+x || 0) - (+y || 0)), role: family === cut.look.display ? "heading" : "body" })),
    ...(brief.tone ? { voice: brief.tone } : {}),
  });
  published.push("brand.json");
}
console.log(`delivered to ${to}: ${slug}.mp4, ${slug}.jpg${cues.length ? `, ${slug}.srt, ${slug}.vtt` : ""}, README.md (fill the TODO); sources stay in work/`);
console.log(`project.json: ${outDir} → ${entry}, delivered; README section updated`);
console.log(published.length ? `shared/: ${published.join(", ")}` : "shared/: nothing new");
