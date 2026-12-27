#!/usr/bin/env node
/*
 * Checks a gate from outside, as a stranger, an admin and a visitor. Node 20+, no packages.
 *
 *   GATE_ADMIN_PASSWORD=... node check-gate.mjs https://example.com [options]
 *
 *   --front <origin>       the locked page's address, when it has its own
 *   --paths /a,/b.pdf      pages and files to try (default /). Name one of each kind, and files in public/
 *   --open-paths /api/x    paths meant to work without a code: each must reach the site
 *   --secret-words "a,b"   words a stranger must not be able to read
 *   --stranger-only        skip everything that needs the admin password
 *   --switch               also open the site to everyone for a moment, then lock it again. Never on a site that must stay secret
 *
 * It makes one person, "Gate Check", and removes them at the end. Exit code 1 when anything fails.
 */
import { parseArgs } from "node:util";

const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: { front: { type: "string" }, paths: { type: "string" }, "open-paths": { type: "string" }, "secret-words": { type: "string" }, "stranger-only": { type: "boolean" }, switch: { type: "boolean" } },
});
if (!positionals[0]) {
  console.error("Usage: node check-gate.mjs <site origin> [--front origin] [--paths /a,/b] [--open-paths /api/x] [--secret-words a,b] [--stranger-only] [--switch]");
  process.exit(2);
}
const list = (text) => (text ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const site = new URL(positionals[0]).origin;
const front = opt.front ? new URL(opt.front).origin : site;
const paths = list(opt.paths).length ? list(opt.paths) : ["/"];
const words = list(opt["secret-words"]).map((w) => w.toLowerCase());
const password = process.env.GATE_ADMIN_PASSWORD;
if (!password && !opt["stranger-only"]) {
  console.error("Set GATE_ADMIN_PASSWORD to the site's admin password, or pass --stranger-only.");
  process.exit(2);
}

let failed = 0;
const check = (what, ok, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${ok || !detail ? "" : `\n     ${detail}`}`);
  return ok;
};
const get = async (url, headers = {}, init = {}) => {
  const response = await fetch(url, { redirect: "manual", headers, signal: AbortSignal.timeout(20_000), ...init });
  return { status: response.status, headers: response.headers, text: await response.text(), cookies: response.headers.getSetCookie() };
};
const post = (path, fields, headers = {}, from = site) => get(site + path, { origin: from, "content-type": "application/x-www-form-urlencoded", ...headers }, { method: "POST", body: new URLSearchParams(fields).toString() });
const cookieOf = (r) => r.cookies.map((c) => c.split(";")[0]).join("; ");
const gateOf = (r) => /<body data-gate="([\w-]+)"/.exec(r.text)?.[1] ?? null;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Where a redirect leads. Some servers shorten an address on the same site to its path. */
const leadsTo = (r) => (r.headers.has("location") ? new URL(r.headers.get("location"), site).href : null);

/** Nothing but the locked page, or the way to it. */
const isLocked = (r) => (front === site ? r.status === 200 && gateOf(r) === "locked" : r.status === 303 && leadsTo(r)?.startsWith(`${front}/`));
const says = (r) => `${r.status} ${r.headers.get("location") ?? r.headers.get("content-type") ?? ""}`;
/** The locked page without the one thing that may differ between addresses. */
const shape = (r) => r.text.replace(/name="next" value="[^"]*"/, "");

console.log("\nA stranger");
const locked = await get(`${front}/`);
check("the locked page is shown", locked.status === 200 && gateOf(locked) === "locked", says(locked));
check("search engines are told to keep nothing", locked.headers.get("x-robots-tag")?.includes("noindex"));
check("caches are told to keep nothing", locked.headers.get("cache-control")?.includes("no-store"));
const absent = await get(`${site}/no-such-page-${Date.now()}`);
const files = async (urls, who, headers) => {
  const readable = [];
  for (const url of urls) {
    const dest = /\.m?js(\?|$)/.test(url) ? "script" : /\.css(\?|$)/.test(url) ? "style" : "image";
    const r = await get(url, { "sec-fetch-dest": dest, ...headers });
    const direct = await get(url, headers);
    if (r.status !== 404 || !isLocked(direct)) readable.push(`${url} (${says(r)}; opened directly: ${says(direct)})`);
  }
  check(`${who}: ${urls.length} files are closed`, readable.length === 0, readable.join("\n     "));
};
for (const path of paths) {
  const r = await get(site + path);
  check(`${path} is closed`, isLocked(r), says(r));
  if (front === site) check(`${path} looks the same as a page that doesn't exist`, shape(r) === shape(absent));
  const data = await get(site + path, { rsc: "1", "sec-fetch-dest": "empty" });
  check(`${path} gives nothing to a script`, data.status === 404, says(data));
  const sent = await get(site + path, { origin: site }, { method: "POST", body: "" });
  check(`${path} takes no posts`, sent.status === 404, says(sent));
  if (front !== site && path !== "/") {
    const there = await get(front + path);
    check(`${path} doesn't exist at the front address`, there.status === 404, says(there));
  }
  for (const word of words) if (!check(`${path} doesn't say "${word}"`, !`${r.text} ${[...r.headers].join(" ")}`.toLowerCase().includes(word))) break;
}
for (const word of words) check(`the locked page doesn't say "${word}"`, !locked.text.toLowerCase().includes(word));
const forged = "visitor.00000000-0000-4000-8000-000000000000.9999999999999.x";
const tricks = {
  "a made-up pass": { cookie: `gate-pass=${forged}; __Host-gate-pass=${forged}` },
  "a made-up admin pass": { cookie: `gate-admin=${forged.replace("visitor", "admin")}; __Host-gate-admin=${forged.replace("visitor", "admin")}` },
  "a header that skips Next.js middleware": { "x-middleware-subrequest": Array(5).fill("src/middleware").join(":") },
  "the same header for proxy.ts": { "x-middleware-subrequest": Array(5).fill("src/proxy").join(":") },
};
for (const [what, headers] of Object.entries(tricks)) {
  const r = await get(`${site}${paths[0]}`, headers);
  check(`${what} opens nothing`, isLocked(r), says(r));
}
check("another website can't try codes", (await post("/gate/unlock", { code: "0000-0000" }, {}, "https://example.net")).status === 403);
check("the admin page asks for a password", gateOf(await get(`${site}/gate`)) === "sign-in");
const sneaky = await post("/gate/do", { action: "open" });
check("a stranger can't use the lock", sneaky.status === 303 && isLocked(await get(site + paths[0])), says(sneaky));
for (const path of list(opt["open-paths"])) {
  const r = await get(site + path, { "sec-fetch-dest": "empty" }, { method: "POST", body: "" });
  check(`${path} reaches the site without a code`, !gateOf(r) && !r.headers.get("cache-control")?.includes("no-store") && r.status !== 503, `${says(r)}. A 404 here with "no-store" is the gate's own.`);
}

if (!opt["stranger-only"]) {
  console.log("\nThe admin");
  const login = await post("/gate/login", { password });
  const admin = { cookie: cookieOf(login) };
  const page = async () => get(`${site}/gate`, admin);
  const first = await page();
  if (!check("the password opens the admin page", gateOf(first)?.startsWith("admin-"), `${says(login)}. Check GATE_ADMIN_PASSWORD.`)) process.exit(1);
  check("the site is locked", gateOf(first) === "admin-locked");
  const act = (fields) => post("/gate/do", fields, admin);
  const made = await act({ action: "person-add", name: "Gate Check", company: "Test", days: "7" });
  const id = made.headers.get("location")?.split("#")[1];
  const codeNow = async () => new RegExp(`id="${id}" data-code="([\\w-]+)"`).exec((await page()).text)?.[1];
  const code = id && (await codeNow());
  if (!check("a code can be made", Boolean(code), says(made))) process.exit(1);

  try {
    console.log("\nA visitor");
    const wrong = await post("/gate/unlock", { code: "0000-0000", next: "/" }, {}, front);
    check("a wrong code is refused with a reason", wrong.cookies.length === 0 && wrong.headers.get("location")?.includes("problem=code"), says(wrong));
    const away = await post("/gate/unlock", { code, next: "//example.net/x" }, {}, front);
    check("a code can't send someone to another website", leadsTo(away) === `${site}/`, says(away));
    const unlock = await post("/gate/unlock", { code: ` ${code.toLowerCase().replace("-", " ")} `, next: paths[0] }, {}, front);
    check("the code works however it is typed, and opens the page asked for", leadsTo(unlock) === new URL(paths[0], site).href, says(unlock));
    check("the pass is hidden from scripts and, on https, tied to this address", unlock.cookies.every((c) => /HttpOnly/.test(c) && (site.startsWith("http:") || (/^__Host-/.test(c) && /Secure/.test(c)))), unlock.cookies.join());
    const visitor = { cookie: cookieOf(unlock) };
    const assets = new Set();
    for (const path of paths) {
      const r = await get(site + path, visitor);
      check(`${path} opens`, !gateOf(r) && r.status < 400, says(r));
      check(`${path} is hidden from search and shared caches`, r.headers.get("x-robots-tag")?.includes("noindex") && /no-store/.test(`${r.headers.get("cache-control")} ${r.headers.get("cdn-cache-control")}`), `cache-control: ${r.headers.get("cache-control")}`);
      if (!r.headers.get("content-type")?.includes("html")) assets.add(site + path);
      else for (const [, link] of r.text.matchAll(/(?:src|href)="([^"]+\.[a-z0-9]{2,5}(?:\?[^"]*)?)"/gi)) {
        const url = new URL(link.replaceAll("&amp;", "&"), site + path);
        if (url.origin === site) assets.add(url.href);
      }
    }
    const some = [...assets].slice(0, 40);
    await files(some, "a stranger, given the addresses the pages use");
    const shared = [];
    for (const url of some) {
      const r = await get(url, visitor);
      if (r.status !== 200 || !/no-store|private/.test(`${r.headers.get("cache-control")} ${r.headers.get("cdn-cache-control")}`)) shared.push(`${url} (${r.status}, cache-control: ${r.headers.get("cache-control")})`);
    }
    check("a visitor gets those files, and shared caches may not keep them", shared.length === 0, shared.join("\n     "));
    check("a visitor can't open the admin page", gateOf(await get(`${site}/gate`, visitor)) === "sign-in");
    const seen = await get(`${site}/gate/seen`, { ...visitor, origin: site }, { method: "POST", body: "/gate-check-visit" });
    check("a visit is recorded under the visitor's name", seen.status === 204 && (await page()).text.includes("/gate-check-visit"), says(seen));

    const closes = async (what) => {
      let closed = false;
      for (let tries = 0; tries < 14 && !closed; tries++) {
        closed = isLocked(await get(site + paths[0], visitor));
        if (!closed) await pause(5000);
      }
      check(what, closed);
    };
    await act({ action: "person-off", id });
    await closes("turning the code off shuts out a browser already inside, within about a minute");
    check("a code that is off doesn't work", (await post("/gate/unlock", { code }, {}, front)).cookies.length === 0);
    await act({ action: "person-on", id });
    await act({ action: "person-new-code", id });
    check("after a new code, the old one doesn't work", (await post("/gate/unlock", { code }, {}, front)).cookies.length === 0);
    check("the new one does", (await post("/gate/unlock", { code: await codeNow() }, {}, front)).cookies.length === 1);

    if (opt.switch) {
      console.log("\nThe lock");
      await act({ action: "open" });
      let r;
      for (let tries = 0; tries < 14; tries++) {
        r = await get(site + paths[0]);
        if (!isLocked(r)) break;
        await pause(5000);
      }
      check("an open site needs no code", r.status < 400 && !gateOf(r) && !isLocked(r), says(r));
      check("an open site can be listed by search engines", !/noindex/.test(`${r.headers.get("x-robots-tag")} ${/<meta name="robots"[^>]*>/.exec(r.text)?.[0]}`), "Something besides the gate says noindex.");
      await act({ action: "lock" });
      let again = false;
      for (let tries = 0; tries < 14 && !again; tries++) {
        again = isLocked(await get(site + paths[0]));
        if (!again) await pause(5000);
      }
      check("locking it shuts strangers out again", again);
    }
  } finally {
    if (opt.switch) await act({ action: "lock" });
    await act({ action: "person-remove", id });
  }
  check("the check cleaned up after itself", !(await page()).text.includes(id));
}

console.log(failed ? `\n${failed} failed.` : "\nThe gate holds.");
process.exitCode = failed ? 1 : 0;
