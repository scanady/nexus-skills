import { createHash } from "node:crypto";
import { settings } from "./settings";
import type { PersonWithVisits } from "./store";

// Plain HTML with nothing to load. A page built by the site's framework would pull in files that hint at what is behind the gate.

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (text: string) => text.replace(/[&<>"']/g, (c) => ENTITIES[c]);

const STYLE = `
:root { color-scheme: light dark; --bg: light-dark(#f7f7f5, #161618); --card: light-dark(#fff, #202024); --text: light-dark(#1c1c1e, #f2f2f0);
  --quiet: light-dark(#5d5d62, #a9a9b0); --line: light-dark(#83838a, #7c7c85); --rule: light-dark(#dededa, #38383e); --button: light-dark(#1c1c1e, #f2f2f0);
  --on-button: light-dark(#fff, #161618); --bad: light-dark(#b3261e, #ffb4ab); }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--text); font: 16px/1.5 system-ui, sans-serif; }
h1, h2, h3, p, ul { margin: 0; padding: 0; }
h1 { font-size: 26px; line-height: 1.25; } h2 { font-size: 19px; } h3 { font-size: 16px; }
a { color: inherit; }
label { display: grid; gap: 4px; font-size: 14px; }
input, select { width: 100%; height: 44px; padding: 0 12px; border: 1px solid var(--line); border-radius: 6px; background: var(--card); color: inherit; font: inherit; }
button, summary { font: inherit; cursor: pointer; }
button { min-height: 44px; padding: 0 16px; border: 1px solid var(--line); border-radius: 6px; background: none; color: inherit; }
button.main { border-color: var(--button); background: var(--button); color: var(--on-button); font-weight: 600; }
:focus-visible { outline: 2px solid var(--text); outline-offset: 2px; }
.quiet { color: var(--quiet); font-size: 14px; } .bad { color: var(--bad); }
.box { display: grid; gap: 16px; width: min(360px, 88vw); min-height: 100vh; margin: 0 auto; padding: 24px 0; align-content: center; }
.box form { display: grid; gap: 12px; }
.code { font: 600 18px/1.4 ui-monospace, Menlo, monospace; letter-spacing: 0.08em; }
.admin { display: grid; gap: 40px; max-width: 960px; margin: 0 auto; padding: 40px 20px 80px; }
.row { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; }
.apart { justify-content: space-between; }
.card { display: grid; gap: 12px; padding: 20px; border: 1px solid var(--rule); border-radius: 10px; background: var(--card); }
.fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; align-items: end; }
.people { display: grid; gap: 12px; margin-top: 12px; list-style: none; }
.people li:target { border-color: var(--text); }
details > :not(summary) { margin-top: 8px; }
.recent { display: grid; gap: 4px; list-style: none; font-size: 14px; overflow-wrap: anywhere; }
`;

const LOCKED_SCRIPT = `
// A personal link carries the code after #, which browsers never send to a server or a link preview.
const enter = () => {
  const code = /^#code=([\\w-]+)$/.exec(location.hash)?.[1];
  if (!code) return;
  history.replaceState(null, "", location.pathname + location.search);
  document.querySelector("#code").value = code;
  document.querySelector("form").requestSubmit();
};
addEventListener("hashchange", enter);
enter();
`;

const ADMIN_SCRIPT = `
addEventListener("click", async (event) => {
  const button = event.target.closest("[data-copy]");
  if (!button) return;
  const words = button.textContent;
  try { await navigator.clipboard.writeText(button.dataset.copy); button.textContent = "Copied"; }
  catch { button.textContent = "Couldn't copy"; }
  setTimeout(() => { button.textContent = words; }, 2000);
});
`;

const hashOf = (script: string) => `'sha256-${createHash("sha256").update(script).digest("base64")}'`;

/** For these pages alone: only their own script and styles run, and nothing loads or frames them. */
export const pageSecurity = (formTargets: string) =>
  `default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src ${hashOf(LOCKED_SCRIPT)} ${hashOf(ADMIN_SCRIPT)}; form-action 'self' ${formTargets}; base-uri 'none'; frame-ancestors 'none'`;

const page = (title: string, body: string, script = "", state = "") => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="icon" href="data:,">
<style>${STYLE}</style>
</head>
<body${state && ` data-gate="${state}"`}>
${body}
${script && `<script>${script}</script>`}
</body>
</html>
`;

const PROBLEMS: Record<string, string> = {
  code: "That code doesn't work. Check it and try again.",
  password: "That password isn't right. Try again.",
  wait: "Too many tries. Wait an hour, then try again.",
  off: "Sign-in is off. Set GATE_ADMIN_PASSWORD to at least 16 characters, then restart or redeploy the site.",
};
const problemLine = (problem: string | null) => (problem && Object.hasOwn(PROBLEMS, problem) ? `<p class="bad" id="problem" role="alert">${PROBLEMS[problem]}</p>` : "");

/** What a stranger sees, at any address of the site. Change its look to suit the brand; keep the form's names and the script. */
export const lockedPage = (unlockUrl: string, next: string, problem: string | null) =>
  page(settings.title, `<main class="box">
<h1>${esc(settings.title)}</h1>
<p>${esc(settings.message)}</p>
<form method="post" action="${esc(unlockUrl)}">
<input type="hidden" name="next" value="${esc(next)}">
<label for="code">Code</label>
<input class="code" id="code" name="code" required maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go"${problem ? ` aria-describedby="problem"` : ""}>
${problemLine(problem)}
<button class="main">Continue</button>
</form>
${settings.contact ? `<p><a href="${esc(settings.contact.href)}">${esc(settings.contact.label)}</a></p>` : ""}
${settings.notice ? `<p class="quiet">${esc(settings.notice)}</p>` : ""}
</main>`, LOCKED_SCRIPT, "locked");

export const signInPage = (problem: string | null) =>
  page("Sign in", `<main class="box">
<h1>Sign in</h1>
<form method="post" action="/gate/login">
<input type="text" name="username" value="site-admin" autocomplete="username" hidden>
<label for="password">Password</label>
<input id="password" name="password" type="password" required autocomplete="current-password"${problem ? ` aria-describedby="problem"` : ""}>
${problemLine(problem)}
<button class="main">Sign in</button>
</form>
</main>`, "", "sign-in");

const when = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: settings.timeZone });
const time = (at: Date | string) => when.format(new Date(at));
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const action = (name: string, label: string, id = "", main = false) =>
  `<form method="post" action="/gate/do"><input type="hidden" name="id" value="${id}"><button name="action" value="${name}"${main ? ` class="main"` : ""}>${label}</button></form>`;
const confirm = (summary: string, warning: string, button: string) => `<details><summary>${summary}</summary><p>${warning}</p>${button}</details>`;

const personCard = (p: PersonWithVisits, linkOrigin: string) => {
  const name = esc(p.name);
  const status = p.status === "off" ? "Turned off" : p.status === "expired" ? `Expired ${time(p.expiresAt!)}` : p.expiresAt ? `Works until ${time(p.expiresAt)}` : "No end date";
  return `<li class="card" id="${p.id}" data-code="${p.code}" data-status="${p.status}">
<div class="row apart"><div><h3>${name}</h3><p class="quiet">${esc([p.company, p.audience].filter(Boolean).join(", "))}</p></div><span class="code">${p.code}</span></div>
<p class="quiet">${status}. ${p.unlocks ? `Code used ${count(p.unlocks, "time", "times")}, last here ${time(p.lastSeenAt!)}.` : "Not used yet."}</p>
<div class="row">
${p.status === "on" ? `<button type="button" data-copy="${esc(`${linkOrigin}/#code=${p.code}`)}">Copy link</button><button type="button" data-copy="${p.code}">Copy code</button>` : ""}
${p.status === "off" ? action("person-on", "Turn on", p.id) : p.status === "on" ? action("person-off", "Turn off", p.id) : ""}
</div>
${p.recent.length ? `<details><summary>${count(p.visits, "page opened", "pages opened")}</summary><ul class="recent">${p.recent.map((v) => `<li>${esc(v.path)} <span class="quiet">${time(v.at)}</span></li>`).join("")}</ul>${p.visits > p.recent.length ? `<p class="quiet">The latest ${p.recent.length} are shown.</p>` : ""}</details>` : ""}
${confirm("Give a new code", `The old code and link stop working, and anyone using them is locked out. ${name} keeps their history.`, action("person-new-code", "Change the code", p.id))}
${confirm("Remove", `This deletes ${name}, their code and their visits for good.`, action("person-remove", "Remove", p.id))}
</li>`;
};

export const adminPage = (open: boolean, people: PersonWithVisits[], linkOrigin: string, problem: string | null) =>
  page("Site access", `<main class="admin">
<header class="row apart"><h1>Site access</h1>${action("sign-out", "Sign out")}</header>
<section class="card" aria-labelledby="lock">
<h2 id="lock">${open ? "The site is open to everyone" : "The site is locked"}</h2>
<p>${open ? "Anyone can visit, and search engines may list it." : "Only people with a working code can see it, and search engines are told to leave it out."} A change reaches every server within a minute.</p>
${open
    ? confirm("Lock the site", "Everyone without a working code is shut out, and the site drops out of search results over time.", action("lock", "Lock it now", "", true))
    : confirm("Open the site to everyone", "Every page becomes public. What people or search engines copy while it is open can't be taken back.", action("open", "Open it now", "", true))}
</section>
<section class="card" aria-labelledby="add">
<h2 id="add">Give someone a code</h2>
<form class="fields" method="post" action="/gate/do">
<label>Name<input name="name" required maxlength="120" autocomplete="off"></label>
<label>Company (optional)<input name="company" maxlength="120" autocomplete="off"></label>
${settings.audiences.length ? `<label>They are a<select name="audience">${settings.audiences.map((a) => `<option>${esc(a)}</option>`).join("")}</select></label>` : ""}
<label>Works for<select name="days"><option value="0">No end date</option><option value="7">7 days</option><option value="30">30 days</option><option value="90">90 days</option></select></label>
<button class="main" name="action" value="person-add">Make a code</button>
</form>
${problem === "name" ? `<p class="bad" role="alert">Enter the person's name.</p>` : ""}
</section>
<section aria-labelledby="people">
<h2 id="people">People with a code</h2>
${people.length ? `<ul class="people">${people.map((p) => personCard(p, linkOrigin)).join("")}</ul>` : `<p class="quiet">No one yet. Make a code above, then send its link.</p>`}
</section>
</main>`, ADMIN_SCRIPT, open ? "admin-open" : "admin-locked");
