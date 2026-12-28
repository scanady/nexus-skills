#!/usr/bin/env node
/*
 * Checks a gate from outside, as a stranger and as a visitor. Node 20+, no packages.
 *
 *   GATE_TEST_CODE=XXXX-XXXX-XXXX node check-gate.mjs https://example.com [options]
 *
 *   --paths /a,/b.pdf      pages and files to try (default /). Name one of each kind, and files in the public folder
 *   --open-paths /api/x    paths meant to work without a code: each must reach the site
 *   --secret-words "a,b"   words a stranger must not be able to read
 *   --open                 the site has been opened to everyone: check that instead
 *
 * GATE_TEST_CODE is a code that works on this site. Without it only the stranger's part runs. Exit code 1 when anything fails.
 */
import { parseArgs } from "node:util";

const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: { paths: { type: "string" }, "open-paths": { type: "string" }, "secret-words": { type: "string" }, open: { type: "boolean" } },
});
if (!URL.canParse(positionals[0] ?? "")) {
  console.error("Usage: GATE_TEST_CODE=... node check-gate.mjs <site address> [--paths /a,/b] [--open-paths /api/x] [--secret-words a,b] [--open]");
  process.exit(2);
}
const list = (text) => (text ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const site = new URL(positionals[0]).origin;
const paths = list(opt.paths).length ? list(opt.paths) : ["/"];
const words = list(opt["secret-words"]).map((w) => w.toLowerCase());
const code = process.env.GATE_TEST_CODE;

let failed = 0;
const check = (what, ok, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${ok || !detail ? "" : `\n     ${detail}`}`);
  return ok;
};
const get = async (path, headers = {}, init = {}) => {
  const response = await fetch(new URL(path, site), { redirect: "manual", headers, signal: AbortSignal.timeout(20_000), ...init });
  return { status: response.status, headers: response.headers, text: await response.text(), cookies: response.headers.getSetCookie() };
};
const enter = (typed, next) => get("/gate", { origin: site, "content-type": "application/x-www-form-urlencoded" }, { method: "POST", body: new URLSearchParams({ code: typed, next }).toString() });
const isLocked = (r) => r.status === 200 && r.text.includes('<body data-gate="locked">');
const says = (r) => `${r.status} ${r.headers.get("location") ?? r.headers.get("content-type") ?? ""}`;
// Some servers shorten an address on the same site to its path.
const leadsTo = (r) => (r.headers.has("location") ? new URL(r.headers.get("location"), site).href : null);
/** The locked page without what differs each time. */
const shape = (r) => r.text.replace(/name="next" value="[^"]*"/, "").replace(/nonce="[^"]*"/g, "");
const cached = (r) => `${r.headers.get("cache-control")} ${r.headers.get("cdn-cache-control")}`;
const finish = (good) => {
  console.log(failed ? `\n${failed} failed.` : `\n${good}`);
  process.exit(failed ? 1 : 0);
};

if (opt.open) {
  for (const path of paths) {
    const r = await get(path);
    check(`${path} opens without a code`, r.status < 400 && !isLocked(r), says(r));
    check(`${path} can be listed by search engines`, !/noindex/.test(`${r.headers.get("x-robots-tag")} ${/<meta name="robots"[^>]*>/.exec(r.text)?.[0]}`), "Something besides the gate says noindex.");
  }
  finish("The site is open.");
}

console.log("\nA stranger");
const absent = await get(`/no-such-page-${Date.now()}`);
check("the locked page is shown", isLocked(absent), says(absent));
check("search engines are told to keep nothing", absent.headers.get("x-robots-tag")?.includes("noindex"));
check("caches are told to keep nothing", absent.headers.get("cache-control")?.includes("no-store"));
for (const path of paths) {
  const r = await get(path);
  check(`${path} is closed, and looks the same as a page that doesn't exist`, isLocked(r) && shape(r) === shape(absent), says(r));
  const data = await get(path, { rsc: "1", "sec-fetch-dest": "empty" });
  check(`${path} gives nothing to a script`, data.status === 404 && !data.text, says(data));
  const sent = await get(path, { origin: site }, { method: "POST", body: "" });
  check(`${path} takes no posts`, sent.status === 404 && !sent.text, says(sent));
  for (const word of words) check(`${path} doesn't say "${word}"`, !`${r.text} ${[...r.headers].join(" ")}`.toLowerCase().includes(word));
}
const forged = `${"x".repeat(43)}.9999999999999.${"x".repeat(43)}`;
const tricks = {
  "a made-up pass": { cookie: `gate=${forged}; __Host-gate=${forged}` },
  "a header that skips old Next.js middleware": { "x-middleware-subrequest": Array(5).fill("src/middleware").join(":") },
  "the same header at the top level": { "x-middleware-subrequest": Array(5).fill("middleware").join(":") },
};
for (const [what, headers] of Object.entries(tricks)) {
  const r = await get(paths[0], headers);
  check(`${what} opens nothing`, isLocked(r), says(r));
}
const wrong = await enter("0000-0000-0000", "/");
check("a wrong code is refused with a reason", wrong.status === 303 && wrong.cookies.length === 0 && leadsTo(wrong) === `${site}/?gate=wrong`, says(wrong));
for (const path of list(opt["open-paths"])) {
  const r = await get(path, { "sec-fetch-dest": "empty" }, { method: "POST", body: "" });
  check(`${path} reaches the site without a code`, r.status !== 503 && !cached(r).includes("private, no-store"), `${says(r)}. A 404 with "private, no-store" is the gate's own.`);
}

if (!code) {
  console.log("\nSkipped the visitor's part: set GATE_TEST_CODE to a code that works.");
  finish("Nothing opened for a stranger.");
}

console.log("\nA visitor");
const away = await enter(code, "//example.net/x");
check("a code can't send someone to another website", leadsTo(away) === `${site}/`, says(away));
const unlock = await enter(` ${code.toLowerCase().replaceAll("-", " ")} `, paths[0]);
if (!check("the code works however it is typed, and opens the page asked for", unlock.cookies.length === 1 && leadsTo(unlock) === new URL(paths[0], site).href, `${says(unlock)}. Is GATE_TEST_CODE in this site's GATE_CODES?`)) finish();
const [cookie] = unlock.cookies;
check("the pass is hidden from scripts and, on https, tied to this address", /HttpOnly/.test(cookie) && (site.startsWith("http:") || (/^__Host-/.test(cookie) && /Secure/.test(cookie))), cookie.replace(/=[^;]*/, "=..."));
const pass = cookie.split(";")[0];
const visitor = { cookie: pass };
const [id, expires, signature] = pass.slice(pass.indexOf("=") + 1).split(".");
const longer = await get(paths[0], { cookie: `${pass.split("=")[0]}=${id}.${Number(expires) + 1}.${signature}` });
check("a pass can't be made to last longer", isLocked(longer), says(longer));

const files = new Set();
for (const path of paths) {
  const r = await get(path, visitor);
  check(`${path} opens`, !isLocked(r) && r.status < 400, says(r));
  check(`${path} is hidden from search and shared caches`, r.headers.get("x-robots-tag")?.includes("noindex") && cached(r).includes("no-store"), `cache-control: ${r.headers.get("cache-control")}`);
  if (!r.headers.get("content-type")?.includes("html")) files.add(new URL(path, site).href);
  else for (const [, link] of r.text.matchAll(/(?:src|href)="([^"]+\.[a-z0-9]{2,11}(?:\?[^"]*)?)"/gi)) {
    const url = new URL(link.replaceAll("&amp;", "&"), new URL(path, site));
    if (url.origin === site) files.add(url.href);
  }
}
const readable = [];
const shared = [];
for (const url of [...files].slice(0, 40)) {
  const loaded = await get(url, { "sec-fetch-dest": "script" });
  const opened = await get(url);
  if (loaded.status !== 404 || !isLocked(opened)) readable.push(`${url} (loaded: ${says(loaded)}; opened: ${says(opened)})`);
  const r = await get(url, visitor);
  if (r.status >= 400 || !cached(r).includes("no-store")) shared.push(`${url} (${r.status}, cache-control: ${r.headers.get("cache-control")})`);
}
check(`the ${Math.min(files.size, 40)} files these pages use are closed to a stranger`, readable.length === 0, readable.join("\n     "));
check("a visitor gets them, and shared caches may not keep them", shared.length === 0, shared.join("\n     "));
finish("The gate holds.");
