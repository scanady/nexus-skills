# Shared Checks

Both modes run these checks: Project audit against source files, Live-site review against fetched pages. Each rule lives here once. Tag every result `verified`, `inferred`, or `assumed`. Policy wording changes; re-check the sources in `sources.md` before you cite a rule.

## 1. Site type

Classify first. Record it in the report header.

| Type | Content check that changes |
|---|---|
| Editorial / blog | Run section 3 (publication pattern); apply the volume heuristics in section 2 |
| Tool / calculator | Run the prose-block branch below |
| Database / directory | Run the prose-block branch below; a template-driven set of thousands of near-identical pages goes to `marketing-seo-programmatic` |
| E-commerce | Product pages need original descriptions, not manufacturer copy |
| Portfolio / business | Five or six service pages rarely carry enough content alone; a resources or blog section is the usual fix |
| Hybrid | Apply each type's check to its section |

**Prose-block branch (database, directory, tool).** Do entity or detail pages carry prose beyond structured fields (names, ratings, prices, tags): descriptions, context, editorial text?
- **Yes** -> reposition path: improve titles, meta descriptions, headings, and markup (`marketing-seo-structured-data` writes the JSON-LD). Do not default to "add a blog".
- **No** -> content enrichment is the primary readiness gap: original descriptions, context, plus guides or FAQs around the tool's topic.

## 2. Volume and depth heuristics

Google publishes no page count or word count for AdSense approval. The numbers below are community heuristics; label them so in every report and never present them as Google rules.

| Heuristic | Typical bar | Note |
|---|---|---|
| Substantive pages on a new site | about 15-30 | Fewer than about 10 raises likely-reject risk |
| Words per content page | about 300-500+ of body text | Count body text only; exclude navigation, footer, sidebar, boilerplate |
| Depth tiers | Shallow under 100, Thin 100-300, Adequate 300-600, Rich 600+ | Triage labels; judge value, not length alone |

Documented in Google's help pages (not heuristics): too little text, "under construction" pages, and pages made only of a template fail the content check. A page of 50 words and a large image is thin. "Coming soon", placeholder, and under-construction pages are automatic FAILs.

## 3. Publication pattern (blog or news sections)

Flag each that applies:
- Most posts fall in one two-week window.
- All post lengths sit within about 15% of each other regardless of topic.
- No post shows personal voice, first-person detail, or experience-specific content.
- Bylines are generic (Team, Admin, the site name) or missing.

**Rule:** two or more flags -> report `WARN: Publication Pattern Risk` and list each signal. Burst publishing, uniform length, and no personal voice together raise it to a critical-level WARN. Evidence tag: `inferred`. Google does not publish this test; it applies Google's spam policy on scaled, low-value content and the low-value-content standard in general. The thresholds (two weeks, 15%) are heuristics. Reviewers are not told to use them; treat the pattern as risk, not proof.

## 4. Core value and E-E-A-T signals

Core value questions, asked per page and for the site:
1. Does it provide substantial value compared with similar sites?
2. Is the content original, and not duplicated across pages?
3. Is the site well organized, with clear navigation and key content within two to three clicks (heuristic)?
4. Does the content match what its title and description promise (no bait-and-switch)?
5. Would a user return?

E-E-A-T is a quality framework in Google's guidance, not a score Google issues. Do not publish an "E-E-A-T score".
- [ ] Content has a named author, not "Team", "Admin", or the site name
- [ ] Author has a bio or linked profile with credentials relevant to the topic
- [ ] About page says who runs the site and why they know the topic
- [ ] Content shows real knowledge, personal experience, or an original angle, not plausible generalities

## 5. Policy checklists

Detail: `policies.md`. Better Ads detail: `better-ads-standards.md`.

**Content**
- [ ] No prohibited content (illegal, adult, violent, deceptive, and the other categories in `policies.md`)
- [ ] Original, substantial content on every monetized page
- [ ] No low-value or "lorem ipsum" placeholder content
- [ ] No scraped, replicated, or auto-generated thin content
- [ ] Content in a supported language
- [ ] No ads on pages published to show ads; no framed third-party content
- [ ] Site passes Google's search spam policies (scaled content, doorway pages, thin affiliate pages)

**Inventory value**
- [ ] No ads on pages under construction, error pages (404, 500), thank-you or exit pages, alert or navigation-only screens
- [ ] More publisher content than ads on every page
- [ ] No ads in background processes or hidden contexts

**Ad placement and behavior**
- [ ] Ads do not overlay or sit next to navigation so as to cause accidental clicks
- [ ] Ads do not block content or force a click to exit ("dead end")
- [ ] Ads are clearly separated from content and labeled "Advertisements" or "Sponsored Links"
- [ ] No wording or graphics that push clicks ("click the ads", arrows); no incentives to click
- [ ] Ad experiences conform to the Better Ads Standards
- [ ] Traffic comes from permitted sources (no paid-to-click, click exchanges, unsolicited mass email)

**Privacy and technical**
- [ ] Privacy policy exists, is reachable from every page, and discloses cookies, web beacons, IP addresses, identifiers, and that third parties (including Google) serve ads and read cookies
- [ ] For users in the EEA, UK, and Switzerland: personalized ads need a Google-certified, TCF-integrated consent platform; `devops-deploy-site-readiness` wires it
- [ ] `ads.txt` follows the format in `ads-txt-guide.md` (recommended, not mandatory; if present it must list you as an authorized seller)
- [ ] No malware or unwanted software; no abusive experiences

## 6. Restricted-category check

If the niche sits under Google Publisher Restrictions (sexual content, shocking content, explosives, guns and weapons, tobacco, recreational drugs, alcohol sale or misuse, online gambling, prescription drugs, unapproved pharmaceuticals and supplements), the site may be approvable but receives fewer eligible ad sources, sometimes none. Blocking Controls only remove ads; they cannot add demand. Make this an explicit action item even when content quality is strong: confirm the restriction list against the current page, check the site for blocks you set that match the niche, and plan for low fill (`assumed` until traffic data exists).

## 7. Technical URL checks (live site)

| URL | Expect | Note |
|---|---|---|
| `https://{domain}/` | Valid HTTPS, no certificate warning | Serving it is `devops-deploy-site-readiness` work |
| `/ads.txt` | HTTP 200, plain text, correct publisher line | Format: `ads-txt-guide.md` |
| `/privacy-policy` or `/privacy` | Page exists, linked in footer | Content: section 5, `privacy-policy-template.md` |
| `/terms` or `/terms-of-service` | Page exists | Trust signal, not a documented Google requirement (heuristic) |
| `/sitemap.xml`, `/robots.txt` | Present; robots does not block content | Supporting signals, not AdSense criteria; crawl and indexation depth goes to `marketing-seo-audit` |

## 8. Project-audit search patterns

```
grep -rn "googlesyndication\|adsbygoogle\|google_ad" .
grep -rni "lorem ipsum\|placeholder\|coming soon\|under construction" .
find . -name "*404*" -o -name "*error*" -o -name "*500*"
find . -name "*privacy*" -o -name "*policy*"
find . -name "ads.txt"
```

Check each hit against section 5: ad code inside an error, thank-you, or under-construction template is a critical finding. `scripts/adsense_scan.py project <dir>` runs these patterns.
