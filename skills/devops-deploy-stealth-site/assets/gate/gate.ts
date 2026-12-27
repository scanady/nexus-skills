import { adminPage, lockedPage, pageSecurity, signInPage } from "./pages";
import { adminSubject, issuePass, normalizeCode, PASS_SECONDS, passwordMatches, readPass } from "./pass";
import { settings } from "./settings";
import * as store from "./store";

/**
 * The gate. It must see every request before anything else answers, scripts, images and data included: they carry the site's words too.
 * It answers the request itself, or lets it through with headers to add to the site's response.
 * Everything of its own is under /gate. GATE=off removes it, for local work and for a site that has launched.
 */
export type Decision = { response: Response } | { headers: Record<string, string> };

const NO_INDEX = { "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet, noimageindex" };
const PRIVATE = { ...NO_INDEX, "Cache-Control": "private, no-store", "CDN-Cache-Control": "no-store" };

const twoAddresses = () => {
  const [front, site] = [process.env.GATE_FRONT_ORIGIN, process.env.GATE_SITE_ORIGIN];
  if (!front !== !site) throw new Error("Set both GATE_FRONT_ORIGIN and GATE_SITE_ORIGIN, or neither.");
  return front && site ? { front: new URL(front).origin, site: new URL(site).origin } : null;
};

const cookieName = (kind: "pass" | "admin", origin: string) => `${origin.startsWith("https:") ? "__Host-" : ""}gate-${kind}`;

function readCookie(header: string | null, name: string): string | undefined {
  for (const part of header?.split(";") ?? []) {
    const at = part.indexOf("=");
    if (part.slice(0, at).trim() === name) return part.slice(at + 1).trim();
  }
}

const setCookie = (name: string, value: string, maxAge: number, origin: string) =>
  `${name}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${origin.startsWith("https:") ? "; Secure" : ""}`;

/** The address in the visitor's browser. Frameworks may put their own internal one in `request.url`. */
function originOf(request: Request): string {
  const url = new URL(request.url);
  const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || url.protocol.slice(0, -1);
  return `${protocol}://${request.headers.get("host") ?? url.host}`;
}

/** Who a cookie header belongs to, while their code works. The name differs on http and https; the signature is what counts. */
export async function visitorFrom(cookies: string | null): Promise<store.Person | null> {
  const passKey = readPass("visitor", readCookie(cookies, "__Host-gate-pass") ?? readCookie(cookies, "gate-pass"));
  return passKey ? store.personByPass(passKey) : null;
}

/** A path on this site, or "/": never another website. */
function safeNext(next: string | null, origin: string): string {
  try {
    const url = new URL(next ?? "/", origin);
    if (url.origin !== origin) return "/";
    url.searchParams.delete("problem");
    return url.pathname + url.search;
  } catch {
    return "/";
  }
}

const isOpenPath = (path: string) => settings.openPaths.some((open) => (open.endsWith("/") ? path.startsWith(open) : path === open));

export async function gate(request: Request): Promise<Decision> {
  if (process.env.GATE === "off") return { headers: {} };
  try {
    return await decide(request);
  } catch (error) {
    console.error("gate: the request could not be checked, so it was refused:", error);
    return { response: new Response("This site can't check access right now. Try again in a minute.", { status: 503, headers: { ...PRIVATE, "Content-Type": "text/plain; charset=utf-8" } }) };
  }
}

async function decide(request: Request): Promise<Decision> {
  const origin = originOf(request);
  const url = new URL(request.url);
  const path = url.pathname;
  const cookies = request.headers.get("cookie");
  const pair = twoAddresses();
  const front = pair?.front ?? origin;
  const site = pair?.site ?? origin;

  const html = (body: string): Decision => ({
    response: new Response(body, {
      headers: { ...PRIVATE, "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": pageSecurity(site), "Referrer-Policy": "strict-origin-when-cross-origin", "X-Content-Type-Options": "nosniff" },
    }),
  });
  const empty = (status: number): Decision => ({ response: new Response(null, { status, headers: PRIVATE }) });
  const go = (to: string, cookie?: string): Decision => ({ response: new Response(null, { status: 303, headers: { ...PRIVATE, Location: to, ...(cookie && { "Set-Cookie": cookie }) } }) });
  // Frames, scripts, images and data get a bare 404, so an address never tells a stranger whether something is there.
  const opensPage = (request.method === "GET" || request.method === "HEAD") && ["document", null].includes(request.headers.get("sec-fetch-dest"));

  // With two addresses, every other one, the host's own included, has the locked page and nothing else.
  if (pair && origin !== site) {
    if (path !== "/" || !opensPage) return empty(404);
    if (await store.isOpen()) return go(site);
    return html(lockedPage(`${site}/gate/unlock`, safeNext(url.searchParams.get("next"), site), url.searchParams.get("problem")));
  }

  if (path === "/gate" || path.startsWith("/gate/")) {
    const ip = settings.clientIp(request.headers);
    const subject = adminSubject();
    const admin = subject !== null && readPass("admin", readCookie(cookies, cookieName("admin", origin))) === subject;

    if (request.method === "GET" && path === "/gate") {
      const problem = url.searchParams.get("problem");
      return html(admin ? adminPage(await store.isOpen(), await store.listPeople(), front, problem) : signInPage(subject ? problem : "off"));
    }
    if (request.method !== "POST") return empty(404);

    // Another website must not be able to use a visitor's browser to try codes or to act as the admin.
    const from = request.headers.get("origin");
    const mine = from === site || (path === "/gate/unlock" && (from === front || from === front.replace("://", "://www.")));
    if (!mine) return empty(403);

    if (path === "/gate/seen") {
      const visitor = await visitorFrom(cookies);
      if (!visitor) return empty(401);
      const seen = (await request.text()).slice(0, 300);
      if (seen.startsWith("/")) await store.recordVisit(visitor.id, seen);
      return empty(204);
    }

    const form = new URLSearchParams(await request.text());
    const field = (name: string) => (form.get(name) ?? "").trim().slice(0, 120);

    if (path === "/gate/unlock") {
      const next = safeNext(form.get("next"), site);
      const back = (problem: string) => {
        const to = pair ? new URL("/", front) : new URL(next, site);
        if (pair) to.searchParams.set("next", next);
        to.searchParams.set("problem", problem);
        return go(to.href);
      };
      if (await store.tooManyFailures("code", ip)) return back("wait");
      const code = normalizeCode(field("code"));
      const person = code && (await store.redeem(code));
      if (!person) {
        await store.recordFailure("code", ip);
        return back("code");
      }
      await store.deleteOldRecords();
      return go(new URL(next, site).href, setCookie(cookieName("pass", origin), issuePass("visitor", person.passKey), PASS_SECONDS, origin));
    }

    if (path === "/gate/login") {
      if (!subject) return go(`${site}/gate`);
      if (await store.tooManyFailures("admin", ip)) return go(`${site}/gate?problem=wait`);
      if (!passwordMatches(form.get("password") ?? "")) {
        await store.recordFailure("admin", ip);
        return go(`${site}/gate?problem=password`);
      }
      return go(`${site}/gate`, setCookie(cookieName("admin", origin), issuePass("admin", subject), PASS_SECONDS, origin));
    }

    if (path === "/gate/do") {
      if (!admin) return go(`${site}/gate`);
      const id = field("id");
      const to = (person = "") => go(`${site}/gate${person && `#${person}`}`);
      switch (form.get("action")) {
        case "open": await store.setOpen(true); return to();
        case "lock": await store.setOpen(false); return to();
        case "person-add": {
          if (!field("name")) return go(`${site}/gate?problem=name`);
          const audience = settings.audiences.includes(field("audience")) ? field("audience") : "";
          const days = [7, 30, 90].find((n) => String(n) === field("days")) ?? 0;
          return to(await store.addPerson({ name: field("name"), company: field("company"), audience, days }));
        }
        case "person-on": await store.setPersonOn(id, true); return to(id);
        case "person-off": await store.setPersonOn(id, false); return to(id);
        case "person-new-code": await store.replaceCode(id); return to(id);
        case "person-remove": await store.removePerson(id); return to();
        case "sign-out": return go(`${site}/gate`, setCookie(cookieName("admin", origin), "", 0, origin));
      }
    }
    return empty(404);
  }

  // A webhook must arrive even when the database behind the lock is down.
  if (isOpenPath(path)) return { headers: NO_INDEX };
  if (await store.isOpen()) return { headers: {} };

  const subject = adminSubject();
  const admin = subject !== null && readPass("admin", readCookie(cookies, cookieName("admin", origin))) === subject;
  if (admin || (await visitorFrom(cookies))) return { headers: PRIVATE };
  if (!opensPage) return empty(404);

  const next = safeNext(path + url.search, site);
  if (!pair) return html(lockedPage("/gate/unlock", next, url.searchParams.get("problem")));
  const to = new URL("/", front);
  if (next !== "/") to.searchParams.set("next", next);
  return go(to.href);
}
