// The storyboard of a shot-led video: storyboard.html (filmstrip, animatic, feedback) and plan-pack/ for the
// fresh plan review. storyboard.mjs runs this when the job has a plan.json.
// It needs cut.json and out.html: run capture.mjs --sketch, voice.mjs --provider silent, cut.mjs, and build.mjs first.
// Every frame comes from the real composer: cards as they will look, and each shot as the camera will frame it,
// one panel per camera stop. With sketched shots the product is a still per action, not yet a recording.
import fs from "node:fs";
import path from "node:path";
import { ASSETS_DIR, JOB, args, config, ff, jobPath, readJson, die } from "../config.mjs";
import { fontFaces, safeJson, esc } from "../page.mjs";
import { motionLevel, motionLabel } from "../motion.mjs";
import { launch, openPage } from "../browser.mjs";
import { pacedLevel } from "../levels.mjs";
import { paceOf } from "../pace.mjs";
import { directionOf } from "../direction.mjs";
import { TYPES, typeOf } from "../skill.mjs";

const a = args();
for (const f of ["cut.json", "out.html"]) if (!fs.existsSync(jobPath(f))) die(`missing ${f}: run capture.mjs --sketch, voice.mjs --provider silent, cut.mjs, and build.mjs first`);
const brief = readJson("brief.json", {}), plan = readJson("plan.json"), cut = readJson("cut.json"), cues = readJson("cues.json", []);
const music = readJson("music.json", {}), T = TYPES[typeOf(JOB)];
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const text = ws => ws.map(w => w.w).join(" ");

// ---------- panels: one per card, one per camera stop of a shot ----------
// When a card is whole: a number has counted up and a close has arrived; other words are whole just before they leave.
const exit = motionLevel(cut.level).exit;
// A drawn scene builds as its line is spoken: its last moment is the whole picture.
const settled = b => (b.kind === "scene" ? b.end - cut.overlap - 0.15 : b.kind === "stat" || b.kind === "outro" ? Math.min(b.start + cut.overlap + 2.6, b.end - 0.2) : b.end - cut.overlap - exit - 0.15);
const panels = [];
let chapter = "Start";
for (const b of cut.beats) {
  if (b.kind === "title") chapter = text(b.words);
  if (b.kind === "outro") chapter = "Close";
  const base = { beat: b.name, chapter, signature: b.kind === "stat", bridge: "", notes: "" };
  if (b.kind !== "shot") {
    const words = b.words ? [text(b.words)] : b.kind === "stat" ? [`${b.prefix}${b.value} ${b.unit}`.trim(), b.label, b.note].filter(Boolean) : [b.text, b.sub, b.cta].filter(Boolean);
    panels.push({ ...base, a: b.start, b: b.end, grab: settled(b), title: { intro: "Intro", title: "Title", stat: "The number", image: "Picture", outro: "Close", scene: `Scene: ${b.scene ?? ""}` }[b.kind] ?? b.kind,
      onScreen: words, visual: b.kind === "intro" || b.kind === "outro" ? `${b.logo ? "The logo, the" : "The"} product's name${b.sub ? ", and one line under it" : ""}` : b.kind === "scene" ? (b.visual ?? "A drawn scene") : "", motion: "" });
    continue;
  }
  const stops = b.cam.map((m, k) => ({ at: k ? m.a : 0, settled: k ? m.b + 0.25 : Math.min((b.headlineDur ?? 1) * 0.7, b.end - b.start - 0.2), on: k ? m.on : b.headline ? "the opening, under the headline" : "the opening" }));
  stops.forEach((s, k) => {
    const from = b.start + s.at, to = k + 1 < stops.length ? b.start + stops[k + 1].at : b.end;
    panels.push({ ...base, a: from, b: to, grab: Math.min(b.start + s.settled, b.end - 0.15), title: `${b.name}: ${s.on ?? "the next action"}`,
      onScreen: k ? [] : [b.headline && text(b.headline), b.caption].filter(Boolean),
      visual: `The product, ${b.sketch ? "sketched from one still per action" : "recorded"}. The camera is on: ${s.on ?? "the action"}.`,
      motion: k ? "" : `${b.cam.length - 1} camera move(s), ${b.clicks.length} click(s), ${b.typing.length} typed line(s)` });
  });
}
// Each spoken line belongs to the panel it starts in.
for (const p of panels) p.lines = [];
for (const c of cues) (panels.findLast(p => p.a <= c.start + 0.01) ?? panels[0]).lines.push(c);

// ---------- frames, from the built page ----------
const browser = await launch();
const { page, errors } = await openPage(browser, { file: "out.html" });
for (const p of panels) p.frame = await page.evaluate(async ({ t, w }) => {
  await window.__render(t);
  const src = window.__canvas, c = document.createElement("canvas");
  c.width = w; c.height = Math.round(w * src.height / src.width);
  c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.86);
}, { t: Math.max(0, Math.min(p.grab, cut.dur - 0.05)), w: 960 });
await browser.close();
for (const e of new Set(errors)) console.log("frame console: " + e);

// ---------- per-line audio for the animatic ----------
fs.mkdirSync(jobPath("storyboard-audio"), { recursive: true });
const audio = c => {
  if (a["no-audio"] || c.timing === "silent" || !c.file || !fs.existsSync(jobPath(c.file))) return null;
  const mp3 = jobPath(`storyboard-audio/${path.parse(c.file).name}.mp3`);
  if (!fs.existsSync(mp3)) ff(["-y", "-i", jobPath(c.file), "-ac", "1", "-b:a", "48k", mp3]);
  return "data:audio/mpeg;base64," + fs.readFileSync(mp3).toString("base64");
};

// ---------- page ----------
const motion = motionLevel(cut.level), L = pacedLevel(cut.level, paceOf(cut.pace)), look = cut.look;
const words = cues.reduce((n, c) => n + c.text.split(/\s+/).length, 0), talk = cues.reduce((s, c) => s + c.dur, 0);
const facts = fs.existsSync(jobPath("facts.md")) ? fs.readFileSync(jobPath("facts.md"), "utf8") : "";
const sketched = cut.beats.filter(b => b.sketch).map(b => b.name), shots = cut.beats.filter(b => b.kind === "shot");
const voiced = cues.filter(c => c.timing !== "silent").length;
const estimate = (voiced ? 0 : cues.length * 0.008) + ((music.prompt || config.music.provider === "openrouter") && config.music.provider !== "none" ? 0.08 : 0);
const { css, families } = fontFaces();
const payload = {
  title: brief.title || brief.product || T.label, kind: T.label,
  generated: new Date().toLocaleString("sv-SE").slice(0, 16),
  brief: { goal: brief.goal, audience: brief.audience, viewer: brief.viewer ?? {}, tone: brief.tone ?? "", cta: brief.cta, language: brief.language ?? config.language, target: brief.lengthSec },
  speed: plan.voice?.speed ?? L.voice,
  direction: directionOf(brief, { voice: plan.voice?.voice ?? config.tts.voice, lengthSec: cut.dur }),
  stats: { end: cut.dur, words, wpm: talk ? Math.round(words / (talk / 60)) : 0, lines: cues.length, measured: sketched.length ? 0 : voiced },
  design: {
    concept: plan.concept ?? {}, theme: { accent: look.accent },
    summary: `Window frame "${look.frame ?? "window"}" on the ${cut.level} level's ground. The product itself supplies the rest of the picture.`,
    palette: Object.fromEntries(["ground", "ink", "accent", "muted", "dark"].filter(k => look[k]).map(k => [k, look[k]])),
    fonts: [look.display && `${look.display} (titles)`, look.text && `${look.text} (text)`].filter(Boolean), families,
    motionLevel: motionLabel(motion), motion: `Camera: closest ${L.zoom}×, ${L.move ? `${L.move} s a move` : "cuts"}, ${L.dwell} s on a look.`, imageStyle: "No generated images: the product is recorded.",
    voice: cues.length ? `${plan.voice?.voice ?? config.tts.voice}: ${plan.voice?.style ?? ""}` : "No voice", music: [music.prompt, music.style].filter(Boolean).join(" ") || config.music.provider,
  },
  scenes: panels.map((p, k) => ({
    n: k + 1, name: p.beat, title: p.title, chapter: p.chapter, a: p.a, b: Math.max(p.b, p.a + 0.1), changed: false, signature: p.signature,
    frame: p.frame, frameKind: cut.beats.find(b => b.name === p.beat)?.sketch ? "still" : "render",
    lines: p.lines.map(c => ({ i: c.i, text: c.text, changed: false, audio: audio(c), dur: c.dur, pauseAfter: 0, at: c.start })),
    onScreen: p.onScreen, motion: p.motion, notes: p.notes, visual: p.visual, bridge: p.bridge, assets: [],
  })),
  changes: plan.changes ?? [], questions: plan.questions ?? [], userFacts: [],
  images: [], sources: [...new Set(facts.match(/https?:\/\/[^\s)>\]]+/g) ?? [])], factCount: (facts.match(/^\s*[-*] /gm) ?? []).length,
  cost: {}, costTotal: estimate, budget: config.budgetUsd, errors: [],
  notes: sketched.length ? [`The product frames are stills from a fast run-through (${sketched.join(", ")}), not the recording: they show where the camera goes, not how the product moves. Times are estimates.`] : [],
};
let html = fs.readFileSync(path.join(ASSETS_DIR, "storyboard.html"), "utf8");
html = html.split("{{TITLE}}").join(esc(payload.title));
html = html.replace("/*{{FONT_FACES}}*/", () => css);
html = html.replace("/*{{SB}}*/", () => safeJson(payload));
fs.writeFileSync(jobPath("storyboard.html"), html);

// ---------- plan-pack/: what a fresh reviewer reads before the user sees the plan (references/reviewer-brief.md) ----------
// Never add the chat, the concept, the shot scripts, or an earlier review: the reviewer's recall is compared with the takeaway.
const pack = jobPath("plan-pack");
fs.rmSync(pack, { recursive: true, force: true });
fs.mkdirSync(pack);
const frameFile = k => `frame-${String(k + 1).padStart(2, "0")}.jpg`;
panels.forEach((p, k) => fs.writeFileSync(path.join(pack, frameFile(k)), Buffer.from(p.frame.split(",")[1], "base64")));
if (facts) fs.copyFileSync(jobPath("facts.md"), path.join(pack, "facts.md"));
const share = shots.reduce((s, b) => s + b.dur, 0) / cut.dur;
fs.writeFileSync(path.join(pack, "PLAN.md"), `# Video plan under review

${T.label}. Length about ${fmt(cut.dur)}${brief.lengthSec ? ` (target ${fmt(brief.lengthSec)})` : ""}. The product is on screen for about ${Math.round(share * 100)}% of it.${cues.length ? ` A voice speaks ${cues.length} lines over music.` : " There is no voice."}

Product: ${brief.product || "not stated"}
Audience: ${brief.audience || "not stated"}
What the viewer wants: ${brief.viewer?.wants || "not stated"}
What the viewer already knows: ${brief.viewer?.knows || "not stated"}
The video must speak to the viewer as "you", never: ${[].concat(brief.viewer?.thirdPerson ?? []).map(x => `"${x}"`).join(", ") || "not stated"}
What it must do: ${brief.goal || "not stated"}
Brand tone of voice: ${brief.tone || "not stated"}
Motion level: ${motionLabel(motion)}
Call to action: ${brief.cta || "none"}
Words this audience searches for: ${(brief.terms ?? []).join(", ") || "not stated"}

Each frame is one still of the planned video, drawn by the real composer. A card looks as it will. A product frame shows what the camera will frame at that moment${sketched.length ? "; the product in it is a still taken after each action, so nothing moves yet and the times are estimates" : ""}.
${facts ? "`facts.md` holds the sourced claims." : "There is no `facts.md`: mark truth as unverifiable."}

${panels.map((p, k) => `## Frame ${k + 1}: ${fmt(p.a)}–${fmt(p.b)}  (${p.title})

Frame: \`${frameFile(k)}\`
Words spoken:
${p.lines.map(c => `- ${c.text}`).join("\n") || "- none"}
On screen: ${p.onScreen.map(x => `"${x}"`).join(", ") || "only the product"}
${p.visual ? `Picture: ${p.visual}\n` : ""}`).join("\n")}
## The spoken lines, in order

${cues.map(c => `- ${fmt(c.start)}  ${c.text}`).join("\n") || "- none"}
`);

console.log(`storyboard.html ${(Buffer.byteLength(html) / 1048576).toFixed(1)} MB: ${panels.length} frames for ${cut.beats.length} beats, ${fmt(cut.dur)}, ${cues.length} spoken lines (${voiced} with real voice)${sketched.length ? `, ${sketched.length} shot(s) sketched` : ""}`);
console.log("plan-pack/: hand it to a new agent with the plan brief in references/reviewer-brief-shots.md, before the user sees the storyboard");
