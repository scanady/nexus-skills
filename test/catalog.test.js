const test = require('node:test');
const assert = require('node:assert/strict');

const {
  classifyComplexity,
  classifyPattern,
  resolveSkillPlugins,
  computeAvg,
  pyRound2,
  deriveSecurityRisk,
  deriveCoreCapabilities,
  deepEqual
} = require('../scripts/catalog/rebuild-catalog');

const fs = require('fs');
const os = require('os');
const path = require('path');

const {
  parseYamlFrontmatter,
  parseScalar,
  frontmatterBool,
  estimateTokens,
  scanSkill
} = require('../scripts/catalog/scan-skills');

// ── rebuild-catalog ─────────────────────────────────────────────────────────

test('deriveCoreCapabilities falls back to the frontmatter description', () => {
  const frontmatter = { description: 'Ultra-compressed communication mode.' };

  assert.equal(deriveCoreCapabilities(frontmatter, '>-.'), frontmatter.description);
  assert.equal(deriveCoreCapabilities(frontmatter, '>.'), frontmatter.description);
  assert.equal(deriveCoreCapabilities(frontmatter, 'Not evaluated'), frontmatter.description);
  assert.equal(deriveCoreCapabilities(frontmatter, 'Real capability text'), 'Real capability text');
});

test('deriveCoreCapabilities keeps the existing value when there is no description', () => {
  assert.equal(deriveCoreCapabilities(null, 'Existing'), 'Existing');
  assert.equal(deriveCoreCapabilities({}, ''), '');
});

test('deriveCoreCapabilities treats an all-filler string as a placeholder', () => {
  const frontmatter = { description: 'Real description.' };
  assert.equal(deriveCoreCapabilities(frontmatter, '  >- . '), frontmatter.description);
});

test('classifyComplexity and classifyPattern bucket on the documented thresholds', () => {
  assert.equal(classifyComplexity(0), 'compact');
  assert.equal(classifyComplexity(1499), 'compact');
  assert.equal(classifyComplexity(1500), 'detailed');
  assert.equal(classifyComplexity(3000), 'detailed');
  assert.equal(classifyComplexity(3001), 'comprehensive');

  assert.equal(classifyPattern(false, false), 'A');
  assert.equal(classifyPattern(true, false), 'B');
  assert.equal(classifyPattern(true, true), 'C');
  assert.equal(classifyPattern(false, true), 'C');
});

test('deriveSecurityRisk escalates with the number of findings', () => {
  const none = deriveSecurityRisk({ external_indicators: {} }, null);
  assert.equal(none.rating, 'low');
  assert.deepEqual(none.findings, []);

  const two = deriveSecurityRisk(
    { external_indicators: { credential_refs: true, network_calls: true } }, null);
  assert.equal(two.rating, 'medium');
  assert.equal(two.findings.length, 2);

  const three = deriveSecurityRisk({
    external_indicators: {
      credential_refs: true, network_calls: true, exec_patterns: true, install_commands: true
    }
  }, null);
  assert.equal(three.rating, 'high');
  assert.equal(three.findings.length, 4);
});

test('deriveSecurityRisk keeps unrelated fields from the existing block', () => {
  const updated = deriveSecurityRisk({ external_indicators: {} }, { sub_scores: { bias: 5 } });
  assert.deepEqual(updated.sub_scores, { bias: 5 });
});

test('resolveSkillPlugins matches exact names and prefix globs, sorted', () => {
  const plugins = {
    tech: { skills: ['tech-*'] },
    data: { skills: ['tech-dev-git-commit'] },
    ops: { skills: ['ops-runbook'] }
  };
  assert.deepEqual(resolveSkillPlugins('tech-dev-git-commit', plugins), ['data', 'tech']);
  assert.deepEqual(resolveSkillPlugins('tech-other', plugins), ['tech']);
  assert.deepEqual(resolveSkillPlugins('unclaimed', plugins), []);
});

test('computeAvg ignores skills whose score is missing or not a number', () => {
  const skills = [
    { evaluation: { usage_value: { score: 4 } } },
    { evaluation: { usage_value: { score: 3 } } },
    { evaluation: { usage_value: {} } },
    { evaluation: {} },
    { evaluation: { usage_value: 'nope' } }
  ];
  assert.equal(computeAvg(skills, ['usage_value', 'score']), 3.5);
  assert.equal(computeAvg([], ['usage_value', 'score']), 0.0);
});

// Python's round() is half-to-even, so a JS Math.round port would drift.
test('pyRound2 rounds half to even, matching Python', () => {
  assert.equal(pyRound2(3.14159), 3.14);
  // 2.235 is stored just *below* 2.235, so Python rounds it down.
  assert.equal(pyRound2(2.235), 2.23);
  assert.equal(pyRound2(0.125), 0.12);   // exact tie, down to even
  assert.equal(pyRound2(0.135), 0.14);   // not a tie: stored just above
  assert.equal(pyRound2(0.375), 0.38);   // exact tie, up to even
  assert.equal(pyRound2(-2.675), -2.67);
  assert.equal(pyRound2(0), 0);
});

test('deepEqual compares nested structures by value', () => {
  assert.ok(deepEqual({ a: [1, { b: null }] }, { a: [1, { b: null }] }));
  assert.ok(!deepEqual({ a: 1 }, { a: 1, b: 2 }));
  assert.ok(!deepEqual({ a: 1 }, { a: '1' }));
  assert.ok(!deepEqual([1, 2], [2, 1]));
});

// ── scan-skills ─────────────────────────────────────────────────────────────

test('parseYamlFrontmatter reads keys, quotes, and one level of nesting', () => {
  const frontmatter = parseYamlFrontmatter([
    '---',
    'name: demo-skill',
    "description: 'Quoted value'",
    '# a comment',
    'metadata:',
    '  version: 1.2.0',
    '  role: "author"',
    '---',
    '# Body'
  ].join('\n'));

  assert.equal(frontmatter.name, 'demo-skill');
  assert.equal(frontmatter.description, 'Quoted value');
  assert.deepEqual(frontmatter.metadata, { version: '1.2.0', role: 'author' });
});

test('parseYamlFrontmatter returns null without a leading delimiter or a closing one', () => {
  assert.equal(parseYamlFrontmatter('# No frontmatter'), null);
  assert.equal(parseYamlFrontmatter('---\nname: x\n'), null);
});

test('frontmatterBool reads the string booleans the parser produces', () => {
  assert.equal(frontmatterBool({ 'disable-model-invocation': 'true' }, 'disable-model-invocation'), true);
  assert.equal(frontmatterBool({ 'disable-model-invocation': 'TRUE' }, 'disable-model-invocation'), true);
  assert.equal(frontmatterBool({ 'disable-model-invocation': 'false' }, 'disable-model-invocation'), false);
  assert.equal(frontmatterBool({}, 'disable-model-invocation'), false);
  assert.equal(frontmatterBool(null, 'disable-model-invocation'), false);
  // An empty nested map is falsy in Python; a populated one is truthy.
  assert.equal(frontmatterBool({ k: {} }, 'k'), false);
  assert.equal(frontmatterBool({ k: { a: 1 } }, 'k'), true);
});

test('parseScalar unescapes single- and double-quoted YAML scalars', () => {
  assert.equal(parseScalar("'a website''s plumbing'"), "a website's plumbing");
  assert.equal(parseScalar('"say \\"hi\\" \\\\ there"'), 'say "hi" \\ there');
  assert.equal(parseScalar("plain what's"), "plain what's");
  assert.equal(parseScalar('ends with a quote"'), 'ends with a quote"');
});

test('parseYamlFrontmatter reads folded and literal block scalars, top-level and nested', () => {
  const frontmatter = parseYamlFrontmatter([
    '---',
    'description: >-',
    '  First line',
    '  continues here.',
    '',
    '  New paragraph.',
    'metadata:',
    '  triggers: >',
    '    a, b,',
    '    c',
    '  examples: |',
    '    one',
    '    two',
    '  role: x',
    '---'
  ].join('\n'));

  assert.equal(frontmatter.description, 'First line continues here.\nNew paragraph.');
  assert.deepEqual(frontmatter.metadata, { triggers: 'a, b, c', examples: 'one\ntwo', role: 'x' });
});

test('estimateTokens counts characters / 4 over SKILL.md, references and scripts only', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'scan-'));
  try {
    fs.writeFileSync(path.join(dir, 'SKILL.md'), 'x'.repeat(400));
    fs.mkdirSync(path.join(dir, 'references'));
    fs.writeFileSync(path.join(dir, 'references', 'r.md'), 'x'.repeat(800));
    fs.mkdirSync(path.join(dir, 'assets'));
    fs.writeFileSync(path.join(dir, 'assets', 'big.md'), 'x'.repeat(4000));
    assert.deepEqual(estimateTokens(dir), { total: 300, skillMd: 100 });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('scanSkill ignores git-ignored files and empty folders, as a clean checkout would', () => {
  const { execFileSync } = require('child_process');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'scan-git-'));
  try {
    execFileSync('git', ['init', '-q'], { cwd: dir });
    const skill = path.join(dir, 'demo');
    fs.mkdirSync(path.join(skill, 'references'), { recursive: true });
    fs.mkdirSync(path.join(skill, 'scripts'));
    fs.writeFileSync(path.join(skill, 'SKILL.md'), '---\nname: demo\n---\n' + 'x'.repeat(381));
    fs.writeFileSync(path.join(skill, 'scripts', 'run.py'), 'y'.repeat(400));
    fs.writeFileSync(path.join(skill, 'scripts', 'local.log'), 'z'.repeat(4000));
    fs.writeFileSync(path.join(dir, '.gitignore'), '*.log\n');

    const { structure } = scanSkill(path.join(skill, 'SKILL.md'), dir);
    assert.equal(structure.has_references, false);
    assert.equal(structure.has_scripts, true);
    assert.equal(structure.file_count, 2);
    assert.equal(structure.estimated_tokens, 200);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
