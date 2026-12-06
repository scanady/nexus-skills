# Site Readiness Checklist

The audit catalog. Every check has an ID, what "pass" means, how to verify it, and who usually fixes it (**Agent** = code change, **User** = dashboard/DNS/account, **Decision** = owner must choose first). Severity guide: **P0** breaks indexing, delivery, or trust (wrong host, blocked crawl, mail spoofable) · **P1** significant loss (no social image, no consent where required, no DMARC) · **P2** quality/polish · **P3** optional/nice-to-have.

Probe = `scripts/site_probe.py`, Scan = `scripts/repo_scan.py`. Script statuses (`fail`/`warn`/`info`/`pass`) report what was observed; the **Sev** column here is authoritative. In the report, render owner **User** as "You".

---

## DOM — Domains, hosts, redirects, DNS

| ID | Pass when | Verify | Owner | Sev |
|---|---|---|---|---|
| DOM-1 | Exactly one origin serves 200 (the canonical host). Every other variant (apex/www × http/https) answers a permanent 301/308 to it. | Probe host matrix | Decision → User | P0 |
| DOM-2 | The canonical origin is identical **everywhere**: hosting primary domain, `SITE_URL`/`metadataBase`, `<link rel=canonical>`, `og:url`, `og:image`, JSON-LD `url`/`@id`, sitemap `<loc>`, robots `Sitemap:`, llms.txt links, transactional email links, Search Console sitemap submission, analytics site/domain setting. | Probe (`*-host` checks) + Scan `site_origins_in_code` | Agent + User | P0 |
| DOM-3 | Redirects are permanent, preserve path and query, one hop from any https entry point. `http://apex → https://apex → https://www` (2 hops) is acceptable on Vercel; anything longer is not. | Probe `redirect-*` | User/Agent | P2 |
| DOM-4 | Legacy domains and renamed paths still redirect (301/308, path-preserving) — indefinitely, because old links live in email, calendars, and other sites. | `curl -sI https://old-domain/some/path` | User/Agent | P1 |
| DOM-5 | DNS points at the host's current targets (copy them from the hosting dashboard, not memory). No stray AAAA records pointing elsewhere. CAA (if present) allows the host's issuer (Vercel: `letsencrypt.org`, `sectigo.com`, `pki.goog`). NS ownership is known. | Probe DNS facts, `dig` | User | P0 if wrong, P3 CAA |
| DOM-6 | TLS valid on every host variant; HSTS present (see SEC-1). | Probe | User | P0 |
| DOM-7 | Preview/staging deployments are not indexable: `X-Robots-Tag: noindex` or robots meta on every non-production URL (Vercel adds the header on `*.vercel.app` preview URLs; custom staging domains need it explicitly). Production is indexable. | `curl -sI <preview-url> \| grep -i x-robots` | Agent | P1 |

**Why DOM-2 matters most:** Vercel (and most hosts) default to redirecting the apex to `www` when both are added, while code written from a starter usually hard-codes the apex. The result is a site whose canonical tags, sitemap, and structured data all point at URLs that redirect: Search Console reports "Page with redirect", sitemap "Couldn't fetch", and the favicon and site name never appear. Decide the host once, then make every surface agree.

## CRL — Crawl and index

| ID | Pass when | Verify | Owner | Sev |
|---|---|---|---|---|
| CRL-1 | `robots.txt` is 200 `text/plain`, does not disallow the public site, lists an absolute `Sitemap:` on the canonical host, and has no `Host:` line (non-standard, Yandex-only). Private app areas (`/api/`, `/admin`, signed-in routes) may be disallowed. Never disallow a URL you rely on `noindex` for — crawlers must fetch it to see the noindex. | Probe `robots-*` | Agent | P0/P2 |
| CRL-2 | `sitemap.xml` is 200 XML, lists only canonical, indexable, 200 URLs (no redirects, 404s, noindex pages, query-string duplicates), uses absolute canonical-host URLs, and `lastmod` reflects real content change (not build time — Google ignores lastmod it finds unreliable). `changefreq`/`priority` are ignored by Google; harmless. ≤50,000 URLs / 50 MB per file; use a sitemap index above that. | Probe `sitemap-*` (samples URL status) | Agent | P0/P2 |
| CRL-3 | Every indexable page has a self-referencing absolute canonical on the canonical host. Detail pages must not canonicalize to home. | Probe `--pages` | Agent | P1 |
| CRL-4 | Unknown URLs return a real **404** status (custom page is fine), removed content 404/410, and moved content 301/308. No soft 404s (200 with "not found" text). App has an error boundary. | Probe `real-404` | Agent | P1 |
| CRL-5 | `noindex` exactly where intended: signed-in app, thank-you pages, tokenized share/invite pages, internal search results. Public production pages are indexable (no stray `noindex` from a staging env var). | Probe `home-indexable`, Scan | Agent | P0 |
| CRL-6 | Important pages are reachable through plain `<a href>` links from navigation/footer, server-rendered (content present in initial HTML, not JS-only). | View source / `curl` | Agent | P2 |
| CRL-7 | Trailing-slash policy is consistent (framework default is fine; links, canonicals, and sitemap use the same form). | Probe/`curl -sI` | Agent | P3 |

## MET — Metadata and social previews

| ID | Pass when | Verify | Owner | Sev |
|---|---|---|---|---|
| MET-1 | Unique `<title>` per page (≈50–60 chars, brand via template) and unique meta description (≈120–160 chars) that matches the page. | Probe `--pages`, `title-*` | Agent | P1 |
| MET-2 | `metadataBase` is set; one helper builds canonical + Open Graph + Twitter together per page. **Next.js replaces (does not merge) a page-level `openGraph`/`twitter` object**, so the helper must restate `images`, `siteName`, `type`, `locale`. | Scan `metadataBase`, read helper | Agent | P1 |
| MET-3 | Open Graph: `og:title`, `og:description`, `og:url` (canonical), `og:type`, `og:site_name`, `og:image` absolute **1200×630** PNG/JPEG (1.91:1, ideally < 1 MB, hard cap ~5 MB), `og:image:alt`; `twitter:card=summary_large_image`. Landscape — a portrait image gets center-cropped badly. Pages that are shared (articles, products, launches) get their own image. | Probe `og-*` | Agent | P1 |
| MET-4 | Site name: `WebSite` JSON-LD on the home page with `name` (and `alternateName`, e.g. the domain), plus `og:site_name` and a consistent `<title>` brand — Google's site-name system reads these. | Probe `website-node` | Agent | P2 |
| MET-5 | `<html lang>` set; `viewport` and `charset` present (framework defaults). In Next.js 14+ `themeColor`/`colorScheme` belong in the `viewport` export, not `metadata`. | Probe `html-lang`, Scan | Agent | P2 |
| MET-6 | No starter or placeholder content ("Create Next App", "Next.js Portfolio Starter", "My Portfolio", lorem ipsum, default `next.svg`/`vercel.svg` assets). Shared constants (site description, tagline) match the live copy — stale constants leak into JSON-LD, llms.txt, and feeds. | Scan `starter-*` | Agent | P2 |

## ICO — Favicons, app icons, manifest

| ID | Pass when | Verify | Owner | Sev |
|---|---|---|---|---|
| ICO-1 | **Google Search favicon:** the home page of each hostname has `<link rel="icon">` (or `apple-touch-icon`) to a **square** icon in a Google-supported format — **ICO, PNG, GIF, JPEG, BMP, TIFF, PPM; SVG is not supported for Search** — at least 8×8, recommended > 48×48; use multiples of 48 (48/96/144/192) for crisp rendering. The file and home page are crawlable by Googlebot/Googlebot-Image (not blocked), served on the canonical host, URL stable. Changes take days–weeks; request home-page indexing to speed it up. | Probe `google-favicon`, `google-favicon-cache` | Agent | P1 |
| ICO-2 | Browser/device set: `favicon.ico` containing 16/32/48; `icon.svg` (optional, can adapt to dark mode); `apple-touch-icon` 180×180 opaque PNG (no transparency — iOS renders it on black); web manifest with 192 and 512 PNG (+ a `maskable` 512) and `theme_color`; `theme-color` meta via the `viewport` export. | Probe `icon_links`, Scan conventions | Agent | P2 |
| ICO-3 | Next.js: prefer file conventions (`app/favicon.ico`, `app/icon.(svg\|png)`, `app/apple-icon.(png\|jpg\|tsx)`, `app/manifest.ts`) over hand-written `metadata.icons`. `apple-icon.svg` is **not** emitted. | Scan `apple-icon-svg` | Agent | P2 |

## SD — Structured data (light pass; deep work → `marketing-seo-structured-data`)

| ID | Pass when | Verify | Owner | Sev |
|---|---|---|---|---|
| SD-1 | Home page has `Organization` (business) or `Person` (personal site) + `WebSite`, linked by stable `@id`s on the canonical host (`https://host/#organization`, `#website`). Organization `logo` is square (≥112px; reuse the 180/512 icon, not a wide lockup). `sameAs` lists real profiles. | Probe `jsonld_types`, `jsonld-host` | Agent | P2 |
| SD-2 | JSON-LD parses, describes only visible content, and the renderer escapes `<` (`.replace(/</g, "\\u003c")`) to prevent script breakout. Page-level types (BreadcrumbList, Article/BlogPosting, Product) as relevant. | Probe `jsonld-parse`, Scan `jsonld-escape` | Agent | P2 |

## GEO — AI search and answer engines (light pass; deep work → `marketing-seo-answer-engine`)

| ID | Pass when | Verify | Owner | Sev |
|---|---|---|---|---|
| GEO-1 | The AI-crawler policy is an explicit owner decision recorded in `robots.txt`. Distinguish **answer/search bots** (cite and link you: `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`) from **training bots** (`GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`, `CCBot`, `meta-externalagent`, `Bytespider`). Blocking a vendor's training bot does not block its answer bot. `Google-Extended` does not affect Google Search ranking or inclusion. Verify the CDN/WAF (e.g. Cloudflare "Block AI bots"/Bot Fight Mode) is not silently overriding robots.txt. | Probe `ai_bot_policy`, `answer-bots-blocked` | Decision → Agent | P2 |
| GEO-2 | `/llms.txt` (llmstxt.org proposal; optional, cheap) served as `text/plain`, generated from the same content source as the pages so it cannot drift; `/llms-full.txt` optional for content-heavy sites. | Probe `llms-*` | Agent | P3 |
| GEO-3 | Key facts (product names, prices, offers, locations, people) are server-rendered text and consistent across pages, JSON-LD, and llms.txt. | Read | Agent | P2 |

## ANA — Analytics, consent, privacy (event design and debugging → `marketing-analytics-tracking-plan`)

| ID | Pass when | Verify | Owner | Sev |
|---|---|---|---|---|
| ANA-1 | One analytics stack, chosen deliberately: cookieless (Plausible, Fathom, Vercel Web Analytics) needs no consent banner in most jurisdictions but still needs disclosure; GA4 sets cookies and needs consent handling for EEA/UK/CH visitors. Loaded only in production (env-gated), preview traffic excluded. | Scan `libraries.analytics`, live HTML | Decision → Agent | P1 |
| ANA-2 | Conversion events defined and verified firing: primary CTA clicks, sign-up/waitlist success, contact submit success, outbound "visit product" clicks. URLs sent to analytics have tokens, emails, and secrets stripped. | Realtime/DebugView/Plausible live view | Agent + User | P2 |
| ANA-3 | If GA4/Google tags: **Consent Mode v2** defaults (`ad_storage`, `analytics_storage`, `ad_user_data`, `ad_personalization`) are set to `denied` for EEA/UK/CH **before** any `config` call, and a CMP updates them. Serving AdSense/Google ads to EEA/UK/CH requires a **Google-certified CMP (IAB TCF 2.2)**. Load via `@next/third-parties/google` or `next/script` `afterInteractive`. | Scan `gtag-no-consent`, Tag Assistant | Agent + Decision | P1 |
| ANA-4 | Privacy policy names the processors actually in use (analytics, hosting, email, forms, payments, ads), the cookies/storage set, retention, and a contact. It must not contradict the site (e.g., "no tracking" while GA4 runs). Terms page when selling or accepting accounts. A way to change consent later if a banner exists. | Scan `privacy-*`, read page | Agent | P1 |
| ANA-5 | Real-user performance data is available: CrUX via Search Console (needs traffic), or Vercel Speed Insights/RUM. | Dashboard | User | P3 |

## PRF — Performance

| ID | Pass when | Verify | Owner | Sev |
|---|---|---|---|---|
| PRF-1 | Core Web Vitals "good" at the 75th percentile on mobile: **LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1**. Check PageSpeed Insights (field data if available, else lab) for home and each main template. | PSI / Lighthouse | Agent | P1 |
| PRF-2 | Fonts self-hosted via `next/font` (or equivalent) with `display: swap` and few preloads; LCP image uses `next/image` with `priority`/`fetchPriority="high"` and correct `sizes`; images AVIF/WebP; ad/embed slots reserve space. | Lighthouse, Scan | Agent | P2 |
| PRF-3 | Marketing pages are statically generated (no accidental `cookies()`/`headers()`/`no-store` in a shared layout forcing dynamic rendering); hashed static assets get long-lived `immutable` caching. | `curl -sI` cache headers, build output | Agent | P2 |
| PRF-4 | Third-party scripts are deferred (`afterInteractive`/`lazyOnload`), none render-blocking; analytics is one script, not three. | Lighthouse | Agent | P2 |

## A11Y — Accessibility baseline

Pass when: `<html lang>`, a skip link to `<main id>`, visible `:focus-visible` styles, `prefers-reduced-motion` respected, meaningful `alt` text, form labels and error messages tied to fields, text contrast ≥ 4.5:1 (3:1 large), full keyboard operation. Owner: Agent. Sev: P1 for missing lang/labels/focus, else P2.

## SEC — Security headers and hygiene (deep audits → `devops-security-audit-lead`)

| ID | Pass when | Verify | Owner | Sev |
|---|---|---|---|---|
| SEC-1 | HSTS `max-age` ≥ 1 year (Vercel sends `max-age=63072000` by default). `includeSubDomains` only when every subdomain is HTTPS; `preload` only as a deliberate, hard-to-reverse decision. | Probe `hsts*` | Decision | P2 |
| SEC-2 | Baseline headers on every response: `X-Content-Type-Options: nosniff`; `Referrer-Policy: strict-origin-when-cross-origin`; `Permissions-Policy` denying unused features (`camera=(), microphone=(), geolocation=()`, plus `browsing-topics=()` if you opt out of Topics); clickjacking protection via CSP `frame-ancestors` (+ `X-Frame-Options` for old browsers); `X-Powered-By` removed (`poweredByHeader: false`). | Probe `security_headers` | Agent | P1 |
| SEC-3 | A CSP exists. Minimum static-safe policy: `frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests`. A full `script-src` with nonces forces dynamic rendering in Next.js (nonce issued per request from `proxy.ts`/middleware) — a real cost for marketing sites; choose consciously, roll out with `Content-Security-Policy-Report-Only` first, and remember analytics/ads hosts. | Probe `csp` | Agent + Decision | P2 |
| SEC-4 | Secrets only in hosting env vars; nothing secret behind `NEXT_PUBLIC_`; `.env*` (except `.env.example`) git-ignored — with a `!.env.example` exception so the example is committed; `.env.example` lists every variable name. | Scan `env`, `env-example-ignored` | Agent | P0 if leaked |
| SEC-5 | Every public (anonymous) form/API endpoint: server-side validation, body-size cap, honeypot or Turnstile, **durable** rate limit (database/KV — in-memory maps don't survive serverless instances), fails closed when its provider env var is missing (never shows "thanks" while dropping the message), escapes user input in outgoing HTML email, logs no secrets/PII. The most common failure is no protection at all. | Read handlers, Scan `form-unprotected`, `rate-limit-memory` | Agent | P1 |
| SEC-6 | `/.well-known/security.txt` (RFC 9116) with `Contact` and `Expires` — optional, cheap. | `curl` | Agent | P3 |

## MAIL — Email authentication and deliverability

Decide per domain: **does it send mail? does it receive mail?** (A site that shows `hello@domain` or uses it as From/Reply-To/Stripe support email must receive.)

| ID | Pass when | Verify | Owner | Sev |
|---|---|---|---|---|
| MAIL-1 | **Sending domain:** exactly one SPF TXT record listing every sender, ≤ 10 DNS lookups, ending `~all` or `-all`; DKIM published for each sender (provider selector, e.g. `resend._domainkey`, `selector1/2` for Microsoft 365, `google` for Workspace); return-path/bounce subdomain per provider (Resend/SES use `send.` with its own SPF and MX). From address on a verified domain (never `onboarding@resend.dev`). | Probe `spf-*`, `dkim`, `dig` | User | P1 |
| MAIL-2 | **DMARC** at `_dmarc.domain` for every domain (sending or not). Rollout: `p=none; rua=mailto:…` → review aggregate reports for 2–4 weeks → `p=quarantine` → `p=reject`. Gmail, Yahoo, and Microsoft require DMARC + SPF/DKIM alignment for bulk senders (≥ 5,000/day) and expect authentication from everyone. | Probe `dmarc*` | User + Decision | P1 |
| MAIL-3 | **Receiving:** MX records exist for every address on the domain that the site shows or uses as From/Reply-To, billing, or support contact, and a test message actually arrives. | Probe `published-address-no-mx` / `mx`, Scan `published_addresses`, send a test | User | P0 if any address is shown or used |
| MAIL-4 | **Domain confirmed to send no mail from any service:** `v=spf1 -all` and `v=DMARC1; p=reject;`. **Domain that receives no mail and shows/uses no address:** null MX `0 .` (RFC 7505). Never null-MX a domain with a published address. Receiving through a forwarder doesn't make the domain a sender, so `-all` stays — unless you reply "as" the address through a provider's SMTP, which makes it a sending domain (add that provider to SPF/DKIM). | Probe | User + Decision | P2 |
| MAIL-5 | Bulk/marketing mail: one-click unsubscribe (`List-Unsubscribe` + `List-Unsubscribe-Post`, RFC 8058), spam complaint rate < 0.3% (aim < 0.1%). Transactional-only senders are exempt from the unsubscribe header. | Provider docs / Postmaster Tools | User | P2 |
| MAIL-6 | Optional hardening: MTA-STS + TLS-RPT for receiving domains; BIMI (needs `p=quarantine/reject` and usually a VMC/CMC). | `dig` | User | P3 |
| MAIL-7 | The contact form delivers end to end on production (submit → inbox), sets `reply-to` to the visitor, and shows a real error on failure. | Live test | Agent + User | P1 |

## CON — Consoles and accounts

| ID | Pass when | Verify | Owner | Sev |
|---|---|---|---|---|
| CON-1 | Google Search Console **Domain property** (DNS TXT verification; covers all hosts and protocols). Sitemap submitted as the exact canonical URL (`https://www.example.com/sitemap.xml`). Home page URL-Inspected → "Request indexing" after host/icon fixes. Page indexing, HTTPS, and Core Web Vitals reports checked after a few days. | GSC; Probe `google_site_verification_txt` | User | P1 |
| CON-2 | Bing Webmaster Tools set up (fastest: "Import from Google Search Console"); sitemap submitted. IndexNow optional (Bing/Yandex/Seznam/Naver; Google does not use it): key file at `/<key>.txt`, ping on deploy. | BWT | User (+Agent for IndexNow) | P2 |
| CON-3 | Analytics property configured for the canonical domain; internal/preview traffic excluded; key events/goals defined. | Dashboard | User | P2 |
| CON-4 | Social previews re-scraped and correct: LinkedIn Post Inspector, Facebook Sharing Debugger ("Scrape Again"), opengraph.xyz; X caches cards per URL for days. | Tools | User | P2 |
| CON-5 | Domain hygiene: registrar auto-renew on, registrar lock on, 2FA on registrar/DNS/hosting; DMARC report mailbox monitored. | Registrar | User | P2 |

## DEP — Deploy and environment

| ID | Pass when | Verify | Owner | Sev |
|---|---|---|---|---|
| DEP-1 | Production and Preview env vars set in the host for every name in `.env.example`; previews derive their own URL (`VERCEL_BRANCH_URL`/`VERCEL_URL`) so OG images and links resolve, and send no real email (allowlist). | Host dashboard, Scan `env-undeclared` | User + Agent | P1 |
| DEP-2 | Lint, typecheck, and production build pass in CI on every PR. | CI | Agent | P2 |
| DEP-3 | Launch docs exist in the repo (DNS as applied, providers, env names, runbook) and match reality. | Read `docs/` | Agent | P3 |
