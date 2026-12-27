# How It Works

Read this before changing gate code, when a check fails, or for an audit.

## The decision

For each request, in order:

1. `GATE=off` → through, untouched.
2. Two addresses set and this isn't the site's → the locked page at `/`, 404 elsewhere.
3. Under `/gate` → the gate's own pages and forms.
4. In `openPaths` → through, before anything reads the database.
5. The site is open → through.
6. A valid pass, or the admin → through, marked private and `noindex`.
7. Opening a page → the locked page. Anything else → an empty 404.

Any error on the way → 503, and nobody gets in.

## What each rule prevents

| Rule | Prevents |
|---|---|
| Every address gives the same locked page | Learning which pages exist by trying addresses |
| Files and data get a bare 404 | Reading page text from scripts, or product names from images |
| The locked page loads nothing | Its own files giving the site away |
| The code in a link comes after `#` | Codes in server logs and referrers, and link previews using one |
| The cookie names a random key, not the code, and is signed | Guessing or editing a pass |
| The key changes with the code | An old browser staying inside after the code is replaced |
| `__Host-`, `HttpOnly`, `Secure` | Another subdomain setting a pass; a script reading it |
| Every form checks `Origin` | Other websites using a visitor's browser to try codes or act as admin |
| `next` must stay on the site | A code link that ends on someone else's website |
| Ten wrong tries an hour per address | Guessing. A code has 40 random bits |
| `private, no-store` and `CDN-Cache-Control` | A shared cache giving a private file to a stranger |
| Pages read the cookie, not a header | A visitor claiming to be someone else |

## Limits

- **Changes take up to 30 seconds** on servers other than the one that made them (`TRUST_MS` in `store.ts`).
- **One admin password, shared.** No record of which admin did what.
- **Codes are stored readable**, so the admin can copy one again. Whoever reads the database can use them. Names are there too: treat it as private data.
- **Visits are told by the browser.** Someone inside can add false entries under their own name, or block them. Codes used and last seen come from the server.
- **Passes last 30 days**, then the code is entered again.
- **A code can be shared.** Several people behind one name is a sign: many uses, or visits at odd hours.

## When a check fails

| Failure | Usual cause |
|---|---|
| A file is readable by a stranger | A `matcher` that leaves paths out; files served before the adapter; a second address |
| 403 on every form | The proxy in front changes `Host`, or doesn't send `X-Forwarded-Proto` |
| The password doesn't open the admin page | Shorter than 16 characters, or the setting isn't in this environment |
| 503 everywhere | `GATE_SECRET` or `GATE_DATABASE_URL` missing, or the database refuses. The server log names it |
| "Too many tries" during a check | Earlier runs from the same address. Wait an hour, or clear `gate.failures` on a test database |
| Shared caches may keep a file | The adapter doesn't add the headers to static files |
| An open path gives a 404 with `no-store` | It isn't in `openPaths` exactly as called. Paths match by letter case and trailing slash |
| An opened site still says `noindex` | Written in the site's own code, or added by the host to previews |

## Auditing a gate built another way

`check-gate.mjs --stranger-only` expects this skill's pages, so on another gate read its lines as questions. Try by hand, signed out: a page's scripts and images, `/sitemap.xml`, `/robots.txt`, a data request (`curl -H "RSC: 1"`), an old deployment's address, a second domain, and the page source for hidden content. Report what each returned.
