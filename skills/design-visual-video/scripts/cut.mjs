// Build the cut: plan.json (the beats) + clips/<shot>/clip.json (what happened in each shot) → cut.json.
// For each shot it works out the timing (loading is cut, long typing runs faster), the camera (it goes to each
// click, field, and look, as close as the motion level allows, and arrives before the action), and the cursor.
// It places each spoken line on its beat and makes the beat long enough for it.
// Usage: node cut.mjs
// In:  brief.json (motion), plan.json, clips/*/clip.json, vo/ (after voice.mjs, when beats have a "say")
// Out: cut.json (every beat with its times; a value edited by hand lasts until cut.mjs runs again),
//      timeline.json {dur}, cues.json and narration.wav (the spoken lines), captions.srt/.vtt,
//      music.json → style and sections (its "prompt" stays yours)
import "./lib/job.mjs";
import { config, jobPath, readJson, writeJson, die } from "./lib/config.mjs";
import { motionFor, MOTION_HELP } from "./lib/motion.mjs";
import { pacedLevel } from "./lib/levels.mjs";
import { paceOf } from "./lib/pace.mjs";
import { planLines, voiceClips, writeCaptions, writeNarration } from "./lib/voice.mjs";
import { cutShot } from "./lib/shotcut.mjs";

const brief = readJson("brief.json"), plan = readJson("plan.json");
const motion = motionFor(brief) ?? die(`brief.json names no motion level: ${MOTION_HELP}`);
const pace = paceOf(brief.pace), L = pacedLevel(motion.level, pace);
const r3 = v => +v.toFixed(3);
const words = text => String(text ?? "").trim().split(/\s+/).filter(Boolean);
// How long n title words are on screen: they arrive one by one, stay whole for 0.4 s plus 0.2 s a word, and leave.
const titleTime = n => (n - 1) * motion.stagger * 0.7 + motion.enter + (0.4 + 0.2 * n) / pace.rate + motion.exit;
// "Know what *really changed*" → [{w: "Know"}, {w: "what"}, {w: "really", accent: true}, {w: "changed", accent: true}]
function accentWords(text) {
  let on = false;
  return words(text).map(raw => {
    const open = raw.startsWith("*"), close = /\*[.,!?:;]?$/.test(raw);
    const accent = on || open;
    on = (on || open) && !close;
    return accent ? { w: raw.replace(/\*/g, ""), accent: true } : { w: raw };
  });
}

function cutShotBeat(beat) {
  // A headline is a title over the shot's opening: nothing happens until it has been read.
  const headline = beat.headline ? accentWords(beat.headline) : null, headlineDur = headline ? titleTime(headline.length) + 0.2 : 0;
  return { ...cutShot(beat, L, { headlineDur, frame: plan.look?.frame }), ...(headline ? { headline, headlineDur: r3(headlineDur) } : {}) };
}

function cutBeat(beat, i) {
  const n = words(beat.text).length;
  switch (beat.kind) {
    case "shot": return cutShotBeat(beat);
    case "scene": return { kind: "scene", name: beat.scene ?? `scene${i + 1}`, scene: beat.scene ?? "", visual: beat.visual ?? "", dur: beat.dur ?? r3(4 / pace.rate) };
    case "intro": return { kind: "intro", name: "intro", text: beat.text ?? brief.product ?? "", sub: beat.sub ?? "", logo: beat.logo ?? "", dur: beat.dur ?? motion.enter + 1.5 / pace.rate + motion.exit };
    case "title": return { kind: "title", name: `title${i + 1}`, words: accentWords(beat.text), ...(beat.kicker ? { kicker: String(beat.kicker) } : {}), dur: beat.dur ?? L.overlap * 0.6 + titleTime(n) };
    case "stat": return { kind: "stat", name: `stat${i + 1}`, value: beat.value, prefix: beat.prefix ?? "", unit: beat.unit ?? "", label: beat.label ?? "", note: beat.note ?? "", dur: beat.dur ?? r3(3.4 / pace.rate) };
    case "image": return { kind: "image", name: `image${i + 1}`, image: beat.image, words: accentWords(beat.text), dur: beat.dur ?? r3(3.2 / pace.rate) };
    case "outro": return { kind: "outro", name: "outro", text: beat.text ?? brief.product ?? "", sub: beat.sub ?? "", cta: beat.cta ?? "", logo: beat.logo ?? "", dur: beat.dur ?? r3(4.6 / Math.sqrt(pace.rate)) };
    default: die(`plan.json beat ${i + 1} has kind "${beat.kind}": use intro, title, shot, scene, stat, image, or outro`);
  }
}

// Lay the beats end to end, and the spoken lines on them. A line starts just after its beat does, and never before
// the line before it has ended. A beat lasts until its line has finished; a title's line may run on over the shot
// that follows, which then lasts until it has.
const lineOf = new Map(voiceClips(planLines(plan)).map(l => [l.beat, l]));
const beats = [], cues = [];
let t = 0, voiceFree = 0, voiceEnd = 0;
for (const [i, beat] of (plan.beats ?? []).entries()) {
  const b = cutBeat(beat, i), over = i ? L.overlap : 0;
  b.start = r3(Math.max(0, t - over));
  const line = lineOf.get(i);
  if (line) {
    const a = Math.max(b.start + (b.sayAt ?? over + 0.3), voiceFree);
    cues.push({ i: line.i, start: r3(a), dur: r3(line.dur), text: line.text, timing: line.silent ? "silent" : "placed", words: [], file: line.file });
    voiceFree = a + line.dur + 0.35 / pace.rate; voiceEnd = a + line.dur + 0.3;
  }
  let end = b.start + b.dur + over;
  if (b.kind !== "title" && voiceEnd > end) { // hold the beat until the voice has finished
    if (b.kind === "shot") b.map.push([b.map.at(-1)[1], b.map.at(-1)[1], b.map.at(-1)[3], r3(b.map.at(-1)[3] + voiceEnd - end)]);
    end = voiceEnd;
  }
  b.end = r3(end); b.dur = r3(end - b.start);
  if (line) { b.say = line.text; b.sayStart = cues.at(-1).start; b.sayEnd = r3(cues.at(-1).start + line.dur); }
  t = b.end;
  beats.push(b);
}
if (!beats.length) die("plan.json has no beats");
const dur = r3(Math.ceil(Math.max(t, voiceEnd) * config.video.fps) / config.video.fps);
const brand = readJson(jobPath("..", "..", "shared", "brand.json"), {});
const look = { ground: brand.palette?.background ?? "#F6F5F2", ink: brand.palette?.text ?? "#141413", accent: brand.palette?.accent ?? "#2F6BFF", muted: "#6F6E69", ...plan.look };

writeJson("cut.json", { level: motion.level, pace: pace.name, overlap: L.overlap, look, product: brief.product ?? "", dur, beats });
writeJson("timeline.json", { dur, fps: config.video.fps });
writeJson("cues.json", cues);
writeNarration(cues, dur);
writeCaptions(cues);

// music.json: the prompt is yours; the style comes from the level and the sections from the cut.
const firstShot = beats.find(b => b.kind === "shot"), lift = beats.find(b => b.kind === "stat"), close = beats.at(-1);
const music = readJson("music.json", { prompt: "" });
music.style = L.music;
// "gain" is how far mix.mjs raises or lowers the bed in that section, in dB: the music follows the story.
music.sections = [
  { at: 0, text: "opens small and simple: one instrument, setting the mood", gain: -3 },
  ...(firstShot && firstShot.start > 1 ? [{ at: Math.round(firstShot.start), text: "the pulse arrives and the piece starts to move", gain: 0 }] : []),
  ...(lift ? [{ at: Math.round(lift.start), text: "the high point: the fullest and brightest moment of the piece", gain: 3 }, { at: Math.round(lift.end), text: "settles back, lighter, and moves on", gain: 0 }] : []),
  { at: Math.round(close.start), text: "resolves: the main motif once more, a warm final chord, and a ring-out", gain: 2 },
];
writeJson("music.json", music);

const mmss = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;
const label = b => (b.kind === "shot" ? `${b.clip}: ${b.cam.length - 1} camera moves, ${b.clicks.length} clicks, ${b.typing.length} typed${b.headline ? `, headline "${b.headline.map(x => x.w).join(" ")}"` : ""}` : b.words ? b.words.map(x => x.w).join(" ") : b.kind === "stat" ? `${b.prefix}${b.value} ${b.unit}` : b.kind === "scene" ? `${b.scene}: drawn by scenes.js` : b.text);
console.log(`cut.json: ${beats.length} beats, ${mmss(dur)}, motion ${motion.level}, pace ${pace.name}${cues.length ? `, ${cues.length} spoken lines${cues.some(c => c.timing === "silent") ? " (silent stand-ins: run voice.mjs for the real voice)" : ""}` : ", no voice"}`);
for (const b of beats) console.log(`  ${mmss(b.start)}–${mmss(b.end)}  ${b.kind.padEnd(6)} ${label(b)}${b.say ? `\n${" ".repeat(24)}says: "${b.say}"` : ""}`);
const shotTime = beats.filter(b => b.kind === "shot").reduce((s, b) => s + b.dur, 0);
const sketched = beats.filter(b => b.sketch).map(b => b.name);
if (sketched.length) console.log(`storyboard stills, not recordings: ${sketched.join(", ")}. Enough for storyboard.mjs; record them (capture.mjs) before the draft and the final render`);
console.log(`the product is on screen for ${Math.round(shotTime / dur * 100)}% of the video`);
if (!music.prompt) console.log('music.json has no "prompt" yet: say the instruments and the mood before music.mjs (the level adds the energy)');
