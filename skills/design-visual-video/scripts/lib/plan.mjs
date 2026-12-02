// The reviewable plan: brief, script, storyboard, assets, timing, checks and estimates.
// Shared by storyboard.mjs (storyboard.html + REVIEW.md).
import fs from "node:fs";
import { config, jobPath, readJson } from "./config.mjs";
import { estimateSeconds, loadLines, spokenText, voiceSpeed, pace } from "./lines.mjs";
import { motionFor, MOTION_HELP } from "./motion.mjs";
import { lineTiming, paceOf } from "./pace.mjs";

const words = s => s.split(/\s+/).filter(Boolean).length;
const numbersIn = s => (s.replace(/https?:\/\/\S+/g, "").match(/\d[\d,.]*\d|\d/g) ?? []).map(n => n.replace(/,/g, ""));
const escRe = s => s.replace(/[.*+?^$()|[\]{}\\]/g, "\\$&");
// Image ids a storyboard frame draws: `image`, plus `images` for layouts that show several (before-after, screens).
export const frameImages = f => [...new Set([f?.image, ...(f?.images ?? [])].filter(Boolean))];

// What the sketches cannot show: a hook, short on-screen text, time to read it, and numbers with a source.
// The same floors as lint.mjs: reading time is 1 s + the words at 180 wpm. Digits only: "forty" is not checked.
export function contentNotes({ lines, scenes, facts = "", userFacts = [] }) {
  const notes = [];
  if (scenes.length && !scenes[0].onScreen?.length) notes.push(`first scene "${scenes[0].name}" has no onScreen text: plan the hook as large text by 3 s`);
  for (const s of scenes) {
    const items = s.onScreen ?? [], n = items.reduce((sum, x) => sum + words(x), 0), need = 1 + n * 60 / 180, has = s.b0 - s.a0;
    for (const x of items) if (words(x) > 8) notes.push(`scene "${s.name}": "${x.slice(0, 50)}" has ${words(x)} words; aim for at most 8`);
    if (n >= 3 && has < need) notes.push(`scene "${s.name}" has ${has.toFixed(1)} s; its ${n} on-screen words need at least ${need.toFixed(1)} s`);
  }
  const known = new Set(numbersIn(`${facts} ${userFacts.join(" ")}`));
  const planned = [...lines.map(l => l.text), ...scenes.flatMap(s => s.onScreen ?? [])];
  for (const n of new Set(planned.flatMap(numbersIn))) if (!known.has(n)) notes.push(`number ${n} is in the plan but not in facts.md: add it with a source, or cut it`);
  return notes;
}

// brief.json with viewer.thirdPerson always an array (a single string is accepted).
export function loadBrief() {
  const brief = readJson("brief.json", {});
  if (brief.viewer) brief.viewer.thirdPerson = [].concat(brief.viewer.thirdPerson ?? []).filter(Boolean);
  return brief;
}

export function loadPlan() {
  const brief = loadBrief();
  const { voice, lines } = loadLines();
  const speed = voiceSpeed(voice);
  const motion = motionFor(brief);
  const sb = readJson("storyboard.json");
  const assets = readJson("assets.json", { images: [] });
  const music = readJson("music.json", null);
  const cues = readJson("cues.json", null);
  const manifest = readJson("assets/manifest.json", {});
  const facts = fs.existsSync(jobPath("facts.md")) ? fs.readFileSync(jobPath("facts.md"), "utf8") : "";
  const extra = fs.existsSync(jobPath("assets/extra")) ? fs.readdirSync(jobPath("assets/extra")).map(f => f.replace(/\.[^.]+$/, "")) : [];

  // Timing: measured length for lines already voiced (matched by text), an estimate for new ones (lib/lines.mjs).
  const voiced = new Map((Array.isArray(cues) ? cues : []).filter(c => c.timing !== "silent").map(c => [c.text, c]));
  const times = [];
  let measured = 0;
  const T0 = lineTiming(paceOf(brief.pace));
  { let t = T0.start; for (const [i, l] of lines.entries()) {
    const c = voiced.get(l.text);
    const dur = c ? c.dur : estimateSeconds(words(l.text), speed);
    if (c) measured++;
    times.push({ i, a: t, b: t + dur, dur, estimated: !c, cue: c?.i, pauseAfter: l.pauseAfter ?? T0.gap });
    t += dur + (l.pauseAfter ?? T0.gap);
  } }
  const end = times.at(-1).b + 2.5;
  const totalWords = lines.reduce((s, l) => s + words(l.text), 0);
  const wpm = totalWords / ((times.at(-1).b - times[0].a) / 60);

  // Checks
  const errors = [], notes = [];
  const seen = new Map();
  let last = -1;
  const assetStatus = id => (manifest[id] ? "made" : extra.includes(id) ? "supplied" : (assets.images ?? []).some(x => x.id === id) ? "new" : "missing");
  for (const sc of sb.scenes ?? []) {
    for (const i of sc.lines ?? []) {
      if (i < 0 || i >= lines.length) errors.push(`scene "${sc.name}" lists line ${i}, but the script has lines 0–${lines.length - 1}`);
      if (seen.has(i)) errors.push(`line ${i} is in two scenes ("${seen.get(i)}" and "${sc.name}")`);
      if (i < last) errors.push(`scene "${sc.name}" is out of order (line ${i} after line ${last})`);
      seen.set(i, sc.name); last = Math.max(last, i);
    }
    const ids = new Set([...(sc.assets ?? []), ...frameImages(sc.frame)]);
    for (const id of ids) if (assetStatus(id) === "missing") errors.push(`scene "${sc.name}" uses image "${id}", which is not in assets.json or assets/extra/`);
    if (!sc.frame) notes.push(`scene "${sc.name}" has no frame spec, so its storyboard panel is a text card`);
  }
  for (let i = 0; i < lines.length; i++) if (!seen.has(i)) errors.push(`line ${i} is in no scene: "${lines[i].text.slice(0, 60)}"`);
  const target = brief.lengthSec;
  if (target && Math.abs(end - target) / target > 0.15) notes.push(`estimated length ${fmt(end)} is more than 15% off the ${fmt(target)} target`);
  const p = pace(speed);
  if (wpm > p.max) notes.push(`pace ${Math.round(wpm)} wpm is fast for a ${speed}× voice; aim for ${p.lo}–${p.hi}`);
  if (!brief.terms?.length) notes.push("brief.json lists no terms: add the words this audience searches for");
  if (!brief.viewer?.wants) notes.push("brief.json has no viewer.wants: say what the viewer wants, in their words");
  const said = spokenText(lines), shown = (sb.scenes ?? []).flatMap(sc => sc.onScreen ?? []).join(" ").toLowerCase();
  for (const term of brief.terms ?? []) {
    if (!said.includes(term.toLowerCase())) notes.push(`term "${term}" is not in the script`);
    if (!shown.includes(term.toLowerCase())) notes.push(`term "${term}" is in no scene's onScreen list`);
  }
  // Speaking to the viewer (references/narrative-craft.md): "you", never a third-person name for them.
  for (const name of brief.viewer?.thirdPerson ?? []) {
    const re = new RegExp(`(^|[^\\p{L}])${escRe(name)}(?![\\p{L}])`, "iu");
    lines.forEach((l, i) => { if (re.test(l.text)) notes.push(`line ${i} calls the viewer "${name}": say "you" or "your"`); });
    for (const sc of sb.scenes ?? []) for (const x of sc.onScreen ?? []) if (re.test(x)) notes.push(`scene "${sc.name}" on-screen "${x}" calls the viewer "${name}"`);
  }
  if (/^en/i.test(brief.language ?? config.language) && !lines.some(l => /\b(you|your|yours)\b/i.test(l.text))) notes.push(`no line speaks to the viewer as "you"`);
  if (!motion) errors.push(`brief.json names no motion level${brief.motion ? ` ("${brief.motion}" is not one)` : ""}: ${MOTION_HELP}`);
  for (const sc of sb.scenes ?? []) if (sc.frame?.layout === "screens" && (sc.frame.images ?? []).length < 2) notes.push(`scene "${sc.name}": the screens layout needs 2–3 images`);
  (sb.scenes ?? []).slice(1).forEach((sc, k) => { if (!sc.bridge) notes.push(`scene "${sc.name}" has no bridge: say how it links to scene "${sb.scenes[k].name}" (lead-in, callback, or carry-over)`); });
  // The concept (references/narrative-craft.md §2): decided before the script, shown to the user at the gate.
  const concept = sb.design?.concept ?? {};
  const unset = ["takeaway", "throughLine", "tension", "signature"].filter(k => !concept[k]);
  if (unset.length) notes.push(`storyboard.json design.concept has no ${unset.join(", ")}: decide the concept before the script`);
  if ((concept.alternatives ?? []).length < 2) notes.push("design.concept lists fewer than 2 alternatives: write three concepts, keep the two you did not pick");
  const signatures = (sb.scenes ?? []).filter(sc => sc.signature).map(sc => sc.name);
  if (signatures.length !== 1) notes.push(signatures.length ? `${signatures.length} scenes are marked signature (${signatures.join(", ")}): mark one` : `no scene is marked "signature": true; mark the one the viewer should remember`);
  if (!brief.tone) notes.push("brief.json has no tone: take it from the brand's voice or the brief");

  // Scenes with times
  const scenes = (sb.scenes ?? []).map((sc, n) => {
    const ls = (sc.lines ?? []).filter(i => times[i]);
    const a = ls.length ? times[ls[0]].a : 0, b = ls.length ? times[ls.at(-1)].b : a;
    return { ...sc, n: n + 1, a, b, changed: !!sc.changed || ls.some(i => measured && times[i].estimated) };
  });
  // Scene spans for the animatic: each scene runs from its first line to the next scene's first line.
  scenes.forEach((s, k) => { s.a0 = k === 0 ? 0 : s.a - 0.3; s.b0 = k === scenes.length - 1 ? end : scenes[k + 1].a - 0.3; });
  notes.push(...contentNotes({ lines, scenes, facts, userFacts: sb.userFacts }));
  // Seams: the last line of each scene beside the first line of the next, the read that exposes hard transitions.
  const seams = scenes.slice(1).map((s, k) => ({
    from: scenes[k], to: s,
    last: lines[scenes[k].lines?.at(-1)]?.text ?? "", first: lines[s.lines?.[0]]?.text ?? "",
  }));

  // Estimates
  const toMake = (assets.images ?? []).filter(x => !manifest[x.id]);
  const cost = { image: toMake.length * 0.07, tts: (lines.length - measured) * 0.005, music: config.music.provider === "openrouter" ? 0.08 : 0 };
  const sources = [...new Set((facts.match(/https?:\/\/\S+/g) ?? []).map(u => u.replace(/[).,]+$/, "")))];
  const factCount = (facts.match(/^\s*-\s/gm) ?? []).length;

  return {
    brief, voice, speed, motion, lines, sb, assets, music, manifest, extra, times, measured, allMeasured: measured === lines.length,
    end, totalWords, wpm, errors, notes, scenes, seams, toMake, cost, costTotal: cost.image + cost.tts + cost.music,
    sources, factCount, assetStatus,
  };
}

export const fmt = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(0).padStart(2, "0")}`;
