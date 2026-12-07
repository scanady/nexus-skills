# Field Lessons (Next.js on Vercel, with Resend for email)

The examples below come from one stack. The failure patterns carry over to other hosts; the exact settings do not.

Failure patterns observed across real production sites (Next.js on Vercel: a consultancy site, a data/reference product with ads, a consumer web app with auth/payments/email, a personal profile site, a coaching-firm site, a waitlist landing page). Use them to prioritize: each one recurred or cost real time.

## Hosts and domains

1. **Apex in code, www served (4 of 6 sites).** Adding both domains in Vercel made `www` primary and redirected the apex, while `metadataBase`/`SITE_URL`/`baseUrl` from the starter said the apex. Every canonical, `og:url`, sitemap `<loc>`, robots `Sitemap:`, and JSON-LD `@id` pointed at a redirecting URL. Symptoms: Search Console sitemap "Couldn't fetch", "Page with redirect", no favicon or site name in results. Fix order: pick the host → set Vercel primary → set the one constant → redeploy → resubmit the exact canonical sitemap URL → Request indexing on home.
2. **An env var masked the bug.** `SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://apex"` — the env var was never set in Production and `.env.example` didn't list it, so the fallback (wrong host) shipped. List every URL env var in `.env.example`; prefer a hard-coded canonical constant.
3. **`VERCEL_PROJECT_PRODUCTION_URL` is the shortest custom domain** — the apex even when `www` is primary. Don't build canonicals from it.
4. **Legacy domain left dark.** After a rename, the old subdomain resolved to Vercel but returned 404 while docs promised a permanent redirect; old invite, calendar, and share links broke. Keep old domains attached and redirecting.
5. **Docs drifted from DNS.** "DNS as applied" docs disagreed with reality after changes; one spec still named the wrong host. Re-verify docs against `dig` during every review.

## Search appearance

6. **SVG-only favicon never appears in Google.** Google Search does not support SVG favicons. The site whose favicon *did* appear declares a multi-size `favicon.ico` (16/32/48) + `icon.svg` + 180px `apple-icon` via Next file conventions; its ICO was added after the SVG alone, and the favicon showed afterwards.
7. **`apple-icon.svg` is silently ignored** by Next.js (must be PNG/JPG or `.tsx`); the live page had no apple-touch-icon.
8. **Page-level `openGraph` replaces the root object** in Next.js; pages that set `openGraph` without `images` lost the social image. One helper that restates the full OG/Twitter set fixed it on every site that had it.
9. **Portrait or missing OG images.** A 928×1152 portrait image on a large card crops badly; one site used `summary_large_image` with no image at all; another had OG images only on posts, not the home page.
10. **Subpages inherited the home `og:url`/`og:title`** because only `<title>` was set per page — every shared link previewed as the home page.
11. **Starter leftovers shipped:** "Next.js Portfolio Starter" in the dynamic OG fallback, "My Portfolio" as the RSS title, `next.svg`/`vercel.svg` in `public/`. Grep for them.
12. **Stale shared constants:** the site description constant kept old positioning after a copy rewrite, leaking into JSON-LD, llms.txt, and the default description.
13. **`lastmod = new Date()` on every build** makes sitemap dates meaningless; Google then ignores them.
14. **Non-standard robots `Host:`** lines appeared on several sites — harmless to Google but noise; remove.
15. **SEO plumbing came last.** On most sites metadata, sitemap, robots, JSON-LD and llms.txt were retrofitted near launch across every page. Building the helper and registry first is far cheaper.

## Analytics, consent, privacy

16. **GA4 added without consent or disclosure** on two sites; one privacy page literally said "we do not run tracking" while GA4 ran.
17. **GA4 "cookieless until consent" was replaced within hours by Plausible** on one app and with a later redesign on another: the consent machinery cost more than the data was worth. Cookieless analytics + first-party proxy (`next.config` rewrite) + path allowlist + query stripping was the durable pattern.
18. **AdSense in EEA needs Google's certified CMP.** The working pattern: always render the `google-adsense-account` meta (so review can verify), load ads `afterInteractive` (an early loader mutated the DOM and broke hydration), set non-personalized flag from stored choice before loading, and suppress the site's own banner when Google's CMP reports `gdprApplies` so visitors see one prompt.
19. **Cloudflare Bot Fight Mode would block invited AI answer bots** even with robots.txt allowing them; keep it off or allow-list.

## Security and forms

20. **Security headers absent on 4 of 6 sites;** one app graded D (only Vercel's default HSTS). A static-safe baseline (`frame-ancestors`, `object-src 'none'`, `base-uri`, nosniff, Referrer-Policy, Permissions-Policy) costs nothing and keeps pages static; a nonce CSP forces dynamic rendering, so it was deliberately skipped on the ad-supported site.
21. **In-memory rate limits** in serverless handlers don't hold across instances; the app that moved limits into the database stayed protected.
22. **A form that "succeeded" while dropping messages:** when the webhook env var was missing, the handler still redirected to /thank-you — on a site that had removed its email address in favour of the form. Fail closed.
23. **No form had bot protection** (honeypot/Turnstile) or durable rate limiting on 4 sites.

## Email

24. **Published address with no MX.** `hello@` was the From, contact, and Stripe support address, but the apex had no MX — nothing could be received.
25. **No DMARC anywhere except a registrar default** (GoDaddy auto-adds `p=quarantine` with its own `rua`) and one `p=none` without reports. Non-sending brand domains had no SPF/DMARC, so they were spoofable.
26. **Launch gate that worked:** the app's milestone was declared done only after the email provider domain verified and test messages to Gmail and Outlook showed SPF/DKIM/DMARC pass. Keep that gate.
27. **Sign-in codes in the subject/preview text** leak into notification previews; keep secrets in the body.

## Operations

28. **Preview deployments emailed real users** until an allowlist was added; previews need their own `APP_URL` (`VERCEL_BRANCH_URL`) and a send allowlist.
29. **Soft 404s:** not-found screens returned 200 until a "helpful 404 with real status codes" change.
30. **Vercel Marketplace env vars are "Sensitive"** — `vercel env pull` writes `[SENSITIVE]`; copy values from the integration's Storage tab.
31. **"GoDaddy email" is usually Microsoft 365.** MX `*.mail.protection.outlook.com` on a GoDaddy-registered domain means GoDaddy-resold M365: DKIM is enabled in GoDaddy's email admin or Microsoft Defender, and SPF stays `include:spf.protection.outlook.com`. A `p=none` DMARC record never changes delivery; it only starts reports.
32. **Site on Vercel, DNS at GoDaddy:** `vercel dns add` would have been silently ignored; email/verification records belong at the registrar's DNS.
33. **Adding `@vercel/analytics` hit ERESOLVE** via its optional SvelteKit peer; `--legacy-peer-deps` then pruned another workspace's test peers from the lockfile. Check `git diff package-lock.json` for removed packages after any forced install.
34. **Real Turnstile keys never issued a token to an automated browser** (headless or headed, CDP-driven): the widget iframe loaded, the token stayed empty. Prove the code path locally with Cloudflare's test keys (pass and fail secrets), then ask the owner for one real submission in production. To see Plausible's pageview (`202`), attach request listeners *before* navigation.
