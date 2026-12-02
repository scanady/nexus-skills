// Navigate a running product or site and capture the screens the video shows: stills with measured marks.
// Usage: node screens.mjs [name …] [--check] [--login]
//   screens.json          { "base": "http://localhost:3000", "viewport": [1440, 900], "scale": 2, "hide": ["#cookie-banner"] }
//   screens/<name>.mjs    export async function run(act): open pages and click through with act.goto(), act.click(),
//                         act.type(); save a screen with act.still("id", { marks: { name: target } })
//   screens/_session.mjs  optional: sign in once (run({ page, goto, env })); the session is kept for every script
//   no names   every script in screens/        --check   run them without saving anything: every target must resolve
//   --login    sign in again (the saved session expired)
// Out: assets/extra/<id>.png (viewport × scale pixels), assets/marks.json (0..1 of each image). Free: no API calls.
// Exit 0 = every script passed; 5 = at least one did not (references/screen-capture.md).
import "./lib/job.mjs";
import fs from "node:fs";
import { args, jobPath, readJson, die } from "./lib/config.mjs";
import { launch } from "./lib/browser.mjs";
import { capture, captureConfig, captureFlags, ensureSession } from "./lib/capture.mjs";

const a = args();
if (!fs.existsSync(jobPath("screens.json"))) die('missing screens.json: { "base": "<the address the product runs at>", "viewport": [1440, 900] } (references/screen-capture.md)');
const cfg = captureConfig(readJson("screens.json"), "screens.json");
const all = fs.existsSync(jobPath("screens")) ? fs.readdirSync(jobPath("screens")).filter(f => f.endsWith(".mjs") && !f.startsWith("_")).map(f => f.slice(0, -4)).sort() : [];
// A name right after a flag ("--check campaign") is a script name, not the flag's value.
const named = [...["check", "login"].map(k => a[k]).filter(v => typeof v === "string"), ...a._];
const names = named.length ? named : all;
if (!names.length) die("no scripts in screens/: write screens/<name>.mjs (references/screen-capture.md)");
const browser = await launch({ args: captureFlags(cfg) });
const storageState = await ensureSession(browser, cfg, { script: "screens/_session.mjs", state: "screens/.session.json", fresh: !!a.login });
let failed = 0;
for (const name of names) {
  console.log(`\n${a.check ? "check  " : "capture"} ${name}`);
  const r = await capture(browser, name, { cfg, script: `screens/${name}.mjs`, stills: !a.check, storageState });
  r.problems.forEach(p => console.log(`FAIL  ${name}: ${p}`));
  if (!r.ok) failed++;
  else console.log(`ok    ${name}: ${a.check ? "every target is on the page" : `${r.stills.length} still(s)`}`);
}
await browser.close();
if (failed) console.log(`\n${failed} script(s) did not pass. Fix the targets, then run it again.`);
else if (!a.check) console.log("\nnext: node marks.mjs proof, and look at each shots/marks-proof-<id>.jpg");
process.exitCode = failed ? 5 : 0;
