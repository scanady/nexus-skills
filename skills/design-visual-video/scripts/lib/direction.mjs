// The direction of a video, as the storyboard's Direction panel shows it and lets the user change it: who watches,
// the pace, the feel (the motion level), the tone, the voice, and the length. Both storyboards use it.
import { LEVELS } from "./motion.mjs";
import { PACES, paceOf } from "./pace.mjs";
import { voiceInfo } from "./voices.mjs";

const LABEL = { minimal: "Minimal", calm: "Calm", lively: "Lively", cinematic: "Cinematic", relaxed: "Relaxed", steady: "Steady", upbeat: "Upbeat", fast: "Fast" };
export function directionOf(brief, { voice, lengthSec }) {
  return {
    audience: brief.audience ?? "", wants: brief.viewer?.wants ?? "", knows: brief.viewer?.knows ?? "",
    pace: paceOf(brief.pace).name, paces: Object.entries(PACES).map(([id, p]) => ({ id, label: LABEL[id], feel: p.feel, rate: p.rate, voice: p.voice })),
    feel: brief.motion ?? "", feels: Object.entries(LEVELS).map(([id, l]) => ({ id, label: LABEL[id], feel: l.feel })),
    tone: brief.tone ?? "", tones: ["Warm", "Confident", "Plain-spoken", "Playful", "Authoritative", "Urgent"],
    voice: voiceInfo(voice), lengthSec: Math.round(lengthSec ?? 0), target: brief.lengthSec ?? null,
  };
}
