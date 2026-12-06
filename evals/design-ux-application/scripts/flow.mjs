#!/usr/bin/env node
/*
 * flow.mjs: load a page in headless Chrome, run one of the flows in ./flows/ inside it, and print what it saw as JSON.
 *
 * Usage: node flow.mjs <file-or-url> <flow-name>
 *
 * A flow is a script that uses the page the way a person would (click, type, wait) and returns facts.
 * Native alert() and confirm() dialogs are accepted and reported, since they would otherwise block the page.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, toUrl } from './cdp.mjs';

const [target, name] = process.argv.slice(2);
if (!target || !name) { console.error('Usage: node flow.mjs <file-or-url> <flow-name>'); process.exit(2); }
const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'flows', `${name}.js`), 'utf8');

const chrome = await launch();
try {
  const page = await chrome.open(toUrl(target));
  let result;
  try { result = await page.evaluate(source); } catch (e) { result = { error: String(e.message).split('\n')[0] }; }
  console.log(JSON.stringify({ ...result, nativeDialogs: page.dialogs, consoleErrors: page.errors }, null, 2));
  await page.close();
} finally {
  await chrome.close();
}
