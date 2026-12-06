#!/usr/bin/env node
/*
 * probe.mjs: run a suite's skill probe on a page in headless Chrome and print the readings as JSON.
 *
 * Usage: node probe.mjs <suite> <file-or-url> [--settle <ms>]
 *
 * <suite> is a directory name under evals/ (and under skills/). Its evals.json has a `probe` block:
 *   script  the probe's path inside the skill folder
 *   global  the global the probe defines; its run() is called
 *   views   [{ key, width, height, scheme }], one reading each
 * Each reading is the probe's run() plus an inventory of the page (link targets, button names, headings,
 * amount of text) and any console errors and uncaught exceptions.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, toUrl } from './cdp.mjs';

const args = process.argv.slice(2);
const [suite, target] = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--settle');
if (!suite || !target) { console.error('Usage: node probe.mjs <suite> <file-or-url> [--settle <ms>]'); process.exit(2); }
const settle = Number(args[args.indexOf('--settle') + 1]) || 2500;
const url = toUrl(target);
const repo = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const { probe } = JSON.parse(readFileSync(join(repo, 'evals', suite, 'evals.json'), 'utf8'));
const probeSource = readFileSync(join(repo, 'skills', suite, probe.script), 'utf8');

// What is on the page, so a redesign can be compared with what it replaced.
const inventory = () => {
  const clean = el => (el.getAttribute('aria-label') || el.innerText || el.textContent || el.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
  return {
    links: [...new Set([...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')))],
    buttons: [...new Set([...document.querySelectorAll('button,[role=button],input[type=submit],input[type=button]')].map(clean))],
    headings: [...document.querySelectorAll('h1,h2,h3,h4')].map(clean),
    textChars: (document.body.innerText || '').length,
  };
};

const chrome = await launch();
async function read({ width, height, scheme }) {
  const page = await chrome.open(url, { width, height, scheme, settle });
  await page.evaluate(probeSource);
  const result = JSON.parse(await page.evaluate(`JSON.stringify({ ...${probe.global}.run(), inventory: (${inventory})() })`));
  await page.close();
  return { ...result, consoleErrors: page.errors };
}

try {
  const out = { url };
  for (const view of probe.views) out[view.key] = await read(view);
  console.log(JSON.stringify(out, null, 2));
} finally {
  await chrome.close();
}
