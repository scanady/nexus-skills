/**
 * A locked page in front of the whole site, opened with a personal code. It has no storage: the people and their codes are a setting.
 * It must see every request before anything else answers, scripts, images and data included: they carry the site's words too.
 */

/** Everything a stranger can read. Use a neutral title if the real name is secret. */
const page = {
  title: "Private site",
  message: "Enter your code to continue.",
  /** The gate writes each visitor's name and pages to the host's log, so say so. */
  notice: "Your visits here are recorded under your name.",
  /** For someone without a code, such as { label: "Ask for access", href: "mailto:hello@example.com" }. */
  contact: null as { label: string; href: string } | null,
};

/** How long a browser stays unlocked. */
const PASS_DAYS = 30;

/**
 * Paths that outside services call without a code: payment webhooks, scheduled jobs. Each must check its own caller.
 * "/api/stripe" opens that path alone; "/api/hooks/" opens everything under it.
 */
const openPaths: string[] = [];

export type GateSettings = {
  /** "off" removes the gate. */
  GATE?: string;
  /** Signs the cookies. At least 32 characters. */
  GATE_SECRET?: string;
  /** "jane-acme=K7QM-4XRD-9TBW, bob=2N8C-VH5J-T0PA@2027-03-31": who, their code, and the last day it works. */
  GATE_CODES?: string;
};

/** Answer with `response`, or serve the site and add `headers` to what it answers. */
export type Decision = { response: Response } | { headers: Record<string, string> };

type Person = { name: string; id: string; until: number };
type Loaded = { from: string; key: CryptoKey; people: Person[] };

const PRIVATE = {
  "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet, noimageindex",
  "Cache-Control": "private, no-store",
  "CDN-Cache-Control": "no-store",
};

const bytes = (text: string) => new TextEncoder().encode(text);
const sign = async (key: CryptoKey, text: string) =>
  btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign("HMAC", key, bytes(text))))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/** The code however it was typed: any case, spacing or dashes, and look-alike letters. Null when it can't be a code. */
function normalizeCode(typed: string): string | null {
  const code = typed.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
  return /^[0-9A-HJKMNP-TV-Z]{12}$/.test(code) ? code : null;
}

let loaded: Loaded | null = null;

/** Reads the settings once. A mistake in them refuses everyone, and the log names it. */
async function load({ GATE_SECRET: secret = "", GATE_CODES: codes = "" }: GateSettings): Promise<Loaded> {
  const from = `${secret}\n${codes}`;
  if (loaded?.from === from) return loaded;
  if (secret.length < 32) throw new Error("GATE_SECRET must be set to at least 32 characters.");
  const key = await crypto.subtle.importKey("raw", bytes(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const people: Person[] = [];
  for (const entry of codes.split(/[,\n]/).map((e) => e.trim()).filter(Boolean)) {
    const [, name, typed, day] = /^([^=@]+)=([^=@]+)(?:@(\d{4}-\d\d-\d\d))?$/.exec(entry) ?? [];
    const code = typed && normalizeCode(typed);
    const until = day ? Date.parse(`${day}T23:59:59Z`) : Infinity;
    if (!name || !code || Number.isNaN(until)) throw new Error(`GATE_CODES: the entry for "${entry.split("=")[0]}" must look like name=XXXX-XXXX-XXXX or name=XXXX-XXXX-XXXX@2027-03-31.`);
    people.push({ name: name.trim(), id: await sign(key, `code:${code}`), until });
  }
  return (loaded = { from, key, people });
}

const working = (people: Person[], id: string) => people.find((p) => p.id === id && p.until > Date.now()) ?? null;

/** A pass is "<id>.<expires ms>.<signature>". The id comes from the code, so a code taken out of the setting takes its passes with it. */
const passFor = async (key: CryptoKey, id: string, expires: number) => `${id}.${expires}.${await sign(key, `pass:${id}.${expires}`)}`;

async function holderOf({ key, people }: Loaded, pass: string | undefined): Promise<Person | null> {
  const [id, expires] = pass?.split(".") ?? [];
  // Signing both copies before comparing keeps the time taken from telling anything about the right one.
  if (!pass || !(Number(expires) > Date.now()) || (await sign(key, pass)) !== (await sign(key, await passFor(key, id, Number(expires))))) return null;
  return working(people, id);
}

/** A path on this site, or "/": never another website. */
function safeNext(next: string | null, origin: string): URL {
  try {
    const url = new URL(next ?? "/", origin);
    url.searchParams.delete("gate");
    if (url.origin === origin) return url;
  } catch { /* not an address */ }
  return new URL("/", origin);
}

export async function gate(request: Request, settings: GateSettings): Promise<Decision> {
  if (settings.GATE === "off") return { headers: {} };
  try {
    return await decide(request, settings);
  } catch (error) {
    console.error("gate: refused, because access could not be checked:", error);
    return { response: new Response("This site can't check access right now. Try again later.", { status: 503, headers: { ...PRIVATE, "Content-Type": "text/plain; charset=utf-8" } }) };
  }
}

async function decide(request: Request, settings: GateSettings): Promise<Decision> {
  const url = new URL(request.url);
  const path = url.pathname;
  if (openPaths.some((open) => (open.endsWith("/") ? path.startsWith(open) : path === open))) return { headers: { "X-Robots-Tag": PRIVATE["X-Robots-Tag"] } };

  const access = await load(settings);
  // The address in the visitor's browser. Frameworks may put their own internal one in `request.url`.
  const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0].trim() || url.protocol.slice(0, -1);
  const origin = `${protocol}://${request.headers.get("host") ?? url.host}`;
  // The __Host- prefix makes a browser refuse a copy set by another subdomain.
  const cookie = protocol === "https" ? "__Host-gate" : "gate";

  if (path === "/gate" && request.method === "POST") {
    const form = new URLSearchParams(await request.text());
    const to = safeNext(form.get("next"), origin);
    const code = normalizeCode(form.get("code") ?? "");
    const person = code && working(access.people, await sign(access.key, `code:${code}`));
    const headers = new Headers(PRIVATE);
    if (person) {
      console.log(`gate: ${person.name} used their code`);
      const seconds = PASS_DAYS * 86_400;
      const pass = await passFor(access.key, person.id, Date.now() + seconds * 1000);
      headers.set("Set-Cookie", `${cookie}=${pass}; Path=/; Max-Age=${seconds}; HttpOnly; SameSite=Lax${protocol === "https" ? "; Secure" : ""}`);
    } else to.searchParams.set("gate", "wrong");
    headers.set("Location", to.href);
    return { response: new Response(null, { status: 303, headers }) };
  }

  // Frames, scripts, images and data get a bare 404, and every page the same answer, so an address never tells a stranger what exists.
  const opensPage = (request.method === "GET" || request.method === "HEAD") && ["document", null].includes(request.headers.get("sec-fetch-dest"));
  const pass = request.headers.get("cookie")?.split(/;\s*/).find((c) => c.startsWith(`${cookie}=`))?.slice(cookie.length + 1);
  const person = await holderOf(access, pass);
  if (person) {
    if (opensPage) console.log(`gate: ${person.name} opened ${path}`);
    return { headers: PRIVATE };
  }
  if (!opensPage) return { response: new Response(null, { status: 404, headers: PRIVATE }) };

  const next = safeNext(path + url.search, origin);
  const nonce = crypto.randomUUID();
  return {
    response: new Response(lockedPage(next.pathname + next.search, url.searchParams.get("gate") === "wrong", nonce), {
      headers: {
        ...PRIVATE,
        "Content-Type": "text/html; charset=utf-8",
        "Content-Security-Policy": `default-src 'none'; img-src data:; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`,
        "Referrer-Policy": "same-origin",
        "X-Content-Type-Options": "nosniff",
      },
    }),
  };
}

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (text: string) => text.replace(/[&<>"']/g, (c) => ENTITIES[c]);

/** Change its look to suit the brand. Keep the form's field names and the script, and load nothing: a file would have to be open to strangers. */
const lockedPage = (next: string, wrong: boolean, nonce: string) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<link rel="icon" href="data:,">
<style nonce="${nonce}">
:root { color-scheme: light dark; --bg: light-dark(#f7f7f5, #161618); --field: light-dark(#fff, #202024); --text: light-dark(#1c1c1e, #f2f2f0);
  --quiet: light-dark(#5d5d62, #a9a9b0); --line: light-dark(#83838a, #7c7c85); --bad: light-dark(#b3261e, #ffb4ab); }
* { box-sizing: border-box; margin: 0; }
body { display: grid; place-items: center; min-height: 100vh; background: var(--bg); color: var(--text); font: 16px/1.5 system-ui, sans-serif; }
main, form { display: grid; gap: 12px; }
main { width: min(340px, 88vw); }
h1 { font-size: 26px; line-height: 1.25; }
a { color: inherit; }
input, button { width: 100%; height: 48px; border: 1px solid var(--line); border-radius: 6px; font: inherit; }
input { padding: 0 12px; background: var(--field); color: inherit; font: 600 18px/1 ui-monospace, Menlo, monospace; letter-spacing: 0.06em; }
button { background: var(--text); color: var(--bg); font-weight: 600; cursor: pointer; }
:focus-visible { outline: 2px solid var(--text); outline-offset: 2px; }
.bad { color: var(--bad); } .quiet { color: var(--quiet); font-size: 14px; }
</style>
</head>
<body data-gate="locked">
<main>
<h1>${esc(page.title)}</h1>
<p>${esc(page.message)}</p>
<form method="post" action="/gate">
<input type="hidden" name="next" value="${esc(next)}">
<label for="code">Code</label>
<input id="code" name="code" required maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go"${wrong ? ` aria-describedby="wrong"` : ""}>
${wrong ? `<p class="bad" id="wrong" role="alert">That code doesn't work. Check it and try again.</p>` : ""}
<button>Continue</button>
</form>
${page.contact ? `<p><a href="${esc(page.contact.href)}">${esc(page.contact.label)}</a></p>` : ""}
${page.notice ? `<p class="quiet">${esc(page.notice)}</p>` : ""}
</main>
<script nonce="${nonce}">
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
</script>
</body>
</html>
`;
