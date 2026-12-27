#!/usr/bin/env node
// Makes a code for one person: node gate-code.mjs jane-acme https://example.com [last day, such as 2027-03-31]
import { randomInt } from "node:crypto";

const [name, site, day] = process.argv.slice(2);
if (!name || /[=@,\n]/.test(name) || !URL.canParse(site ?? "") || (day && !/^\d{4}-\d\d-\d\d$/.test(day))) {
  console.error("Usage: node gate-code.mjs <name> <site address> [last day, YYYY-MM-DD]\nThe name can't contain = @ or a comma.");
  process.exit(1);
}
// No I, L, O or U: they are misread, or misheard when a code is read out.
const letters = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const code = Array.from({ length: 12 }, () => letters[randomInt(letters.length)]).join("").replace(/(.{4})(?=.)/g, "$1-");
console.log(`Add to GATE_CODES, after a comma, then redeploy:\n  ${name}=${code}${day ? `@${day}` : ""}\n\nThen send ${name} this link:\n  ${new URL(site).origin}/#code=${code}`);
