# Manual Runbooks (user-owned steps)

Guide the user through these one at a time. For each step: say **where** (exact dashboard path), **what** (exact values filled in for their domain), and **how we'll verify** (the command you will run after they say "done"). Never ask for passwords or API secrets in chat; the user enters them in the provider's UI or their own `.env`.

Dashboards move. If a menu path below doesn't match what the user sees, search the provider's docs for the current path rather than guessing.

---

## R1. Choose and enforce the canonical host (Vercel)

**Decide:** `www.example.com` or `example.com`. Recommend keeping whatever the host already serves (avoids re-verification and redirects churn) unless the brand strongly prefers the other. `www` is slightly more flexible (CNAME-able, cookie-scoped); apex is shorter. Either is fine — consistency is what matters.

1. Vercel → Project → **Settings → Domains**.
2. Ensure both `example.com` and `www.example.com` are added.
3. On the chosen host: no redirect (it is the production domain). On the other: **Edit → Redirect to** the chosen host, status **308 Permanent**.
4. Legacy domains (old brand, old subdomain): add them to the same project and set **Redirect to** the canonical host (path is preserved).

Verify: `curl -sI https://example.com/ ; curl -sI https://www.example.com/` → one 200, one 308 with `location:` the canonical origin. Then run the probe.

## R2. DNS records for the web host

Copy the exact values Vercel shows in **Settings → Domains** (it may show project-specific IPs/CNAME targets; the classic values are apex `A 76.76.21.21` and `www CNAME cname.vercel-dns.com`).

**Hosting ≠ DNS.** "Hosted on Vercel" says nothing about where DNS lives. Check `dig +short NS <domain>` (or `npx vercel domains inspect <domain>`: Registrar "Third Party" with non-Vercel current nameservers). Records added with `vercel dns add` are ignored unless the nameservers are Vercel's. Moving nameservers moves *every* record (MX, SPF, DKIM, Microsoft/GoDaddy verification TXT), so copy all of them first; never move nameservers just to add one record.

| Where DNS is hosted | Steps |
|---|---|
| **Vercel DNS** (nameservers `ns1/ns2.vercel-dns.com`) | Records are created automatically when the domain is added. Add other records (email, verification) under Vercel → Domains → the domain → DNS Records. |
| **GoDaddy** (`*.domaincontrol.com`) | My Products → Domain → **DNS** → Manage. Edit the `@` A record and `www` CNAME to Vercel's values. Remove GoDaddy "parked" A records and any conflicting AAAA. GoDaddy may have added a default `_dmarc` — review it (R5). |
| **Cloudflare** | DNS → Records. For Vercel targets use **DNS only (grey cloud)**; proxying in front of Vercel causes double CDN, cert and redirect issues. If proxy is required, use SSL "Full (strict)". Check **Security → Bots / AI Crawl Control**: Cloudflare can block AI crawlers by default, overriding robots.txt. |
| **Namecheap / Squarespace / other** | Advanced DNS → set the same A/CNAME values; delete URL-forwarding records that conflict. |

Optional CAA (restricts certificate issuers): `0 issue "letsencrypt.org"`, `0 issue "sectigo.com"`, `0 issue "pki.goog"` (current Vercel issuers — confirm in Vercel docs). Adding CAA that omits the host's issuer breaks certificate renewal.

Verify: `dig +short A example.com`, `dig +short CNAME www.example.com`, `dig +short CAA example.com`.

## R3. Email: sending domain with Resend (similar for Postmark/SendGrid/SES)

1. Resend → **Domains → Add domain** → `example.com` (Resend uses the `send.` subdomain for return-path).
2. Add the records it lists exactly: DKIM `resend._domainkey` TXT, `send` MX (`feedback-smtp.<region>.amazonses.com`, priority 10), `send` TXT SPF `v=spf1 include:amazonses.com ~all`.
3. Click **Verify**; wait for all green.
4. Set the app's `from` to an address on the verified domain (e.g. `Example <hello@example.com>`); remove any `onboarding@resend.dev` fallback.

Verify: `dig +short TXT resend._domainkey.example.com`, `dig +short TXT send.example.com`; send a test to a Gmail address → "Show original" → SPF, DKIM, DMARC all PASS.

## R4. Email: receiving mailbox (MX)

If any address on the site must receive mail (contact address, From/Reply-To, Stripe support email):

- **Google Workspace:** Admin → Apps → Gmail → setup; MX `1 smtp.google.com`; then turn on DKIM (Admin → Gmail → Authenticate email → selector `google`) and add `include:_spf.google.com` to the apex SPF.
- **Microsoft 365:** MX `0 <tenant>-com.mail.protection.outlook.com`; SPF `include:spf.protection.outlook.com`; enable DKIM in Defender (CNAMEs `selector1/selector2._domainkey`).
- **Forwarding only** (cheapest way to make a published address work). Confirm current values in the provider's dashboard before giving them to the user:
  - **ImprovMX:** MX `10 mx1.improvmx.com`, `20 mx2.improvmx.com`; add `include:spf.improvmx.com` to SPF only if you will *send* through ImprovMX SMTP.
  - **Forward Email:** MX `10 mx1.forwardemail.net`, `10 mx2.forwardemail.net`, plus TXT `forward-email=hello:you@gmail.com` (alias mapping; their dashboard generates the exact record).
  - **Cloudflare Email Routing** (DNS on Cloudflare): Email → Email Routing → enable; Cloudflare adds its MX (`route1/2/3.mx.cloudflare.net`) and an SPF record for you.
  - Forwarders re-send with SRS, so receiving through one does not make the domain a sender. If the user replies "as" the address from Gmail/Outlook via the provider's SMTP, the domain *does* send — add that provider to SPF/DKIM before any `-all`/`p=reject`.

The apex SPF must list every sender in **one** record (two SPF records = permerror), ≤ 10 DNS lookups. Verify: `dig +short MX example.com`; send a message from an outside account and confirm it arrives.

## R5. DMARC (every domain)

Publish TXT at `_dmarc.example.com`:

1. Start: `v=DMARC1; p=none; rua=mailto:dmarc@example.com; adkim=r; aspf=r` (or a free report processor's `rua` address — dmarcian, Postmark DMARC, Cloudflare DMARC Management, EasyDMARC). Ensure the `rua` mailbox exists.
2. After 2–4 weeks of clean aggregate reports (all legitimate senders passing): `p=quarantine`.
3. Then `p=reject`. Confirm with the user before each step; a wrong policy can drop real mail.

**Domains confirmed to send no mail from any service** (ask: support desk, invoicing, newsletter, replying "as" a forwarded address?): `v=spf1 -all` at the apex and `_dmarc` = `v=DMARC1; p=reject;`. Publish null MX `0 .` only if the domain also receives nothing **and** shows/uses no address anywhere — otherwise set up R4 instead.

Verify: `dig +short TXT _dmarc.example.com`.

## R6. Google Search Console

1. search.google.com/search-console → **Add property → Domain** → `example.com` → copy the `google-site-verification=…` TXT → add at the apex in DNS → **Verify**. (Domain property covers apex, www, http, https together. If a URL-prefix property exists for the wrong host, keep it but work from the Domain property.)
2. **Sitemaps** → submit the exact canonical URL `https://www.example.com/sitemap.xml`. Remove submissions that use the non-canonical host. "Couldn't fetch" right after submitting is often transient — test with **URL Inspection → Test live URL** on the sitemap URL; if that succeeds, wait 24–48 h.
3. **URL Inspection** → the home page → **Test live URL** → **Request indexing** (speeds up favicon and site-name pickup; expect days to weeks).
4. After 3–7 days: Pages (indexing), Sitemaps status, HTTPS, Core Web Vitals, Enhancements.
5. Settings → Users: add a second owner so access isn't tied to one login.

## R7. Bing Webmaster Tools (covers Bing, DuckDuckGo, Copilot, ChatGPT search's Bing source)

1. bing.com/webmasters → **Import from Google Search Console** (fastest; imports verified sites and sitemaps), or add the site and verify by DNS/meta.
2. Confirm the sitemap is listed.
3. Optional **IndexNow**: Bing → IndexNow → get key; the agent adds `public/<key>.txt` containing the key and a deploy-time ping to `https://api.indexnow.org/indexnow`. (Google does not use IndexNow.)

## R8. Analytics accounts

- **Plausible:** Add site with the canonical domain (no `www.` prefix in Plausible's site name either way — it matches both); set `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` in Vercel **Production** only; create Goals for the custom events the agent wired; check Realtime after deploy.
- **GA4:** Admin → Create property → Web stream with the canonical URL; copy `G-…` to `NEXT_PUBLIC_GA_ID` (Production); Admin → Data streams → Configure tag settings → **Define internal traffic** + Data filters; mark key events. Verify in Realtime/DebugView with Tag Assistant.
- **Vercel Web Analytics / Speed Insights:** Project → Analytics → Enable (agent adds the packages).

## R9. Consent (only when needed)

Needed when non-essential cookies/identifiers are set for visitors in the EEA/UK/CH (GA4, ads, marketing pixels). Not needed for cookieless analytics alone (still disclose). For Google ads/AdSense in EEA/UK/CH: AdSense → **Privacy & messaging → European regulations** message (Google's certified CMP) or another Google-certified CMP (TCF 2.2). Ensure the privacy policy lists every processor and the site offers a way to change consent.

## R10. Social preview refresh

After deploy: LinkedIn **Post Inspector** (linkedin.com/post-inspector) → inspect home and key pages (forces re-scrape); Facebook **Sharing Debugger** → Scrape Again; preview on opengraph.xyz. X/Twitter has no public validator; cards refresh after the cache expires (~7 days) or when the URL changes.

## R11. Domain hygiene

Registrar: auto-renew on, payment method valid, **registrar lock** on, 2FA on registrar, DNS host, Vercel, and email provider accounts. Put a renewal reminder in the calendar for domains on manual renew.

## R12. HSTS preload (optional, deliberate)

Only if every subdomain (including future ones, mail webmail, staging) will be HTTPS-only. The agent adds `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` to headers; the user submits at hstspreload.org. Removal takes months — default is **don't**.
