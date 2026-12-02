// Voice the plan's spoken lines (plan.json → beats[].say): writes lines.json from the plan, then runs tts.mjs,
// which caches each clip by its words, so only changed lines cost again.
// Usage: node voice.mjs [--provider silent]            silent: free clips of the right length, for the rough cut
//        node voice.mjs --sample "A line to audition" --voice Puck      one small paid call per audition
// plan.json → voice: { "voice": "Iapetus", "style": "Confident and clear…", "speed": 1.05 }. The motion level and
// the pace set the speed when the plan does not. Every other flag goes to tts.mjs (--voice, --model, --only 2,4).
// Then run cut.mjs: it places each line on its beat and makes a beat long enough for its line.
import "./lib/job.mjs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { SCRIPTS_DIR, readJson, writeJson, die } from "./lib/config.mjs";
import { motionLevel, MOTION_HELP } from "./lib/motion.mjs";
import { pacedLevel } from "./lib/levels.mjs";
import { briefPace } from "./lib/pace.mjs";
import { planLines } from "./lib/voice.mjs";

const plan = readJson("plan.json"), argv = process.argv.slice(2);
const motion = motionLevel(readJson("brief.json", {}).motion) ?? die(`brief.json names no motion level: ${MOTION_HELP}`);
const lines = planLines(plan), speed = pacedLevel(motion.level, briefPace()).voice;
if (!lines.length) die('plan.json has no spoken lines: give beats a "say" (references/shot-direction.md → Voice), or skip this step for a video with no voice');
writeJson("lines.json", { voice: { speed: speed, ...(plan.voice ?? {}) }, lines: lines.map(({ beat, ...l }) => l) });
if (!argv.includes("--sample")) console.log(`lines.json: ${lines.length} lines from plan.json, voice at ${plan.voice?.speed ?? speed}×`);
const r = spawnSync(process.execPath, [path.join(SCRIPTS_DIR, "tts.mjs"), ...argv], { stdio: "inherit" });
process.exitCode = r.status ?? 1;
if (!r.status && !argv.includes("--sample")) console.log("next: node cut.mjs");
