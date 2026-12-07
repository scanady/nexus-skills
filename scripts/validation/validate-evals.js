/*
 * validate-evals.js
 *
 * Static checks on the eval suites in evals/<suite>/: evals.json (fields, fixtures, and every fact an assertion
 * script reads must be one the harness produces for that eval) and, when present, calibration.json (the
 * reference outputs `harness.py <suite> calibrate` grades). Catches at validate time what would otherwise
 * surface during grading as "script could not evaluate".
 */

const fs = require('fs');
const path = require('path');

const EVALS_DIR = path.join(__dirname, '..', '..', 'evals');
const SKILLS_DIR = path.join(__dirname, '..', '..', 'skills');
const CONFIGS = new Set(['with_skill', 'old_skill', 'without_skill']);
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// Facts every run gets (cmd_mechanical and facts_for in evals/scripts/harness.py).
const BASE_FACTS = ['response_exists', 'response_words', 'response_lines', 'all_markdown_words', 'template_leaks', 'stray_files', 'trace'];
const STATIC_FIELDS = ['exists', 'error', 'price_in_text', 'text_words', 'noindex', 'labels', 'fields'];
const TEXT_FIELDS = ['exists', 'words', 'missing'];

function readJson(file, errors) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    errors.push(`${path.relative(EVALS_DIR, file)}: ${e.message}`);
    return null;
  }
}

function fixtureOf(cfg, ev) {
  if (!ev.fixture) return null;
  return (cfg.fixtures || {})[ev.fixture] || { kind: 'files' };
}

/*
 * The facts a task eval's run produces, as a map from top-level key to the allowed keys at each deeper level
 * (null at a level means any key). Mirrors cmd_mechanical in evals/scripts/harness.py.
 */
function factShape(cfg, ev) {
  const shape = new Map(BASE_FACTS.map(k => [k, []]));
  const add = (key, ...levels) => shape.set(key, levels);
  const m = ev.measure || {};
  const fx = fixtureOf(cfg, ev);
  const views = (cfg.probe?.views || []).map(v => v.key);
  const summary = Object.keys(cfg.probe?.summary || {});
  if (fx && fx.kind !== 'url') {
    ['changed_files', 'audit_file_created', 'added_lines', ...Object.keys(cfg.diff_facts || {})].forEach(k => add(k));
  }
  if (m.built) ['prototype_exists', 'prototype_bytes', 'external_urls'].forEach(k => add(k));
  const targets = m.probe || (m.built ? [m.built] : []);
  if (targets.length) {
    add('probes', targets, views, summary);
    add('probe', views, summary);
  }
  if (m.compare) {
    add('probes_before', m.compare, views, summary);
    add('probe_before', views, summary);
    ['links_lost', 'headings_before', 'headings_after', 'text_chars_before', 'text_chars_after'].forEach(k => add(k));
  }
  for (const fl of m.flows || []) add(fl.key || 'flow', null);
  if (m.static) add('static', m.static, STATIC_FIELDS);
  if (m.shots) add('shots', Object.keys(m.shots));
  if (m.text) {
    const fields = [...TEXT_FIELDS, ...Object.keys(cfg.text_patterns || {}), ...(cfg.text_scanner ? ['scan'] : [])];
    add('text', Object.keys(m.text), fields);
  }
  return shape;
}

/* Every chain of subscripts on `f` in a script: f['a']['b'][x] gives ['a', 'b', null]. */
function factChains(script) {
  const chains = [];
  for (const match of script.matchAll(/\bf((?:\[\s*(?:'[^']*'|"[^"]*"|[A-Za-z_]\w*)\s*\])+)/g)) {
    const keys = [...match[1].matchAll(/\[\s*(?:'([^']*)'|"([^"]*)"|[A-Za-z_]\w*)\s*\]/g)].map(k => k[1] ?? k[2] ?? null);
    chains.push(keys);
  }
  return chains;
}

function checkChain(shape, keys) {
  const [top, ...rest] = keys;
  if (top === null) return null;
  if (!shape.has(top)) return `reads f['${top}'], which this eval's runs never produce`;
  const levels = shape.get(top);
  for (let i = 0; i < rest.length && i < levels.length; i++) {
    const allowed = levels[i];
    if (allowed && rest[i] !== null && !allowed.includes(rest[i])) {
      return `reads f['${top}']…['${rest[i]}'], but only ${allowed.map(a => `'${a}'`).join(', ') || 'nothing'} exists at that level`;
    }
  }
  return null;
}

function validateTaskEval(cfg, ev, suiteDir, where, errors) {
  for (const field of ['prompt', 'expected_output']) {
    if (typeof ev[field] !== 'string' || !ev[field].trim()) errors.push(`${where}: \`${field}\` is missing or empty`);
  }
  if (!Array.isArray(ev.assertions) || ev.assertions.length === 0) {
    errors.push(`${where}: has no assertions`);
    return;
  }
  const fx = fixtureOf(cfg, ev);
  if (fx && fx.kind === 'files' && !fs.existsSync(path.join(suiteDir, 'files', ev.fixture))) {
    errors.push(`${where}: fixture "${ev.fixture}" has no folder files/${ev.fixture}/ and no entry in \`fixtures\``);
  }
  const shape = factShape(cfg, ev);
  const seen = new Set();
  ev.assertions.forEach((a, i) => {
    const at = `${where} a${i + 1}`;
    if (typeof a.text !== 'string' || !a.text.trim()) errors.push(`${at}: \`text\` is missing or empty`);
    else if (seen.has(a.text)) errors.push(`${at}: duplicates an earlier assertion`);
    else seen.add(a.text);
    if (typeof a.kind !== 'string' || !a.kind) errors.push(`${at}: \`kind\` is missing`);
    if ('script' in a) {
      if (typeof a.script !== 'string' || !a.script.trim()) {
        errors.push(`${at}: \`script\` must be a non-empty expression`);
        return;
      }
      const chains = factChains(a.script);
      if (chains.length === 0) errors.push(`${at}: \`script\` reads no fact from f`);
      for (const chain of chains) {
        const problem = checkChain(shape, chain);
        if (problem) errors.push(`${at}: script ${problem}`);
      }
    }
  });
}

/* The file a reference edit starts from: the base reference's copy, else the untouched fixture. */
function editSource(cfg, ev, suiteDir, baseDir, file) {
  const own = path.join(baseDir, file);
  if (fs.existsSync(own)) return own;
  const prefix = `${cfg.project_dir}/`;
  const fx = fixtureOf(cfg, ev);
  if (fx && fx.kind === 'files' && file.startsWith(prefix)) {
    const original = path.join(suiteDir, 'files', ev.fixture, file.slice(prefix.length));
    if (fs.existsSync(original)) return original;
  }
  return null;
}

function validateCalibration(cfg, suite, suiteDir, tasks, keys, errors, warnings) {
  const file = path.join(suiteDir, 'calibration.json');
  const refsDir = path.join(suiteDir, 'calibration');
  if (!fs.existsSync(file)) {
    if (fs.existsSync(refsDir)) errors.push(`${suite}: calibration/ exists but calibration.json does not`);
    return;
  }
  const cal = readJson(file, errors);
  if (!cal) return;
  for (const [slug, refs] of Object.entries(cal)) {
    const where = `${suite}/calibration.json ${slug}`;
    const ev = tasks.get(slug);
    if (!ev) {
      errors.push(`${where}: no task eval has this slug`);
      continue;
    }
    if (!Array.isArray(refs) || refs.length === 0) {
      errors.push(`${where}: must list at least one reference`);
      continue;
    }
    const ids = new Set(ev.assertions.map((_, i) => `a${i + 1}`));
    const byName = new Map();
    const failed = new Set();
    for (const ref of refs) {
      const at = `${where} ${ref.name}`;
      if (typeof ref.name !== 'string' || !SLUG.test(ref.name)) errors.push(`${where}: reference name "${ref.name}" is not kebab-case`);
      else if (byName.has(ref.name)) errors.push(`${at}: duplicate reference name`);
      byName.set(ref.name, ref);
      if (!Array.isArray(ref.fail)) errors.push(`${at}: \`fail\` must be a list of assertion ids (empty for a known-good output)`);
      for (const id of ref.fail || []) {
        if (!ids.has(id)) errors.push(`${at}: \`fail\` names ${id}, which this eval does not have`);
        failed.add(id);
      }
      if (ref.planted !== undefined) {
        const key = keys[ev.fixture];
        if (!key) errors.push(`${at}: \`planted\` given, but the answer key has no entry for fixture "${ev.fixture}"`);
        else {
          const known = new Set([...(key.critical_defects || []), ...(key.moderate_defects || [])].map(d => d.id));
          for (const id of ref.planted) if (!known.has(id)) errors.push(`${at}: \`planted\` names ${id}, which is not in the answer key`);
        }
      }
    }
    if (!refs.some(r => Array.isArray(r.fail) && r.fail.length === 0)) errors.push(`${where}: no known-good reference (one with an empty \`fail\`)`);
    for (const ref of refs) {
      const at = `${where} ${ref.name}`;
      if (ref.base !== undefined) {
        const base = byName.get(ref.base);
        if (!base) { errors.push(`${at}: base "${ref.base}" is not a reference of this eval`); continue; }
        if (base.base !== undefined) { errors.push(`${at}: base "${ref.base}" is itself built from a base`); continue; }
      }
      const baseDir = path.join(refsDir, slug, ref.base ?? ref.name);
      if (!fs.existsSync(baseDir)) { errors.push(`${at}: calibration/${slug}/${ref.base ?? ref.name}/ does not exist`); continue; }
      if (ref.base === undefined && ref.edits) errors.push(`${at}: \`edits\` needs a \`base\``);
      const texts = new Map();
      for (const e of ref.edits || []) {
        if ('content' in e) { texts.set(e.file, e.content); continue; }
        if (!texts.has(e.file)) {
          const source = editSource(cfg, ev, suiteDir, baseDir, e.file);
          if (!source) { errors.push(`${at}: edits ${e.file}, which neither the base nor the fixture has`); continue; }
          texts.set(e.file, fs.readFileSync(source, 'utf8'));
        }
        const text = texts.get(e.file);
        const count = typeof e.find === 'string' && e.find ? text.split(e.find).length - 1 : 0;
        if (count !== 1) { errors.push(`${at}: \`find\` must occur exactly once in ${e.file}, found ${count}: ${JSON.stringify(String(e.find).slice(0, 60))}`); continue; }
        texts.set(e.file, text.replace(e.find, () => e.replace));
      }
    }
    for (const id of ids) {
      if (!failed.has(id)) warnings.push(`${where}: ${id} has no known-bad reference, so nothing shows it can fail`);
    }
  }
  if (fs.existsSync(refsDir)) {
    for (const slug of fs.readdirSync(refsDir)) {
      for (const name of fs.readdirSync(path.join(refsDir, slug))) {
        if (!(cal[slug] || []).some(r => r.name === name && r.base === undefined)) {
          errors.push(`${suite}: calibration/${slug}/${name}/ is not a reference in calibration.json`);
        }
      }
    }
  }
}

function validateSuite(suite) {
  const errors = [];
  const warnings = [];
  const suiteDir = path.join(EVALS_DIR, suite);
  const file = path.join(suiteDir, 'evals.json');
  if (!fs.existsSync(file)) return { errors, warnings };
  const cfg = readJson(file, errors);
  if (!cfg) return { errors, warnings };
  if (!fs.existsSync(path.join(SKILLS_DIR, suite))) errors.push(`${suite}: no skill at skills/${suite}/`);
  for (const key of ['answer_key', 'text_scanner']) {
    if (cfg[key] && !fs.existsSync(path.join(suiteDir, cfg[key]))) errors.push(`${suite}: ${key} ${cfg[key]} does not exist`);
  }
  if ('judges' in cfg && (!Array.isArray(cfg.judges) || cfg.judges.length === 0 || cfg.judges.some(m => typeof m !== 'string' || !m.trim()))) {
    errors.push(`${suite}: \`judges\` must be a non-empty list of model names`);
  }
  const runs = Object.entries(cfg.runs || {});
  if (runs.length !== 2 || runs.some(([c, n]) => !CONFIGS.has(c) || !Number.isInteger(n) || n < 1)) {
    errors.push(`${suite}: \`runs\` must name two of with_skill, old_skill, without_skill, each with a run count of at least 1`);
  }
  if (!Array.isArray(cfg.evals) || cfg.evals.length === 0) {
    errors.push(`${suite}: \`evals\` is missing or empty`);
    return { errors, warnings };
  }
  const ids = new Set();
  const slugs = new Set();
  const tasks = new Map();
  for (const ev of cfg.evals) {
    const where = `${suite} ${ev.slug ?? `#${ev.id}`}`;
    if (!Number.isInteger(ev.id) || ids.has(ev.id)) errors.push(`${where}: \`id\` must be a unique integer`);
    ids.add(ev.id);
    if (typeof ev.slug !== 'string' || !SLUG.test(ev.slug)) errors.push(`${where}: \`slug\` must be kebab-case`);
    else if (slugs.has(ev.slug)) errors.push(`${where}: duplicate slug`);
    slugs.add(ev.slug);
    if (ev.type === 'task') {
      tasks.set(ev.slug, ev);
      validateTaskEval(cfg, ev, suiteDir, where, errors);
    } else if (ev.type === 'routing') {
      if (typeof ev.prompt !== 'string' || typeof ev.should_trigger !== 'boolean') errors.push(`${where}: a routing eval needs \`prompt\` and a boolean \`should_trigger\``);
    } else {
      errors.push(`${where}: \`type\` must be task or routing`);
    }
  }
  const keyFile = path.join(suiteDir, cfg.answer_key || 'planted-defects.json');
  const keys = fs.existsSync(keyFile) ? readJson(keyFile, errors) || {} : {};
  validateCalibration(cfg, suite, suiteDir, tasks, keys, errors, warnings);
  return { errors, warnings };
}

/* Every suite with an evals.json, or only the named ones. */
function validateEvals(only) {
  const suites = fs.readdirSync(EVALS_DIR).filter(s => fs.existsSync(path.join(EVALS_DIR, s, 'evals.json')));
  const target = only && only.length ? suites.filter(s => only.includes(s)) : suites;
  const errors = [];
  const warnings = [];
  for (const suite of target) {
    const r = validateSuite(suite);
    errors.push(...r.errors);
    warnings.push(...r.warnings);
  }
  return { suites: target.length, errors, warnings };
}

module.exports = { validateEvals, validateSuite, factChains };
