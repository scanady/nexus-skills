// Join or create a project folder and set up one video's output in it (references/project-folder.md):
//   <parent>/<project>/project.json, README.md, shared/   the project (created when the folder does not exist)
//   <parent>/<project>/<dir>/                            deliverables, written later by deliver.mjs
//   <parent>/<project>/<dir>/work/                       the job folder: every other script runs in it
// Usage: node <skill>/scripts/init.mjs --in <parent-dir> --name <project> --type <type> [--dir <folder>] [--title "…"] [--example]
//   --in       the full path of the folder the user chose for the project folder. Required, with no default:
//              a relative path or "~" would land wherever this script happens to run
//   --name     the project folder name, chosen by the user; it also names the video file
//   --type     explainer | demo | overview | walkthrough | hybrid (lib/skill.mjs). It sets the starting files, the default
//              folder (video, demo, overview-video, walkthrough, hybrid-video), and the target length
//   --dir      this video's output folder, when not the type's default. A second video of a type needs its own:
//              video-vertical, demo-cinematic, walkthrough-campaigns (file <project>-walkthrough-campaigns.mp4)
//   --title    the human title for a new project.json (ignored when joining)
//   --example  explainer only: copy the three-line "why is the sky blue" example
// Joining: seeds work/facts.md from shared/facts.md and brief.json from project.json and shared/brief.md,
// and lists the other shared files to read. It copies no images; pick them yourself.
import fs from "node:fs";
import path from "node:path";
import { ASSETS_DIR, SCRIPTS_DIR, SKILL_ROOT, args, die } from "./lib/config.mjs";
import { SKILL, readJsonFile, setReadmeSection, today, upsertOutput, writeJsonFile } from "./lib/project.mjs";
import { TYPES, TYPE_HELP, isOurs } from "./lib/skill.mjs";
import { DEFAULT_PACE } from "./lib/pace.mjs";

const a = args();
const parent = typeof a.in === "string" ? a.in : "";
const name = typeof a.name === "string" ? a.name.trim() : "";
if (!parent || !name) die(`usage: node init.mjs --in <parent-dir> --name <project> --type <type> [--dir <folder>] [--title "…"] [--example]; ask the user where the project goes and what to name it. ${TYPE_HELP}`);
const type = a.example && a.type === undefined ? "explainer" : a.type, T = TYPES[type];
if (!T) die(TYPE_HELP);
if (a.example && type !== "explainer") die("--example is the explainer example: use it with --type explainer");
const outDir = typeof a.dir === "string" ? a.dir.trim() : T.dir;
if (!path.isAbsolute(parent)) die(`--in must be a full path, not "${parent}": a relative path or "~" lands wherever this script runs. Ask the user for the full path.`);
if (/[\\/]/.test(name) || name === "." || name === "..") die(`--name must be one folder name, not a path: "${name}"`);
if (!/^[a-z0-9][a-z0-9-]*$/.test(outDir) || ["shared", "work"].includes(outDir)) die(`--dir must be one lowercase folder name such as ${T.dir} or ${T.dir}-<suffix>, not "${outDir}"`);

const root = path.resolve(parent, name);
const manifest = path.join(root, "project.json");
const inSkill = path.relative(SKILL_ROOT, root);
if (!inSkill.startsWith("..") && !path.isAbsolute(inSkill)) die(`${root} is inside this skill's folder. Ask the user for another location.`);

// Join or create the project.
if (fs.existsSync(manifest)) {
  const p = readJsonFile(manifest);
  console.log(`join  project ${root}`);
  if ((p.schema ?? 1) > 1) console.log(`note: project.json has schema ${p.schema}; it was made by a newer version. Unknown fields are kept; tell the user.`);
} else if (fs.existsSync(root) && fs.readdirSync(root).length) {
  die(`${root} exists, is not empty, and has no project.json. Ask the user: pick another --name, or empty the folder. Never adopt a folder this skill did not create.`);
} else {
  const title = typeof a.title === "string" ? a.title.trim() : "";
  fs.mkdirSync(path.join(root, "shared"), { recursive: true });
  writeJsonFile(manifest, { schema: 1, name, title, outputs: [] });
  fs.writeFileSync(path.join(root, "README.md"), `# ${title || name}\n`);
  console.log(`new   project ${root}`);
}
fs.mkdirSync(path.join(root, "shared"), { recursive: true });

// Claim the output folder.
const project = readJsonFile(manifest);
const mine = (project.outputs ?? []).find(o => o.dir === outDir);
if (mine && !isOurs(mine.skill)) die(`project.json lists "${outDir}/" for ${mine.skill}. Ask the user for a suffix and pass --dir ${T.dir}-<suffix>.`);
if (!mine && fs.existsSync(path.join(root, outDir))) die(`${path.join(root, outDir)} exists but project.json does not list it. It is not this video's folder: ask the user for a suffix and pass --dir ${T.dir}-<suffix>.`);
if (mine) console.log(`keep  output ${outDir}/ (${mine.status ?? "?"}). A second video in this project needs --dir ${T.dir}-<suffix>.`);
upsertOutput(root, outDir, mine ? {} : { skill: SKILL, kind: T.kind, entry: null, status: "in-progress" });
if (!mine) setReadmeSection(root, outDir, `## ${T.label}${outDir === T.dir ? "" : ` (${outDir})`}\nIn progress (${today()}).`);

const dir = path.join(root, outDir, "work");
fs.mkdirSync(dir, { recursive: true });
const put = (file, content) => { const f = path.join(dir, file); if (fs.existsSync(f)) console.log(`keep  ${file}`); else { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); console.log(`wrote ${file}`); } };
const shared = f => path.join(root, "shared", f);
const asset = (...f) => fs.readFileSync(path.join(ASSETS_DIR, ...f), "utf8");

// brief.json: title and seed from project.json; audience, goal, tone, and call to action from shared/brief.md
// when that section is a single paragraph (tone falls back to shared/brand.json → voice). Anything longer stays
// in brief.md for you to read.
const section = (md, h) => { const m = md.match(new RegExp(`^## ${h}\\s*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, "m")); const t = m?.[1].trim() ?? ""; return t && !t.includes("\n\n") ? t.replace(/\s*\n\s*/g, " ") : ""; };
const briefMd = fs.existsSync(shared("brief.md")) ? fs.readFileSync(shared("brief.md"), "utf8") : "";
const brandVoice = readJsonFile(shared("brand.json"), {}).voice ?? "";
const common = { audience: section(briefMd, "Audience"), viewer: { wants: "", knows: "", thirdPerson: [] }, goal: section(briefMd, "Goal"), tone: section(briefMd, "Tone") || brandVoice, language: "en", lengthSec: T.lengthSec };
const cta = section(briefMd, "Call to action");

if (T.track === "script") {
  // The voice sets the time, and each scene is drawn in code.
  if (a.example) for (const f of ["brief.json", "lines.json", "assets.json", "storyboard.json", "scenes.js"]) put(f, asset("example", f));
  else {
    put("lines.json", JSON.stringify({ voice: { style: "Warm, clear, curious. Explaining to a smart friend." }, lines: [{ text: "First line of narration." }] }, null, 2) + "\n");
    put("assets.json", JSON.stringify({ style: "", images: [] }, null, 2) + "\n");
    put("storyboard.json", JSON.stringify({
      design: {
        concept: { takeaway: "", throughLine: "", tension: "", signature: "", alternatives: [] },
        summary: "", palette: {}, fonts: [], motion: "", voice: "", music: "",
      },
      scenes: [{ name: "hook", title: "", chapter: "", lines: [0], visual: "", onScreen: [], motion: "", assets: [] }],
      questions: [],
    }, null, 2) + "\n");
  }
  put("brief.json", JSON.stringify({ type, title: project.title ?? "", seed: name, ...common, style: "", pace: DEFAULT_PACE, motion: "", cta, terms: [], sources: [] }, null, 2) + "\n");
  put(".gitignore", ["vo/", "assets/raw/", "clips/", "stems/", "render/", "shots/", "music/", "fonts/", "*.wav", "*.mp3", "*.m4a", "draft.mp4", "narration.*", "storyboard-audio/", "plan-pack/", "review-pack/", "screens/.session.json", "spend.json", ".env", ""].join("\n"));
} else {
  // Recorded product shots set the time.
  put("brief.json", JSON.stringify({ type, title: project.title ?? "", product: "", ...common, pace: DEFAULT_PACE, motion: "", cta, terms: [] }, null, 2) + "\n");
  put("plan.json", asset("example-shots", type === "hybrid" ? "plan-hybrid.json" : "plan.json"));
  if (type === "hybrid") put("scenes.js", asset("example-shots", "scenes.js"));
  put("shots/_session.mjs", asset("example-shots", "shots", "_session.mjs"));
  put("shots/first.mjs", asset("example-shots", "shots", "first.mjs"));
  put(".gitignore", ["clips/", "storyboard/", "stems/", "render/", "shots/*.jpg", "sheets/", "music/", "fonts/", "vo/", "*.wav", "*.m4a", "*.mp4", "out.html", "plan-pack/", "review-pack/", "spend.json", ".env", ""].join("\n"));
}
// facts.md: start from the project's facts; deliver.mjs adds the new lines back to shared/facts.md.
if (fs.existsSync(shared("facts.md"))) put("facts.md", fs.readFileSync(shared("facts.md"), "utf8"));

const found = ["brief.md", "facts.md", "brand.json", "ui-map.md", "assets.json", "images/", "screenshots/"].filter(f => fs.existsSync(shared(f)));
const others = (project.outputs ?? []).filter(o => o.dir !== outDir && o.entry).map(o => `${o.entry} (${o.kind})`);
if (found.length) console.log(`\nshared/ has: ${found.join(", ")}. Read them before you research, plan, or capture anything.`);
if (others.length) console.log(`other outputs you may use: ${others.join(", ")}`);
console.log(`\n${T.label}, ${T.track === "script" ? "script-led" : "shot-led"}, target ${Math.floor(T.lengthSec / 60)}:${String(T.lengthSec % 60).padStart(2, "0")}\nproject: ${root}\noutput: ${path.join(root, outDir)}\njob folder: ${dir}\nrun every script from the job folder, e.g.\n  cd "${dir}"\n  node "${path.join(SCRIPTS_DIR, "doctor.mjs")}"`);
