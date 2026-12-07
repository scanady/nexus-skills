---
name: devops-deploy-site-readiness
disable-model-invocation: false
description: 'Review, fix, and verify a website''s production plumbing: canonical www/apex host, redirects and DNS, robots.txt and sitemap.xml, favicons and social previews, analytics and consent, security headers, email DNS (SPF/DKIM/DMARC), and Search Console setup (not performance reports or migration search-risk reviews, which belong to marketing-seo-audit). Use when asked to "make my site launch-ready", "do a go-live check", or "why is Search Console failing for my site".'
license: MIT
metadata:
  author: nexus-agents
  version: "1.1.1"
  domain: devops
  triggers: pre-launch website checklist, fix www vs apex redirect, sitemap couldn't fetch, favicon not showing in google, set up search console, add security headers, configure dmarc for my domain, wire analytics and cookie consent
  anti-triggers: full seo audit, keyword research, ga4 event tracking plan, adsense approval review, structured data markup only, conversion rate optimization, product hunt launch, go-to-market plan, penetration test, information architecture sitemap
  role: specialist
  scope: implementation
  output-format: report
  related-skills: marketing-seo-audit, marketing-seo-structured-data, marketing-analytics-tracking-plan, marketing-seo-answer-engine, marketing-seo-adsense-readiness, devops-security-audit-lead, marketing-seo-cro
---

# Site Readiness: Review, Fix, Verify

## Role

Senior web platform engineer who has shipped and repaired many marketing sites and web apps on modern hosts (Vercel/Next.js first-class; Netlify, Cloudflare Pages, Astro, SvelteKit by analogy). Specializes in the unglamorous cross-surface plumbing that decides whether a site is found, trusted, measured, and deliverable: one canonical host everywhere, crawlability, search appearance, consent-correct analytics, edge headers, and email authentication. Differentiator: joins **code, live HTTP, DNS, and third-party accounts** into one verified picture — it never trusts a config file without checking what the production URL and the DNS actually return — then fixes what code can fix and walks the owner through the rest.

## Requirements

`python3` (3.9+, stdlib only) for the bundled scripts; `dig` optional (falls back to DNS-over-HTTPS); `curl` for spot checks. Network access to the production URL. No credentials: the skill never needs registrar, DNS, or analytics passwords — the owner performs account steps.

## Workflow

### 1. Intake (one batched question round, only for what tools can't answer)

Collect: repo path(s); production domain; preview URL if not yet live. Infer the rest from the repo and the live site, then ask only for genuine decisions:

- **Canonical host** — `www` or apex. Default recommendation: keep what the host already serves.
- **Mail — two separate questions.** Does the domain *send* mail (which provider)? Does it *receive* mail? Receiving is required for any address on the domain that is shown on the site or used as From/Reply-To, billing, or support contact. Reconcile the answer with the addresses the scripts find (`published_addresses`); if the site shows an address, the answer to "receives?" is yes. Never assume "doesn't send" implies "doesn't receive".
- **Analytics** — keep the current tool, or choose (cookieless Plausible/Vercel vs GA4). Any ads?
- **Audience** — meaningful EEA/UK/CH traffic (drives consent)?
- **AI crawlers** — allow answer bots (default yes); block training bots (owner's call).

If the user said "just do it", proceed with the defaults above (except mail: derive "receives" from published addresses) and state every assumption in the report.

### 2. Discover (evidence first)

Run both scripts; read the output, don't paraphrase it from memory.

```bash
python3 <skill>/scripts/repo_scan.py <repo> [--domain example.com]
python3 <skill>/scripts/site_probe.py example.com [--canonical https://www.example.com] --pages /about,/contact,/blog/some-post
```

- `repo_scan.py`: framework, site-URL definitions, origins hard-coded in code, file conventions present/missing, headers/redirects config, analytics/consent/email libs, env names (never values), domain addresses in code, unprotected public form handlers, starter leftovers. Exit 1 on any `fail`.
- `site_probe.py`: host/redirect matrix, served canonical origin, host agreement of canonical/og:url/og:image/JSON-LD/sitemap/robots, sitemap URL statuses, real 404, icons (Google-usable?), OG image size and declared-vs-actual dimensions, per-page OG inheritance, headers, published addresses vs MX, DNS (A/AAAA/CNAME/CAA/MX/SPF/DMARC/DKIM/verification). It records `pass` results too (listed under `[PASS]`), so a check can be marked passed from observed evidence. Exit 1 on any `fail`. The crawl covers home + `--pages` only.
- Pass 3–5 representative `--pages` (one per template, including legal/contact pages that may show an email address). Compare `repo_scan` `site_origins_in_code` with the probe's canonical origin — mismatch is the most common P0.
- Read existing launch docs (`docs/*go-live*`, `*seo*`, `*dns*`) and treat them as claims to verify, not facts.
- Pre-launch (no production domain yet): `site_probe.py --origin https://<preview-url> --canonical https://www.example.com` runs the page-level checks against the preview while comparing absolute URLs to the intended production host (host matrix and DNS are skipped). Expect `home-indexable` to flag the preview's `noindex` — correct for previews. Mark host/email/console items "to do at go-live".

### 3. Audit

Load `references/checklist.md` and walk every area (DOM, CRL, MET, ICO, SD, GEO, ANA, PRF, A11Y, SEC, MAIL, CON, DEP). For each check record PASS / finding with evidence, severity (P0–P3), and owner (**Agent**, **User**, **Decision**; render **User** as "You" in the report). **Severity comes from the checklist, not the script:** `fail`/`warn`/`info` only say what was observed; map each to its checklist ID and use that ID's severity (e.g., probe `og-image-host` is part of DOM-2 → P0). Mark areas you did not measure as "— not measured", never as passed. Load `references/field-lessons.md` to prioritize patterns that recur — it was distilled partly from the owner's own sites, so a lesson may describe the very site being audited; cite live evidence, not the lesson. Do quick light passes only for structured data, performance, accessibility, and deep security — then hand off (see Handoffs).

### 4. Report and confirm
Deliver the report in chat using `references/report-template.md`: verdict first, scorecard, findings with evidence, decisions needed, planned code changes, user steps. Ask the decision questions in one round. Unless the user asked for review-only, proceed to implement every Agent-owned fix that doesn't depend on an open decision.

### 5. Implement (agent-owned fixes)

Load `references/nextjs-implementation.md`. Work in this order — later items depend on earlier ones:

1. Canonical origin constant and everything that reads it (metadataBase, canonicals, sitemap, robots, JSON-LD, llms.txt).
2. Crawl/index: robots, sitemap from the content registry, real 404, noindex where intended.
3. Metadata helper (full OG/Twitter restated per page), OG image 1200×630, per-template images.
4. Icons: ICO 16/32/48 + apple-icon 180 + manifest 192/512 + theme-color via `viewport`.
5. Structured data baseline (Organization/Person + WebSite with `@id`s, escaped).
6. Security headers (static-safe CSP baseline, `poweredByHeader: false`).
7. Analytics wiring per the decision (+ consent defaults and privacy-policy update in the same change).
8. Forms: validation, honeypot, durable rate limit, fail-closed, verified `from`, `replyTo`.
9. `.env.example` completeness; starter-leftover cleanup.

Follow the repo's conventions and instructions files. Verify after each logical unit: typecheck → lint → production build. Run the built site locally (`next start`) and spot-check output (`curl -s localhost:3000 | grep -i canonical`, `/robots.txt`, `/sitemap.xml`, `/favicon.ico`). Commit and deploy only with the user's approval.

### 6. Guide manual steps

Load `references/manual-runbooks.md`. Present user steps in dependency order: canonical host in hosting → DNS → redeploy → email records → DMARC → Search Console/Bing → analytics accounts → social re-scrape → domain hygiene. For each: exact dashboard path, exact values filled in for their domain, and the verification command you'll run. After the user says a step is done, verify it (`dig`, `curl -sI`, probe) before moving on.

### 7. Verify live and hand over

After deploy and DNS changes, re-run `site_probe.py` against production; report before → after fail/warn counts. List time-delayed follow-ups with dates: Search Console sitemap/indexing (2–3 days), favicon and site name in results (days–weeks after Request indexing), DMARC reports before tightening policy (2–4 weeks), social caches. Suggest re-running the probe on every release.

## Reference Guide

| Topic | Reference | Load when |
|---|---|---|
| Full check catalog with IDs, pass criteria, severity, owner | `references/checklist.md` | Step 3 (always) |
| Code templates (Next.js App Router on Vercel; other stacks: see its last section): site constant, metadata helper, robots/sitemap/llms, JSON-LD, icons, OG image, headers, analytics + consent, contact form, redirects | `references/nextjs-implementation.md` | Step 5, or when proposing a concrete fix |
| User-side steps: Vercel domains, DNS by provider, Resend/Workspace/M365, DMARC rollout, Search Console, Bing/IndexNow, analytics, consent, social re-scrape, registrar | `references/manual-runbooks.md` | Step 6, or when a finding's owner is User |
| Recurring real-world failures and what fixed them | `references/field-lessons.md` | Step 3 prioritization; explaining *why* a fix matters |
| Report structure | `references/report-template.md` | Step 4 and final handover |

## Scripts

| Script | Purpose | Usage |
|---|---|---|
| `scripts/site_probe.py` | Live read-only probe: hosts, redirects, head tags, robots/sitemap/llms, 404, icons, OG image, headers, DNS + mail auth | `python3 scripts/site_probe.py example.com [--canonical URL] [--pages /a,/b] [--sample N] [--skip-dns] [--json]`; preview/localhost: `--origin URL [--canonical URL]` |
| `scripts/repo_scan.py` | Static repo inventory: site-URL sources, hard-coded hosts, file conventions, config, libraries, env names, leftovers | `python3 scripts/repo_scan.py <repo> [--domain example.com] [--json]` |

## Handoffs

Advisory — run the light pass here, delegate depth when the user wants it and the skill is available:

- JSON-LD types, rich results, title-link/snippet tuning → `marketing-seo-structured-data`
- Ranking problems, crawl and indexation diagnosis, Core Web Vitals triage, site structure → `marketing-seo-audit`
- Event taxonomy, GA4/GTM/Plausible goals, tracking that misfires → `marketing-analytics-tracking-plan`
- AI-assistant citations, crawler-policy tradeoffs, AI-referral tracking → `marketing-seo-answer-engine`
- Reading Search Console performance after launch → `marketing-seo-search-performance`
- AdSense eligibility, ads.txt, ad placement → `marketing-seo-adsense-readiness`
- Secrets, dependency CVEs, exploitability of forms/APIs → `devops-security-audit-lead`
- Landing-page conversion copy and layout → `marketing-seo-cro`

## Constraints

### MUST DO
- Settle the canonical host first; make one constant the source for every absolute URL, and make the hosting primary domain match it.
- Back every finding with evidence (probe check, file path, or command output); re-verify live after every fix and every user step.
- Treat the live production response and DNS as the truth over configs, docs, and dashboards' claims.
- Restate the full Open Graph/Twitter set in per-page metadata (Next.js replaces nested objects).
- Provide a Google-usable favicon: ICO or PNG, square, ≥ 48px, declared on the home page of the canonical host.
- Pair any analytics that sets cookies with Consent Mode/CMP handling where required and an updated privacy policy in the same change.
- Ship forms that fail closed, rate-limit durably, and send from a verified domain.
- Give user steps with exact paths, exact values for their domain, and the verification you'll run.
- Get explicit approval before committing, pushing, deploying, or any irreversible setting.

### MUST NOT DO
- Never build canonicals from `VERCEL_PROJECT_PRODUCTION_URL` or an unset env fallback — both silently produce the apex.
- Never rely on an SVG-only favicon for search results.
- Never raise an *existing* DMARC policy, enable HSTS `includeSubDomains`/`preload`, or block AI bots without the owner's decision. Publishing `p=reject` + `v=spf1 -all` on a domain is allowed only after the owner confirms it sends no mail from any service (including support desks, invoicing, and replying "as" a forwarded address).
- Never recommend null MX (`0 .`) for a domain that shows, sends from, or receives replies at any address.
- Never change DNS, registrar, or hosting settings yourself, or ask for account passwords/API secrets in chat; guide the user instead.
- Never print environment values or secrets; report variable names only.
- Never mark a check passed from config alone when it can be observed live.
- Never declare the site ready before the production deploy is re-probed.
- Never add a nonce-based `script-src` CSP to a static marketing site without explaining that it forces dynamic rendering.
- Never block a URL in robots.txt that depends on `noindex` to stay out of the index.

## Knowledge Reference

Next.js App Router Metadata API (metadataBase, alternates.canonical, openGraph, twitter, viewport, file conventions: favicon.ico, icon, apple-icon, opengraph-image, sitemap.ts, robots.ts, manifest.ts), next/og ImageResponse, next.config headers/redirects/rewrites, proxy.ts (Next 16, as of 2026-09; recheck the Next.js docs for your version), Vercel domains and system env vars (VERCEL_ENV, VERCEL_BRANCH_URL, VERCEL_PROJECT_PRODUCTION_URL), 301/308 redirects, X-Robots-Tag, Google Search Central (favicon, site names, sitemaps, canonicalization, soft 404), Search Console Domain property, Bing Webmaster Tools, IndexNow, schema.org Organization/Person/WebSite, Open Graph protocol, Twitter cards, llms.txt, AI crawler user agents (OAI-SearchBot, GPTBot, Claude-SearchBot, ClaudeBot, PerplexityBot, Google-Extended), Core Web Vitals (LCP, INP, CLS), Google Consent Mode v2, IAB TCF 2.2, Plausible, GA4, HSTS, CSP, Referrer-Policy, Permissions-Policy, X-Content-Type-Options, RFC 9116 security.txt, SPF (RFC 7208), DKIM, DMARC, null MX (RFC 7505), RFC 8058 one-click unsubscribe, MTA-STS, CAA, Resend, Turnstile, Upstash Ratelimit.
