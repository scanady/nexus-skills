---
name: devops-deploy-stealth-site
disable-model-invocation: false
description: 'Put a whole website behind a locked page that opens with a personal access code or link, and open the locked site to everyone at launch. One file added to the site and two settings: no database, no outside service. Works for new and live sites on Vercel, Netlify and Cloudflare. Use when asked to "make this a stealth site", "put my site behind an access code", "hide the site until launch", or "lock the site and give investors a code". Not for user accounts or sign-in.'
license: MIT
metadata:
  author: scanady
  version: "1.0.0"
  domain: devops
  triggers: password protect my whole website, build a private site only invited people can open, send someone a private link to my site, unlock my site for launch, take my public site private, check that my locked site does not leak, turn off someone's access code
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

- **`gate.ts`**, one file in front of every request: pages, scripts, images, files and data.
- **A locked page**, the same at every address, real or not. It loads nothing, so it hints at nothing.
- **Personal codes**, such as `K7QM-4XRD-9TBW`, or a link that enters the code. Each can have a last day.
- **Two settings at the host**: one secret, and the list of people and codes. Changing either takes a redeploy.

No storage, so no admin page and no visit reports. The host's log shows who used a code and which pages they opened. Say this when the user expects more.

It keeps out people without a code. It can't stop someone with one from sharing it or copying what they see.

## Modes

Pick one. State it in one line.

| Mode | User wants | Do |
|---|---|---|
| **Create** | A new site that starts out private | The workflow. Add the gate before the first deployment |
| **Convert** | A live site made private | The workflow, with `references/convert-live-site.md` |
| **People** | To add someone, or shut someone out | `getting-started.md` |
| **Launch** | The site opened to everyone | `references/convert-live-site.md`, last section |
| **Audit** | To know whether a gate holds | Step 4, then report. Change nothing until asked |

## Workflow

### 1. Look

Read the repo before asking anything:

- Framework, version and host. `references/platforms.md` picks the adapter.
- Anything that already runs before requests: `proxy.ts`, `middleware.ts`, edge functions.
- A Content-Security-Policy, in code or host settings. `form-action 'none'` stops the locked page from sending a code.
- Callers that aren't a person with a browser: payment webhooks, scheduled jobs, mobile apps, feeds. They stop working unless listed in `openPaths`.
- Whether the site is live, with visitors or search results to lose.

### 2. Agree

Ask once, for what the repo can't answer, and offer the default:

- What a stranger may learn: title, message, a logo, or nothing. Default: a neutral title and a code box.
- Whether people without a code get a way to ask for one. Default: no.

Tell the user that names and pages go to the host's log, and that the locked page says so. If they don't want that, remove the two `console.log` lines and the notice together.

### 3. Build

1. On a branch, copy `assets/gate.ts` and the adapter for the platform. They belong to the site from then on.
2. Set the words and `openPaths` at the top of `gate.ts`. Restyle `lockedPage` to suit the brand, unless the user wants it anonymous.
3. For each path in `openPaths`, confirm in the code that it checks its own caller, such as a webhook signature. If it doesn't, report it and leave it closed.
4. Take `noindex` and `robots.txt` blocks out of the site's own code. The gate sends its own while locked; one left behind keeps an opened site out of search.
5. Copy `assets/gate-code.mjs` into the site's scripts folder, and put how to add and remove people in its README.

### 4. Prove it

Run the site as production does, with a test entry in `GATE_CODES`, then:

```bash
GATE_TEST_CODE=XXXX-XXXX-XXXX node <skill>/scripts/check-gate.mjs http://localhost:3000 \
  --paths /,/pricing,/some-file.pdf --open-paths /api/stripe --secret-words "RealName"
```

Give `--paths` one page of each kind, plus something from the public folder. The check also finds the files those pages use and tries them as a stranger.

Then enter a code and open a personal link in a real browser. The check can't see a security policy that blocks the form.

Fix the cause of any failure and run it all again. A gate with a failing check is not done.

### 5. Deploy

When the user asks:

1. The user enters the settings at the host, for each environment that should work. `getting-started.md` has them. Never ask for a value in the chat.
2. **Close the addresses the gate isn't on.** Hosts keep every past deployment at its own address. Those have no gate, or an old list of codes. Turn on the host's protection for them, or delete them. Open one while signed out to check.
3. Deploy, then run the check on the live address.

## Reference Guide

| Topic | Reference | Load when |
|---|---|---|
| Where the files go on Next.js, Vercel, Netlify, Cloudflare | `references/platforms.md` | Building |
| Search, caches, callers, old copies; opening at launch | `references/convert-live-site.md` | The site has been public, or is about to be |
| How it decides, limits, failing checks | `references/how-it-works.md` | Changing gate code, a failing check, or an audit |
| Settings, adding and removing people | `getting-started.md` | Setting up, or People mode |

## Constraints

### MUST DO
- Put the gate before everything the site serves, with no exceptions but `openPaths`.
- Make codes with `gate-code.mjs`. Length is the only thing between a guesser and the site.
- Keep a mistake closed: a missing or wrong setting refuses everyone.
- Run the check after the last change, and again on the live site.
- Say which checks ran, where, and what was not checked.

### MUST NOT DO
- Hide content with a script or a client component. It has already been sent.
- Leave `_next/static`, images or fonts out of the matcher. They carry the site's words.
- Accept short or made-up codes such as `LAUNCH`. There is nothing to slow down guessing.
- Block crawlers in `robots.txt` while locked. They must read `noindex` to drop a page.
- Add a database, storage or another service to the gate. If the user needs an admin page or reports, say that this skill doesn't do that.
- Put codes or the secret in the repo, the chat or a log.
- Deploy, open a live site, or delete deployments unless the user asked for it.

## Output

1. Mode, platform, and the decisions taken.
2. Files added and changed.
3. Check result, copied as printed: local, then live.
4. Paths left open, what calls each, and how it checks its caller.
5. What the user must do: settings, past deployments.
6. How to add someone, shut someone out, and open the site.

## Handoffs

Advisory. Use these skills when they are available:

- Search, email DNS and headers when the site opens → `devops-deploy-site-readiness`
- A deeper look for ways in → `devops-security-vulnerability-analyst`
- The site's own pages → `design-ux-marketing`

## Knowledge Reference

Access codes, URL fragments, HMAC-signed cookies, Web Crypto, `__Host-` prefix, open redirects, Next.js proxy and middleware, Vercel Routing Middleware, Netlify Edge Functions, Cloudflare Pages Functions, Content-Security-Policy, X-Robots-Tag, CDN-Cache-Control, deployment protection, webhooks
