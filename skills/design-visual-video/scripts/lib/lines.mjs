// lines.json accepts either an array of strings or
// { "voice": { "style": "...", "voice": "...", "model": "...", "speed"? }, "lines": [ { "text", "say"?, "pauseAfter"? } | "text" ] }
// "text" is what appears in captions and drives at(); "say" (optional) is a phonetic respelling sent to TTS.
import { config, readJson, die } from "./config.mjs";
import { briefPace } from "./pace.mjs";

// A little brisker than a natural read, so the video carries more in the same length. The pace (brief.json → pace)
// scales it: 1.03× relaxed, 1.1× steady, 1.16× upbeat (the default), 1.21× fast.
const BASE_SPEED = 1.1;

// The voice speed and where it came from, first found: the --speed flag (tts.mjs --sample only),
// lines.json voice.speed, EXPLAINER_TTS_SPEED, the pace.
export function voiceSpeedFrom(voiceDoc, flag) {
  const [raw, from] = flag != null ? [flag, "--speed"] : voiceDoc.speed != null ? [voiceDoc.speed, "lines.json voice.speed"]
    : config.tts.speed != null ? [config.tts.speed, "EXPLAINER_TTS_SPEED"] : (p => [+(BASE_SPEED * p.voice).toFixed(2), `the ${p.name} pace`])(briefPace());
  const speed = +raw;
  if (!(speed >= 0.5 && speed <= 2)) die(`voice speed ${raw} (${from}) is outside 0.5–2`);
  return { speed, from };
}
export const voiceSpeed = (voiceDoc, flag) => voiceSpeedFrom(voiceDoc, flag).speed;

// How long a line runs before it is voiced: measured on the default Gemini voices, which speak about 2.95 words a
// second at 1× once the clip is trimmed. The storyboard and the silent stand-ins both use it.
export const estimateSeconds = (wordCount, speed) => wordCount / (2.95 * speed) + 0.1;

// Narration pace in wpm: aim for 140–160 at 1×, warn above 170. All three scale with the voice speed.
export const pace = speed => ({ lo: Math.round(140 * speed), hi: Math.round(160 * speed), max: Math.round(170 * speed) });

export function loadLines(file = "lines.json") {
  const raw = readJson(file);
  const doc = Array.isArray(raw) ? { lines: raw } : raw;
  if (!Array.isArray(doc.lines) || !doc.lines.length) die(`${file} has no lines`);
  const lines = doc.lines.map((l, i) => {
    const o = typeof l === "string" ? { text: l } : l;
    if (!o.text || typeof o.text !== "string") die(`${file} line ${i} has no text`);
    return o;
  });
  return { voice: doc.voice ?? {}, lines };
}

// Everything the narration says, lowercased, to look up brief.json terms.
export const spokenText = lines => lines.map(l => `${l.text} ${l.say ?? ""}`).join(" ").toLowerCase();
