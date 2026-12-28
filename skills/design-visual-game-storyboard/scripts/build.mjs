#!/usr/bin/env node
// Build a game storyboard page from its data file.
//
//   node build.mjs <folder>/<game>.json     writes <folder>/<game>.html
//
// Checks the data first. Errors stop the build and nothing is written; notes do not.
// Fields: references/storyboard-format.md. Needs Node 20 or later and no packages.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const TEMPLATE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "assets", "storyboard.html");
const THEME = { ground: "#eef0f2", ink: "#15191e", accent: "#0b5cad" };

// ---------- the shape of the data: "key?" is optional, and a key that is not listed is an error ----------
const text = v => (typeof v === "string" && v.trim() ? null : "must be text");
const slug = v => (typeof v === "string" && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v) ? null : "must be lowercase words joined by hyphens");
const hex = v => (/^#[0-9a-f]{6}$/i.test(v) ? null : "must be a color such as #1a2b3c");
const whole = (min, max = Infinity) => v => (Number.isInteger(v) && v >= min && v <= max ? null : `must be a whole number ${max === Infinity ? `from ${min}` : `from ${min} to ${max}`}`);
const oneOf = (...options) => v => (options.includes(v) ? null : `must be one of: ${options.join(", ")}`);

const STATUS = oneOf("built", "fix", "change", "new", "cut");
const PAIR = { label: text, text };
const PICTURE = { src: text, kind: oneOf("capture", "concept", "mockup", "sketch"), "caption?": text };
const SHAPE = {
  id: slug, title: text, version: whole(1), stage: oneOf("concept", "development", "update"), pitch: text,
  "theme?": { "ground?": hex, "ink?": hex, "accent?": hex, "font?": { family: text, "src?": text } },
  "cover?": PICTURE,
  overview: {
    summary: text, "loop?": [text], "facts?": [PAIR], "controls?": [PAIR], "sections?": [{ title: text, items: [PAIR] }],
    "session?": [{ label: text, intensity: whole(1, 5), "today?": whole(1, 5), "note?": text }],
  },
  "modifiers?": [{ id: slug, name: text, kind: text, effect: text, status: STATUS }],
  "changes?": [text],
  "sources?": [text],
  boards: [{
    id: slug, part: text, title: text, kind: text, status: STATUS, what: text, when: text,
    "today?": text, "player?": text, "length?": text, "intensity?": whole(1, 5), "modifiers?": [slug], "pictures?": [PICTURE],
    "notes?": [PAIR], "changed?": text, "source?": text,
  }],
};

const errors = [], notes = [];

function check(value, shape, where) {
  if (typeof shape === "function") {
    const problem = shape(value);
    if (problem) errors.push(`${where} ${problem}`);
  } else if (Array.isArray(shape)) {
    if (!Array.isArray(value)) errors.push(`${where} must be a list`);
    else value.forEach((v, i) => check(v, shape[0], `${where}[${v?.id ?? i}]`));
  } else if (!value || typeof value !== "object" || Array.isArray(value)) {
    errors.push(`${where} must be an object`);
  } else {
    const at = key => (where ? `${where}.${key}` : key);
    for (const [name, inner] of Object.entries(shape)) {
      const key = name.replace("?", "");
      if (key in value) check(value[key], inner, at(key));
      else if (key === name) errors.push(`${at(key)} is missing`);
    }
    for (const key of Object.keys(value)) if (!(key in shape) && !(`${key}?` in shape)) errors.push(`${at(key)} is not a field`);
  }
}

// ---------- what the shape cannot say ----------
function repeated(list, what) {
  const seen = new Set();
  for (const { id } of list) seen.has(id) ? errors.push(`${what} id "${id}" is used twice`) : seen.add(id);
  return seen;
}

function checkFile(src, where, folder) {
  if (/^([a-z]+:|\/)/i.test(src)) errors.push(`${where}: "${src}" must be a file path relative to the data file`);
  else if (!fs.existsSync(path.join(folder, src))) errors.push(`${where}: "${src}" does not exist`);
}

function checkMeaning(sb, folder) {
  const modifiers = repeated(sb.modifiers ?? [], "modifier");
  repeated(sb.boards, "board");
  if (!sb.boards.length) errors.push("boards is empty");
  if (sb.version > 1 && !sb.changes?.length) errors.push(`changes is missing: version ${sb.version} must say what changed since version ${sb.version - 1}`);
  if (sb.cover) checkFile(sb.cover.src, "cover", folder);
  if (sb.theme?.font?.src) checkFile(sb.theme.font.src, "theme.font", folder);

  const used = new Set(), parts = new Set();
  let part;
  for (const b of sb.boards) {
    const where = `board "${b.id}"`;
    if (b.part !== part && parts.has(b.part)) errors.push(`${where}: part "${b.part}" is split. Keep the boards of a part together`);
    parts.add(part = b.part);
    const differs = ["change", "fix"].includes(b.status);
    if (differs && !b.today) errors.push(`${where}: status "${b.status}" needs "today", what the game does now`);
    if (!differs && b.today) errors.push(`${where}: "today" is only for a board that is a "change" or a "fix"`);
    for (const m of b.modifiers ?? []) {
      used.add(m);
      if (!modifiers.has(m)) errors.push(`${where}: modifier "${m}" is not in the modifiers list`);
    }
    for (const p of b.pictures ?? []) {
      checkFile(p.src, where, folder);
      if (p.kind === "capture" && b.status === "new") errors.push(`${where}: "${p.src}" is marked as a capture, but the board is new, so the game cannot show it yet`);
    }
    if (!b.pictures?.length) notes.push(`${where} has no picture`);
    if (!b.player) notes.push(`${where} does not say what the player does`);
    if (["built", "fix", "change"].includes(b.status) && !b.source) notes.push(`${where} is in the game but names no source: where was it checked?`);
  }
  for (const m of modifiers) if (!used.has(m)) notes.push(`modifier "${m}" is on no board`);
}

// ---------- theme: three colors in, the rest worked out, and every pair readable ----------
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, share) => "#" + rgb(a).map((v, i) => Math.round(v * share + rgb(b)[i] * (1 - share)).toString(16).padStart(2, "0")).join("");
const light = c => rgb(c).map(v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => { const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

function themeCss(theme = {}) {
  const { ground, ink, accent } = { ...THEME, ...theme };
  const surface = mix(ink, ground, 0.07), muted = mix(ink, ground, 0.74);
  for (const [name, color] of [["ink", ink], ["accent", accent], ["ink, softened for captions,", muted]]) {
    const ratio = contrast(color, surface);
    if (ratio < 4.5) errors.push(`theme: ${name} is hard to read on the ground: contrast ${ratio.toFixed(1)}, needs 4.5`);
  }
  const vars = {
    ground, ink, accent, surface, muted, line: mix(ink, ground, 0.24), edge: mix(ink, ground, 0.55),
    "on-accent": contrast(ground, accent) > contrast(ink, accent) ? ground : ink,
  };
  // Encoded so that no family name or path can end the CSS string or the style tag.
  const css = s => s.replace(/["\\<>\n]/g, c => `\\${c.codePointAt(0).toString(16)} `);
  const { family, src } = theme.font ?? {};
  return (src ? `@font-face { font-family: "${css(family)}"; src: url("${src.split("/").map(encodeURIComponent).join("/")}"); font-display: swap }\n` : "")
    + `:root { color-scheme: ${light(ground) < 0.18 ? "dark" : "light"}; ${Object.entries(vars).map(([k, v]) => `--${k}: ${v}`).join("; ")}; --display: ${family ? `"${css(family)}", ` : ""}system-ui, sans-serif }`;
}

// ---------- where the files are, as an agent working in the project would write it ----------
function projectPath(file) {
  for (let dir = path.dirname(file); dir !== path.dirname(dir); dir = path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, ".git"))) return { project: path.basename(dir), file: path.relative(dir, file).split(path.sep).join("/") };
  }
  return { project: null, file };
}

function stop(lines) {
  console.error(lines.join("\n"));
  process.exit(1);
}

const input = process.argv[2];
if (!input?.endsWith(".json")) stop(["Usage: node build.mjs <folder>/<game>.json"]);
const dataFile = path.resolve(input), pageFile = dataFile.replace(/\.json$/, ".html");
let sb;
try { sb = JSON.parse(fs.readFileSync(dataFile, "utf8")); } catch (e) { stop([`${input}: ${e.message}`]); }

check(sb, SHAPE, "");
if (!errors.length) checkMeaning(sb, path.dirname(dataFile));
const css = errors.length ? "" : themeCss(sb.theme);
if (errors.length) stop([`${input}: ${errors.length} error(s), nothing written`, ...errors.map(e => `  - ${e}`)]);

const data = { ...sb, files: { ...projectPath(dataFile), page: path.basename(pageFile) } };
const esc = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const fill = { TITLE: esc(sb.title), THEME: css, DATA: JSON.stringify(data, null, 1).replace(/</g, "\\u003c") };
fs.writeFileSync(pageFile, fs.readFileSync(TEMPLATE, "utf8").replace(/\{\{(TITLE|THEME|DATA)\}\}/g, (_, key) => fill[key]));

const tally = key => Object.entries(sb.boards.reduce((n, b) => ({ ...n, [b[key]]: (n[b[key]] ?? 0) + 1 }), {})).map(([k, n]) => `${n} ${k}`).join(", ");
console.log(`${path.relative(process.cwd(), pageFile)}: version ${sb.version}, ${sb.boards.length} boards\n  kind: ${tally("kind")}\n  status: ${tally("status")}`);
if (notes.length) console.log([`${notes.length} note(s):`, ...notes.map(n => `  - ${n}`)].join("\n"));
