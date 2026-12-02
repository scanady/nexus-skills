// What this skill is in a shared project folder (references/project-folder.md), and the types of video it makes.
import fs from "node:fs";
import path from "node:path";

export const SKILL = "design-visual-video";
// Projects made before the explainer and product video skills became this one list their outputs under these names.
export const FORMER_SKILLS = ["design-visual-explainer-video", "design-visual-product-video"];
export const isOurs = skill => skill === SKILL || FORMER_SKILLS.includes(skill);

// track: how the video is authored. "script": the voice sets the time, and each scene is drawn in code
// (lines.json, storyboard.json, scenes.js). "shots": recorded product shots set the time (plan.json, shots/).
// dir: the default output folder. lengthSec: the default target. range: what the type is for, in seconds.
export const TYPES = {
  explainer:   { track: "script", dir: "video",          kind: "explainer-video", label: "Explainer video",           lengthSec: 60,  range: [30, 210] },
  demo:        { track: "shots",  dir: "demo",           kind: "product-video",   label: "Product demo video",        lengthSec: 55,  range: [40, 70] },
  overview:    { track: "shots",  dir: "overview-video", kind: "product-video",   label: "Product overview video",    lengthSec: 150, range: [120, 210] },
  walkthrough: { track: "shots",  dir: "walkthrough",    kind: "product-video",   label: "Product walkthrough video", lengthSec: 120, range: [60, 180] },
  hybrid:      { track: "shots",  dir: "hybrid-video",   kind: "product-video",   label: "Explainer and product video", lengthSec: 90,  range: [60, 210] },
};
export const TYPE_HELP = `--type is one of: explainer (how an idea or a system works; drawn scenes), demo (a punchy product video, about 0:55), overview (a product overview, 2:00 to 3:30), walkthrough (one capability of a product, 1:00 to 3:00; a full walkthrough is a series of these after an overview), hybrid (the problem and the idea explained in drawn scenes, then the product doing it, 1:00 to 3:30)`;

// The track of a job folder: a plan.json means recorded shots set the time.
export const trackOf = job => (fs.existsSync(path.join(job, "plan.json")) ? "shots" : "script");
// The type of a job folder: brief.json says; older jobs are an explainer or a demo by their track.
export function typeOf(job) {
  let type;
  try { type = JSON.parse(fs.readFileSync(path.join(job, "brief.json"), "utf8")).type; } catch {}
  return TYPES[type] ? type : trackOf(job) === "shots" ? "demo" : "explainer";
}
