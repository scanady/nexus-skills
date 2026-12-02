// Narration for a product video: one spoken line per beat that has one (plan.json → beats[].say).
// voice.mjs turns the plan into lines.json and runs tts.mjs; cut.mjs places each clip on its beat.
import fs from "node:fs";
import path from "node:path";
import { ff, jobPath, loudnorm, mediaDuration, readJson, die } from "./config.mjs";

// The plan's spoken lines, in beat order. `say` is what is said and captioned; `sayAs` respells a hard name for the voice.
export const planLines = plan => (plan.beats ?? []).flatMap((b, beat) => (b.say ? [{ text: String(b.say), ...(b.sayAs ? { say: String(b.sayAs) } : {}), beat }] : []));

// Trim and level each voiced clip, and measure it. Returns [{i, beat, text, dur, silent, file}].
// The finished clip is named after its source (vo/ready/<source name>.wav), so a line voiced again at another
// speed or in another voice never plays an older take.
export function voiceClips(lines) {
  if (!lines.length) return [];
  const manifest = readJson("vo/manifest.json", null);
  const said = readJson("lines.json", { lines: [] }).lines.map(l => l.text);
  if (!manifest || manifest.length !== lines.length || lines.some((l, i) => said[i] !== l.text)) die("plan.json has spoken lines that are not voiced yet, or have changed: run voice.mjs (voice.mjs --provider silent is free, for a rough cut)");
  return lines.map((l, i) => {
    const clip = manifest[i], src = jobPath(clip.file), file = `vo/ready/${path.parse(clip.file).name}.wav`, out = jobPath(file), silent = clip.provider === "silent";
    if (!fs.existsSync(src)) die(`missing ${clip.file}: run voice.mjs again`);
    if (!fs.existsSync(out) || fs.statSync(out).mtimeMs < fs.statSync(src).mtimeMs) {
      fs.mkdirSync(path.dirname(out), { recursive: true });
      if (silent) ff(["-y", "-i", src, "-ar", "48000", "-ac", "1", out]);
      else {
        const trimmed = jobPath(`vo/ready/trim${i}.wav`);
        ff(["-y", "-i", src, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.05", "-ar", "48000", "-ac", "1", trimmed]);
        loudnorm(trimmed, out, { LRA: 7, ac: 1 });
        fs.rmSync(trimmed);
      }
    }
    return { i, beat: l.beat, text: l.text, dur: mediaDuration(out), silent, file };
  });
}

// narration.wav: every line at its start time, padded to the video's length.
export function writeNarration(cues, dur) {
  if (!cues.length) { fs.rmSync(jobPath("narration.wav"), { force: true }); return; }
  const inputs = cues.flatMap(c => ["-i", jobPath(c.file)]);
  const delays = cues.map((c, k) => { const ms = Math.round(c.start * 1000); return `[${k}]adelay=${ms}|${ms}[a${k}]`; }).join(";");
  ff(["-y", ...inputs, "-filter_complex", `${delays};${cues.map((_, k) => `[a${k}]`).join("")}amix=inputs=${cues.length}:normalize=0,apad=whole_dur=${dur}[o]`, "-map", "[o]", "-ar", "48000", "-ac", "1", "-t", String(dur), jobPath("narration.wav")]);
}

// captions.srt and captions.vtt: each line in chunks of up to 7 words, spread evenly over the time it is spoken.
export function writeCaptions(cues) {
  for (const f of ["captions.srt", "captions.vtt"]) fs.rmSync(jobPath(f), { force: true });
  if (!cues.length) return;
  const stamp = (s, sep) => { const ms = Math.round(s * 1000); return `${String(Math.floor(ms / 3600000)).padStart(2, "0")}:${String(Math.floor(ms / 60000) % 60).padStart(2, "0")}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}${sep}${String(ms % 1000).padStart(3, "0")}`; };
  const chunks = cues.flatMap(c => {
    const words = c.text.split(/\s+/).filter(Boolean), n = Math.ceil(words.length / 7), per = Math.ceil(words.length / n);
    return [...Array(n)].map((_, k) => ({ a: c.start + c.dur * (k * per) / words.length, b: c.start + c.dur * Math.min(1, (k + 1) * per / words.length), text: words.slice(k * per, (k + 1) * per).join(" ") }));
  });
  fs.writeFileSync(jobPath("captions.srt"), chunks.map((ch, k) => `${k + 1}\n${stamp(ch.a, ",")} --> ${stamp(ch.b, ",")}\n${ch.text}\n`).join("\n"));
  fs.writeFileSync(jobPath("captions.vtt"), "WEBVTT\n\n" + chunks.map(ch => `${stamp(ch.a, ".")} --> ${stamp(ch.b, ".")}\n${ch.text}\n`).join("\n"));
}
