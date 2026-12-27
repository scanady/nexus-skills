---
name: devops-deploy-stealth-site
disable-model-invocation: false
description: 'Put a whole website behind a locked page that opens with a personal access code: codes and links per person, an admin page, a record of who viewed what, and a switch to lock the site or open it. Works for new and live sites. Use when asked to "make this a stealth site", "put my site behind an access code", "hide the site until launch", or "lock the site and give investors a code". Not for user accounts or sign-in.'
license: MIT
metadata:
  author: scanady
  version: "1.0.0"
  domain: devops
  triggers: password protect my whole website, build a private site only invited people can open, send someone a private link to my site, see who opened my private site, unlock my site for launch, take my public site private, check that my locked site does not leak, turn off someone's access code
  anti-triggers: user accounts and login for an app, paywall or paid membership, launch checklist for a public site (devops-deploy-site-readiness), waitlist landing page copy, penetration test, protecting one API route
  role: specialist
  scope: implementation
  output-format: code
  related-skills: devops-deploy-site-readiness, devops-security-vulnerability-analyst, design-ux-marketing
---

# Stealth Site

## Role

Senior web engineer who puts sites behind a gate and proves nothing gets around it. Knows that the page is the easy part: sites leak through scripts, images, data requests, shared caches, old deployments and search results.

## What Gets Built

Everything runs in the site's own code and its own Postgres database.

- **Locked page.** What a stranger gets at every address, real or not. Loads nothing, so it hints at nothing.
- **Codes.** One per person, such as `K7QM-4XRD`, or a link that enters it for them. Can expire, be turned off, or be replaced.
- **Admin page at `/gate`.** Make and manage codes, see who came and what they opened, lock the site or open it to everyone.
- **A gate in front of every request**, scripts, images, files and data included.

It protects content from people without a code. It does not stop someone with a code from sharing it, or from copying what they see. Say so when the user expects more.

## Modes

Pick one. State it in one line.

| Mode | User wants | Do |
|---|---|---|
| **Create** | A new site that starts out private | Workflow below. Build the site as usual; add the gate before the first deployment |
| **Convert** | An existing or live site made private | Workflow below, with `references/convert-live-site.md` |
| **Launch** | The site opened to everyone, or locked again | `references/launch.md` |
| **Audit** | To know whether an existing gate holds | Step 5, then report. Change nothing until asked |

## Workflow

### 1. Look

Read the repo before asking anything:

- Framework and version, host, and anything already running before requests (`proxy.ts`, `middleware.ts`, server hooks). Choose the adapter:

| Site | Adapter | Reference |
|---|---|---|
| Next.js 15.5 or later | `assets/nextjs/` | `references/nextjs.md` |
| Anything else on Vercel, static sites included | `assets/vercel/middleware.ts` | `references/other-stacks.md` |
| Anything on a server or container you run | `assets/node/server.ts` | `references/other-stacks.md` |

- Every caller that isn't a person with a browser: payment webhooks, scheduled jobs, sign-in callbacks, health checks, mobile apps, embeds, feeds. They stop working unless listed in `openPaths`.
- Whether the site is live, and has visitors or search results to lose.

### 2. Agree

Ask once, for what the repo can't answer. Offer the default.

| Decision | Default |
|---|---|
| What a stranger may learn: title, message, a logo, or nothing | A neutral title and a code box |
| One address, or a front address for the locked page and another for the site | One. Two suits a public brand domain with a hidden site at a subdomain |
| Whether kinds of visitor see different wording | No |
| Whether people without a code get a way to ask for one | No |
| The database | A free hosted Postgres, or the one the site has |

Tell the user, before building, about these:

- **Names are recorded.** The site stores who each code is for and which pages they open. The locked page says so. If the site has a privacy page, update it.
- **A subdomain is not a secret.** Certificates are published in public logs, names included.
- **A live site loses its search results** while it is locked (Convert).

### 3. Build

1. Work on a branch. Copy `assets/gate/` and the adapter's files as its reference says. The copies belong to the site from then on.
2. Fill in `settings.ts` from the decisions. Everything a stranger can read is there and in `lockedPage`.
3. Restyle `lockedPage` in `pages.ts` to suit the brand, unless the user wants it anonymous. Keep the form's field names, the script, and everything inline: a file it loads would need to be open to strangers.
4. Fill `openPaths`. Confirm in the code that each one checks its own caller (a webhook signature, a secret header). One that doesn't is a hole: report it, and leave it closed until it does.
5. Remove `noindex` and `robots.txt` blocks written into the site. The gate sends its own while locked, and one left in the code keeps an opened site out of search.
6. Add the settings to `.env.example` and the README, with how to give someone a code.

### 4. Set up

`getting-started.md` has the settings and the database. The user enters secrets at the host; never ask them to paste one into the chat. Locally, use `GATE=off` for ordinary work.

### 5. Prove it

Run the site as production does (a production build, not the development server), then:

```bash
GATE_ADMIN_PASSWORD=... node <skill>/scripts/check-gate.mjs http://localhost:3000 \
  --paths /,/pricing,/some-file.pdf --open-paths /api/stripe --secret-words "RealName" --switch
```

- `--paths`: one page of each kind, plus something from the public folder. The check also finds the files those pages use, and tries them as a stranger.
- `--secret-words`: the real product name, or anything that must not leak.
- `--switch`: opens the site to everyone for up to a minute. Local and staging only.

Then in a browser: open a personal link, move between pages, and see the visits appear at `/gate`. The check can't press links.

Fix the cause of any failure and run it all again. A gate with a failing check is not done.

### 6. Deploy

Deploy when the user asks. In order:

1. Settings and database at the host.
2. **Close addresses the gate isn't on.** Hosts keep every past deployment at its own address, and those were built without the gate. Turn on the host's protection for them, or delete them. Check one while signed out.
3. Deploy, then run the check against the live address, without `--switch`.
4. Give the user the admin address and how to send the first code.

## Reference Guide

| Topic | Reference | Load when |
|---|---|---|
| Next.js install, existing proxy, versions, reading the visitor | `references/nextjs.md` | The site uses Next.js |
| Vercel with other frameworks, Node server in front, writing an adapter | `references/other-stacks.md` | It doesn't |
| Search, caches, old deployments, callers, people already inside | `references/convert-live-site.md` | The site has ever been public |
| Opening, locking again, removing the gate | `references/launch.md` | Launch mode, or the user asks what happens later |
| How the gate decides, what each rule prevents, limits | `references/how-it-works.md` | Changing gate code, a failing check, or an audit |
| Settings, database, first code | `getting-started.md` | Set up |

## Constraints

### MUST DO
- Put the gate before everything the site serves, with no exceptions but `openPaths`.
- Refuse when unsure: a missing setting or a database that can't answer keeps a locked site locked.
- Run `check-gate.mjs` against a production build after the last change, and again on the live site.
- Check past deployment addresses, public storage buckets and a public repository. The gate covers none of them.
- Say which checks ran, where, and what was not checked.

### MUST NOT DO
- Hide content with a script or a client component. The content has already been sent.
- Leave `_next/static`, images or fonts out of the matcher to save requests. They carry the site's words.
- Block crawlers in `robots.txt` while locked. They must be able to read `noindex` to drop a page.
- Tell pages who is visiting through a request header. Anyone can send one; read the signed cookie.
- Open a path so that something works, without finding out who calls it.
- Open a live site to everyone, deploy, or delete deployments unless the user asked for it.
- Put codes, passwords or secrets in the repo, the chat or a log.

## Output

1. Mode, adapter, and the decisions taken.
2. Files added and changed.
3. Check result, copied as printed: local, then live.
4. Paths left open, what calls each, and how it checks its caller.
5. What the user must do: settings, past deployments, privacy page.
6. How to give someone a code, and how to open the site at launch.

## Handoffs

Advisory. Use these skills when they are available:

- Search, email DNS and headers when the site opens → `devops-deploy-site-readiness`
- A deeper look for ways in → `devops-security-vulnerability-analyst`
- The site's own pages → `design-ux-marketing`

## Knowledge Reference

Access codes, invite links, URL fragments, HMAC-signed cookies, `__Host-` prefix, SameSite, CSRF, open redirects, rate limiting, revocation, Next.js proxy and middleware, Vercel Routing Middleware, reverse proxy, Postgres, X-Robots-Tag, CDN-Cache-Control, certificate transparency, deployment protection, webhooks
