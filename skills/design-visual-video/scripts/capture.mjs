// Rehearse or record the shots: shots/<name>.mjs in the job folder (references/shot-capture.md lists the `act` calls).
// Usage: node capture.mjs [name …] [--rehearse] [--login]
//   no names     every shot plan.json lists, in order
//   --rehearse   run the shots without recording and check that every target is on the page. Do this first
//   --sketch     run the shots fast and keep one still per action in clips/: enough for cut.mjs and the storyboard.
//                Record for real once the storyboard is approved
//   --login      run shots/_session.mjs again (the saved session expired)
// A shot that does not pass is not kept. Exit 0 = every shot passed; 5 = at least one did not.
import "./lib/job.mjs";
import { args, readJson } from "./lib/config.mjs";
import { launch } from "./lib/browser.mjs";
import { capture, captureConfig, captureFlags, ensureSession } from "./lib/capture.mjs";

const a = args();
// A shot-led job names the product in plan.json → capture; a script-led job that plays a shot names it in screens.json.
const plan = readJson("plan.json", {}), cfg = plan.capture ? captureConfig(plan.capture, "plan.json → capture") : captureConfig(readJson("screens.json", null), "screens.json");
const planned = [...new Set((plan.beats ?? []).filter(b => b.kind === "shot").map(b => b.shot))];
// A name right after a flag ("--rehearse results") is a shot name, not the flag's value.
const named = [...["rehearse", "sketch", "login"].map(k => a[k]).filter(v => typeof v === "string"), ...a._];
const names = named.length ? named : planned;
if (!names.length) { console.error("plan.json lists no shot beats, and no shot was named: node capture.mjs <name> records shots/<name>.mjs"); process.exit(1); }
const browser = await launch({ args: captureFlags(cfg) });
const storageState = await ensureSession(browser, cfg, { script: "shots/_session.mjs", state: "clips/state.json", fresh: !!a.login });
let failed = 0;
for (const name of names) {
  console.log(`\n${a.rehearse ? "rehearse" : a.sketch ? "sketch  " : "record  "} ${name}`);
  const r = await capture(browser, name, { cfg, script: `shots/${name}.mjs`, record: !a.rehearse && !a.sketch, sketch: !!a.sketch && !a.rehearse, stills: !a.rehearse, storageState });
  if (!r.ok) { failed++; r.problems.forEach(p => console.log(`FAIL  ${name}: ${p}`)); continue; }
  if (r.clip) console.log(`ok    clips/${name}/: ${r.clip.dur.toFixed(1)} s, ${r.clip.frames.length} ${r.clip.sketch ? "stills (a sketch: record it before the final render)" : "frames"}, ${r.clip.events.length} events`);
  else console.log(`ok    ${name}: every target is on the page`);
}
await browser.close();
if (failed) console.log(`\n${failed} shot(s) did not pass. Fix the targets, then run it again${a.rehearse ? "" : " (start with --rehearse)"}.`);
process.exitCode = failed ? 5 : 0;
