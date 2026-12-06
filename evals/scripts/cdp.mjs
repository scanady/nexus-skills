/*
 * cdp.mjs: the smallest headless-Chrome driver the eval scripts need. No dependencies.
 * Needs Node 22+ (global WebSocket) and Chrome. Set CHROME to the binary if it is not `google-chrome`.
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const sleep = ms => new Promise(r => setTimeout(r, ms));

// A local path, with an optional ?query, or any URL.
export const toUrl = target => {
  if (/^[a-z]+:\/\//.test(target)) return target;
  const [path, query] = target.split('?');
  return pathToFileURL(resolve(path)).href + (query ? `?${query}` : '');
};

export async function launch() {
  const profile = mkdtempSync(join(tmpdir(), 'ux-probe-'));
  const chrome = spawn(process.env.CHROME || 'google-chrome', [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--disable-gpu', '--no-sandbox', 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((ok, fail) => {
    let err = '';
    chrome.stderr.on('data', d => { err += d; const m = err.match(/DevTools listening on (ws:\/\/\S+)/); if (m) ok(m[1]); });
    chrome.on('exit', code => fail(new Error(`Chrome exited (${code}): ${err}`)));
    setTimeout(() => fail(new Error('Chrome did not start')), 15000);
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
  let nextId = 0;
  const pending = new Map(), listeners = new Set();
  ws.onmessage = e => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) { const { ok, fail } = pending.get(msg.id); pending.delete(msg.id); msg.error ? fail(new Error(msg.error.message)) : ok(msg.result); }
    else listeners.forEach(fn => fn(msg));
  };
  const send = (method, params = {}, sessionId) => new Promise((ok, fail) => { const id = ++nextId; pending.set(id, { ok, fail }); ws.send(JSON.stringify({ id, method, params, sessionId })); });

  // One page in its own browser context, so stored themes and data never carry over between pages.
  async function open(url, { width = 1440, height = 900, scheme = 'light', settle = 2500 } = {}) {
    const { browserContextId } = await send('Target.createBrowserContext');
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const errors = [], dialogs = [];
    const listen = msg => {
      if (msg.sessionId !== sessionId) return;
      if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description?.split('\n')[0] || msg.params.exceptionDetails.text);
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push(msg.params.args.map(a => a.value ?? a.description ?? '').join(' '));
      // alert(), confirm() and prompt() would block the page: record them and accept.
      if (msg.method === 'Page.javascriptDialogOpening') { dialogs.push({ type: msg.params.type, message: msg.params.message }); send('Page.handleJavaScriptDialog', { accept: true }, sessionId).catch(() => {}); }
    };
    listeners.add(listen);
    await send('Page.enable', {}, sessionId);
    await send('Runtime.enable', {}, sessionId);
    // A narrow window, not a mobile device: a mobile device widens its layout to fit overflowing content, which hides sideways scroll.
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }, sessionId);
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] }, sessionId);
    await send('Page.navigate', { url }, sessionId);
    await sleep(settle);
    return {
      errors, dialogs,
      // Evaluate an expression in the page and return its JSON-serialisable value. Promises are awaited.
      async evaluate(expression) {
        const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId);
        if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
        return result.value;
      },
      async close() { listeners.delete(listen); await send('Target.disposeBrowserContext', { browserContextId }); },
    };
  }

  async function close() {
    ws.close();
    chrome.kill();
    await sleep(200);
    rmSync(profile, { recursive: true, force: true });
  }
  return { open, close };
}
