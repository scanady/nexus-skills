#!/usr/bin/env node
/*
 * probe.mjs: run the skill's scripts/page-probe.js on a page in headless Chrome and print the result as JSON.
 *
 * Usage: node probe.mjs <file-or-url> [--settle <ms>]
 *
 * Reads the page at 1440x900 in light, 1440x900 in dark, and 390x844 in light. For each it records
 * uxProbe.run(), an inventory of the page (link targets, button names, headings, amount of text), and
 * any console errors and uncaught exceptions.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, toUrl } from './cdp.mjs';

const args = process.argv.slice(2);
const target = args.find(a => !a.startsWith('--'));
if (!target) { console.error('Usage: node probe.mjs <file-or-url> [--settle <ms>]'); process.exit(2); }
const settle = Number(args[args.indexOf('--settle') + 1]) || 2500;
const url = toUrl(target);
const here = dirname(fileURLToPath(import.meta.url));
const probeSource = readFileSync(join(here, '..', '..', '..', 'skills', 'design-ux-application', 'scripts', 'page-probe.js'), 'utf8');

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
async function read(width, height, scheme) {
  const page = await chrome.open(url, { width, height, scheme, settle });
  await page.evaluate(probeSource);
  const result = JSON.parse(await page.evaluate(`JSON.stringify({ ...uxProbe.run(), inventory: (${inventory})() })`));
  await page.close();
  return { ...result, consoleErrors: page.errors };
}

try {
  console.log(JSON.stringify({
    url,
    desktopLight: await read(1440, 900, 'light'),
    desktopDark: await read(1440, 900, 'dark'),
    phone: await read(390, 844, 'light'),
  }, null, 2));
} finally {
  await chrome.close();
}
