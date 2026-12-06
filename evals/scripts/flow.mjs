#!/usr/bin/env node
/*
 * flow.mjs: load a page in headless Chrome, run one of a suite's flows inside it, and print what it saw as JSON.
 *
 * Usage: node flow.mjs <suite> <file-or-url> <flow-name>
 *
 * A flow is evals/<suite>/scripts/flows/<flow-name>.js. It uses the page the way a person would (click, type,
 * wait) and returns facts. If <flow-name>.after.js exists it runs next, on whatever page the first one left
 * (a submit that navigates), and its facts are added under `after`. The first script must then return before
 * the navigation happens (click, then return). Native alert() and confirm() dialogs are accepted and reported,
 * since they would otherwise block the page.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep, toUrl } from './cdp.mjs';

const [suite, target, name] = process.argv.slice(2);
if (!suite || !target || !name) { console.error('Usage: node flow.mjs <suite> <file-or-url> <flow-name>'); process.exit(2); }
const flows = join(dirname(fileURLToPath(import.meta.url)), '..', suite, 'scripts', 'flows');
const source = readFileSync(join(flows, `${name}.js`), 'utf8');
const afterFile = join(flows, `${name}.after.js`);

const chrome = await launch();
try {
  const page = await chrome.open(toUrl(target));
  const run = async src => { try { return await page.evaluate(src); } catch (e) { return { error: String(e.message).split('\n')[0] }; } };
  const result = await run(source);
  if (existsSync(afterFile)) {
    await sleep(1500);
    result.after = await run(readFileSync(afterFile, 'utf8'));
  }
  console.log(JSON.stringify({ ...result, nativeDialogs: page.dialogs, consoleErrors: page.errors }, null, 2));
  await page.close();
} finally {
  await chrome.close();
}
