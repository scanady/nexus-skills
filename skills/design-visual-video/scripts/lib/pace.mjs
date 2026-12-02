// Pace: how briskly a video moves. It is separate from the motion level, which sets how the video looks and feels:
// a calm video can be upbeat, and a lively one can take its time. brief.json → pace names one; upbeat is the default.
//   rate    holds, dwells, pauses between lines, and entrances are divided by it; recorded footage plays faster by it
//   voice   the narrator's speed is multiplied by it
import { readJson, die } from "./config.mjs";

export const PACES = {
  relaxed: { rate: 0.88, voice: 0.94, feel: "room to take each point in: longer holds, a slower voice" },
  steady:  { rate: 1,    voice: 1,    feel: "even and unhurried" },
  upbeat:  { rate: 1.2,  voice: 1.05, feel: "brisk and engaging: shorter holds, a quicker voice, a faster tempo" },
  fast:    { rate: 1.4,  voice: 1.1,  feel: "quick and punchy: for a short video, or a viewer who knows the subject" },
};
export const DEFAULT_PACE = "upbeat";
export const PACE_HELP = `brief.json → pace is one of ${Object.keys(PACES).join(", ")} (default ${DEFAULT_PACE})`;

// The pace a brief names, with its name; the default when it names none. Stops on a name that does not exist.
export function paceOf(name) {
  if (name != null && name !== "" && !Object.hasOwn(PACES, name)) die(`unknown pace "${name}": ${PACE_HELP}`);
  const key = name || DEFAULT_PACE;
  return { name: key, ...PACES[key] };
}
export const briefPace = () => paceOf(readJson("brief.json", {}).pace);
const r2 = v => +v.toFixed(2);
// Script-led timing: silence before the first line, and the default pause between two lines.
export const lineTiming = pace => ({ start: r2(0.8 / pace.rate), gap: r2(0.55 / pace.rate) });
export const paceLabel = pace => `${pace.name} (${pace.feel})`;
