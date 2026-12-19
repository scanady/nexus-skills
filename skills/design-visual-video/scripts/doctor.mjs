// Preflight: checks Node, dependencies, browser, ffmpeg, .env settings, and the OpenRouter key's credit limit.
// Usage (from the job folder or anywhere): node <skill>/scripts/doctor.mjs [--offline]
// Exit 0 = ready; 2 = blocking problem (the message says what to fix).
import fs from "node:fs";
import path from "node:path";
import { args, config, ENV_FILES, JOB, SCRIPTS_DIR, ffmpegBin, ff, jobPath, readJson, setQuiet } from "./lib/config.mjs";
import { jobProblem } from "./lib/project.mjs";
import { loadLines, voiceSpeedFrom } from "./lib/lines.mjs";
import { trackOf } from "./lib/skill.mjs";

const a = args();
setQuiet(true);
const rows = [], block = [];
const ok = (k, v) => rows.push(["ok  ", k, v]);
const warn = (k, v) => rows.push(["warn", k, v]);
const bad = (k, v) => { rows.push(["FAIL", k, v]); block.push(k); };

const [maj, min] = process.versions.node.split(".").map(Number);
maj > 20 || (maj === 20 && min >= 10) ? ok("node", process.versions.node) : bad("node", `${process.versions.node}: need 20.10+`);

if (!fs.existsSync(path.join(SCRIPTS_DIR, "node_modules"))) bad("npm deps", `run: cd "${SCRIPTS_DIR}" && npm install`);
else ok("npm deps", "installed");

try { const v = ff(["-version"], { quiet: false }).split("\n")[0] || "found"; ok("ffmpeg", ffmpegBin() === "ffmpeg" ? "system ffmpeg" : "ffmpeg-static"); void v; }
catch (e) { bad("ffmpeg", e.message.split("\n")[0]); }

try {
  const { launch } = await import("./lib/browser.mjs");
  const b = await launch(); ok("browser", `${b.browserType().name()} ${b.version()}`); await b.close();
} catch (e) { bad("browser", e.message.split("\n")[0]); }

const found = ENV_FILES.filter(f => fs.existsSync(f));
found.length ? ok(".env", found.join(", ")) : warn(".env", `none found (looked in ${ENV_FILES.join(", ")}); using process env only`);

// A shot-led job generates no images: it needs the key only for a generated voice or music, and not for the rough cut.
const shots = !jobProblem() && trackOf(JOB) === "shots";
const needsOR = !shots;
if (!config.openrouter.apiKey) (needsOR ? bad : warn)("OPENROUTER_API_KEY", "not set (images, default TTS and music use it)");
else {
  ok("OPENROUTER_API_KEY", `set (…${config.openrouter.apiKey.slice(-4)})`);
  if (!a.offline) {
    try {
      const { keyInfo } = await import("./lib/openrouter.mjs");
      const k = await keyInfo();
      if (k.limit === null || k.limit === undefined) warn("key credit limit", `none: set a limit on this key in the OpenRouter dashboard (e.g. $${config.budgetUsd}) as a hard stop`);
      else ok("key credit limit", `$${k.limit} (remaining $${(+k.limit_remaining).toFixed(2)})`);
      if (k.limit_remaining !== null && k.limit_remaining !== undefined && k.limit_remaining < 1) bad("key credit", `only $${k.limit_remaining} left`);
    } catch (e) { (/ 401/.test(e.message) ? bad : warn)("key check", / 401/.test(e.message) ? "OpenRouter rejected the key (401): check OPENROUTER_API_KEY" : e.message.slice(0, 120)); }
  }
}
ok("budget", `$${config.budgetUsd} per job (EXPLAINER_BUDGET_USD)`);
if (!shots) ok("image model", `${config.image.model} (fallback ${config.image.fallbackModel ?? "automatic"}), ${config.image.resolution}`);
const t = config.tts;
if (t.provider === "elevenlabs" && !(config.elevenlabs.apiKey && config.elevenlabs.voiceId)) bad("tts", "elevenlabs needs ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID");
else if (t.provider === "edge") {
  try { await import("msedge-tts"); warn("tts", "edge: free but UNOFFICIAL endpoint; may rate-limit or break"); } catch { bad("tts", "edge needs `npm install msedge-tts` in scripts/"); }
} else { const planned = shots ? readJson("plan.json", {}).voice ?? {} : {}; ok("tts", `${t.provider}${t.provider === "openrouter" ? ` ${planned.model ?? t.model} voice ${planned.voice ? `${planned.voice} (plan.json)` : t.voice}` : ""}`); }
// An old .env copied from the template carries EXPLAINER_TTS_SPEED=1, which silently overrides the default speed.
if (shots) ok("voice speed", "from the motion level, unless plan.json → voice.speed sets it");
else if (t.speed != null) warn("voice speed", `EXPLAINER_TTS_SPEED=${t.speed} overrides the default (1.1×); delete that line unless you want it for every video`);
else if (!jobProblem() && fs.existsSync(jobPath("lines.json"))) { const s = voiceSpeedFrom(loadLines().voice); ok("voice speed", `${s.speed}× from ${s.from}`); }
else ok("voice speed", "1.1× (the default)");
try { await import("@huggingface/transformers"); ok("speech check", "local Whisper; the first align.mjs run downloads the model (about 80 MB)"); }
catch { warn("speech check", "@huggingface/transformers is missing: run `npm install` in scripts/. Without it, word times stay estimated and nothing checks what the voice said"); }
const m = config.music;
if (m.provider === "file" && !(m.file && fs.existsSync(m.file))) bad("music", "EXPLAINER_MUSIC_FILE missing");
else ok("music", `${m.provider}${m.provider === "openrouter" ? ` ${m.model}` : ""}`);
ok("video", `${config.video.width}x${config.video.height} @ ${config.video.fps} fps, crf ${config.video.crf}, maxrate ${config.video.maxrate}`);
const jobIssue = jobProblem();
if (!jobIssue) {
  ok("job folder", `${JOB} (${shots ? "shot-led" : "script-led"})`);
  // A product is recorded (plan.json → capture) or captured as stills (screens.json): is it there?
  const base = shots ? readJson("plan.json", {}).capture?.base : readJson("screens.json", {}).base, from = shots ? "plan.json → capture.base" : "screens.json → base";
  if (shots && (!base || /localhost:3000$/.test(base) && !a.offline && !(await fetch(base).then(() => true, () => false)))) warn("product", `${from} is ${base ?? "not set"}: set it to the address the product runs at`);
  else if (base && !a.offline) (await fetch(base, { redirect: "manual" }).then(r => r.status < 500, () => false)) ? ok("product", `${base} answers`) : (shots ? bad : warn)("product", `${base} does not answer: start the product, or fix ${from}`);
  if (shots) ok("sign-in", !fs.existsSync(jobPath("shots/_session.mjs")) ? "no shots/_session.mjs: the product needs no sign-in" : fs.existsSync(jobPath("clips/state.json")) ? "session saved in clips/state.json (capture.mjs --login renews it)" : "shots/_session.mjs runs on the first capture");
}
else warn("job folder", `not in one yet: ask the user where the project goes${config.outputDir ? `, and suggest EXPLAINER_OUTPUT_DIR (${config.outputDir})` : ""}, then run init.mjs`);

const w = Math.max(...rows.map(r => r[1].length));
for (const [s, k, v] of rows) console.log(`${s}  ${k.padEnd(w)}  ${v}`);
if (block.length) { console.log(`\nblocked by: ${block.join(", ")}. See getting-started.md.`); process.exitCode = 2; }
else console.log("\nready");
