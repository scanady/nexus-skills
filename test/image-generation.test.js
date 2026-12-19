const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

// Run the actual command from outside an isolated skill, without credentials or paid calls.
const transport = `
  import fs from 'node:fs';
  import timers from 'node:timers/promises';
  import { syncBuiltinESMExports } from 'node:module';
  timers.setTimeout = async () => {};
  syncBuiltinESMExports();
  const responses = JSON.parse(process.env.RESPONSES);
  globalThis.fetch = async (url, options) => {
    fs.appendFileSync('requests', JSON.stringify({url, headers: options.headers, body: options.body}) + '\\n');
    const reply = responses.shift();
    if (!reply) throw new Error('Unexpected request');
    return Response.json(reply.json || {}, { status: reply.status || 200 });
  };
`;
const preload = 'data:text/javascript,' + encodeURIComponent(transport);
const png = Buffer.from('89504e470d0a1a0a', 'hex');
const image = bytes => ({ json: { candidates: [{ content: { parts: [
  { thought: true, inlineData: { data: 'YWJj' } }, { text: 'Here is the image' },
  { inlineData: { mimeType: 'image/jpeg', data: bytes.toString('base64') } },
] } }] } });
const model = version => ({ name: `models/gemini-nano-banana-${version}`, supportedGenerationMethods: ['generateContent'] });

function run(t, responses, args = [], skill = 'design-visual-image-generator') {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'image-cli-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  fs.cpSync(path.join(__dirname, '..', 'skills', skill, 'scripts'), path.join(cwd, 'skill/scripts'), { recursive: true });
  fs.writeFileSync(path.join(cwd, 'skill/.env'), 'GOOGLE_AI_STUDIO_API_KEY="test-only"\n');
  fs.writeFileSync(path.join(cwd, 'prompt.txt'), '  Snow\n"café"  ');
  const result = spawnSync(process.execPath, [
    '--import', preload, 'skill/scripts/generate.mjs', '--prompt-file', 'prompt.txt', '--output', 'art/result.jpg', ...args,
  ], { cwd, encoding: 'utf8', env: { RESPONSES: JSON.stringify(responses) } });
  const log = path.join(cwd, 'requests');
  const requests = fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim().split('\n').map(JSON.parse) : [];
  return { ...result, requests, cwd };
}

for (const skill of ['design-visual-image-generator', 'design-product-overview-builder', 'agents-design-visual-identity']) {
  test(`${skill}: newest compatible stable model across pages, actual image format`, t => {
    const result = run(t, [
      { json: { models: [model('4.9'), model('5-preview'), model('6:batch')], nextPageToken: 'page 2' } },
      { json: { models: [model('4.10'), { ...model('7'), supportedGenerationMethods: ['embedContent'] }] } },
      image(png),
    ], [], skill);
    assert.equal(result.status, 0, result.stderr);
    const [, page, post] = result.requests;
    assert.equal(new URL(page.url).searchParams.get('pageToken'), 'page 2');
    assert.match(post.url, /\/gemini-nano-banana-4\.10:generateContent$/);
    assert.equal(post.headers['x-goog-api-key'], 'test-only');
    assert.equal(JSON.parse(post.body).contents[0].parts[0].text, 'Snow\n"café"');
    assert.match(result.stdout, /gemini-nano-banana-4\.10/);
    assert.deepEqual(fs.readFileSync(path.join(result.cwd, 'art/result.png')), png);
  });
}

test('catalog unavailable: retry throttling on the same model, switch only on 404', t => {
  const webp = Buffer.from('RIFF0000WEBP');
  const result = run(t, [{ status: 503 }, { status: 429 }, { status: 404 }, image(webp)]);
  assert.equal(result.status, 0, result.stderr);
  const [, first, retry, fallback] = result.requests;
  assert.equal(retry.url, first.url);
  assert.notEqual(fallback.url, first.url);
  assert.deepEqual(fs.readFileSync(path.join(result.cwd, 'art/result.webp')), webp);
});

test('pinned model skips discovery and permission failures never trigger another charge', t => {
  const result = run(t, [{ status: 403, json: { error: { message: 'model access denied' } } }], ['--model', 'custom']);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /403/);
  assert.equal(result.requests.length, 1);
  assert.match(result.requests[0].url, /\/custom:generateContent$/);
});

test('blocked prompts and unknown bytes never produce bogus PNG files', t => {
  for (const response of [{ json: { promptFeedback: { blockReason: 'SAFETY' } } }, image(Buffer.from('not an image'))]) {
    const result = run(t, [response], ['--model', 'custom']);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /SAFETY|unsupported image format/);
    assert.deepEqual(fs.readdirSync(path.join(result.cwd, 'art')), []);
  }
});
