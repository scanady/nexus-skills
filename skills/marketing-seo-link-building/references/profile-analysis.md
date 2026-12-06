# Profile Analysis

How to read a backlink export. Run `scripts/backlink_profile.py` first; this file explains what its numbers mean and what to do with them.

## Which export, what it can show

| Source | Level | Shows | Cannot show |
|---|---|---|---|
| Search Console Links report (free, own site) | Linking pages or sites | Linking page, target page, top linking text. Two exports: Latest links and More sample links, each up to 100,000 rows | `nofollow` or `sponsored` status; completeness (it is a sample); whether a link still exists |
| Bing Webmaster Tools Backlinks (free, own site) | Domains, pages, anchors | A representative set; up to 1,500 domains, 10,000 backlinks per domain | Completeness; attributes |
| Ahrefs, Semrush, Moz, Majestic (paid; some free tiers for verified own sites) | Link-level or domain-level | Anchor, attributes, first seen, lost, a vendor authority metric | Anything outside that vendor's crawl |

Each index has its own crawl, so two vendors report different counts for the same site. Never merge vendor counts or compare one vendor's number with another's. Merge only same-source files (for example Search Console's two exports).

Vendor column names change between releases. Run `--show-columns`, confirm the mapping, and override with `--col-*` when it is wrong. Semrush exports to .xlsx by default; save as CSV first.

With only a Search Console export, say what is not visible: attributes, anchor classes when the export has no anchor column, first-seen dates, authority metrics. Do not fill the gap with guesses.

## Measures to read, in order

| Measure | What it tells you | Trap |
|---|---|---|
| Referring domains vs links | Breadth vs repetition. Many links from few domains is one source counted many times | Sitewide footer and template links inflate links, not breadth |
| Domains with many links | Candidates for sitewide or template links | Check the pages before deciding; a big editorial site can link often for good reasons |
| Attributes: follow, nofollow, sponsored, ugc | Mix of links that can pass signals and links that cannot | `nofollow`, `sponsored`, and `ugc` are hints Google treats generally as not followed (see `references/google-link-policies.md`). A profile with some of each is normal |
| Anchor mix | Brand, URL, descriptive, generic, exact or partial match, image or empty | Exact-match share only means something against your target terms; a high share suggests placed links, not proof |
| Top linked pages | Which pages earn links | One page holding most links is a dependency; linked pages that now 404 or redirect lose value |
| Link velocity | New and lost links by month | A spike has a cause: a campaign, press, a sitewide link, a purchase. Find it before judging it |
| Lost links | Links that vanished | Reclamation candidates (below) |
| Topical relevance | Do linking sites cover your topic or your audience's | Read titles and a sample of pages; no script measures this. Tag it `inferred` |

## Authority metrics

Domain Rating, Authority Score, Domain Authority, Trust Flow, and similar are each vendor's own estimate. Google does not use them. Rules:

- Report the value and the column name exactly as exported; the scripts carry it through unchanged.
- Use a metric only to rank prospects within one vendor's data, and say so.
- Never compare across vendors, never average them, never convert one to another.
- Never call a link toxic or spammy from a score alone. A low score on a small, relevant site is not a defect. See Cleanup in `references/google-link-policies.md`.

## Script thresholds

Concentration warnings use named constants at the top of `backlink_profile.py`; every one is a working heuristic for triage, not a Google rule, and each has an override flag.

| Constant | Default | Flag | Meaning |
|---|---|---|---|
| `MIN_LINKS_FOR_SHARES` | 30 | `--min-links` | Fewer links: shares are not reported |
| `DOMAIN_SHARE_WARN` | 0.10 | `--max-domain-share` | One domain above this share of links |
| `MANY_LINKS_PER_DOMAIN` | 20 | `--many-links` | Domains at or above this link count are listed |
| `TOP_PAGE_SHARE_WARN` | 0.50 | `--max-page-share` | One target page above this share |
| `EXACT_MATCH_SHARE_WARN` | 0.10 | `--max-exact-share` | Exact-match anchors above this share (needs `--target-terms`) |
| `MONTH_SPIKE_FACTOR`, `MONTH_SPIKE_MIN_LINKS` | 3.0, 20 | `--spike-factor`, `--spike-min` | A month at least this many times the median month, and at least this many links |
| `LOST_SHARE_WARN` | 0.30 | `--max-lost-share` | Share of listed links marked lost |

A warning is a prompt to look. Write the finding as "worth checking", with the evidence tag, never as a verdict.

## Anchor classes (as the script defines them)

First match wins: image or empty; URL (naked URL or domain); brand (your `--brand` regex); exact (equals a `--target-terms` phrase); partial (shares at least half of a phrase's words); generic ("click here", "read more", and similar); other. Brand beats exact and partial, so "Acme CRM software" counts as brand. Without `--brand` or `--target-terms` the matching classes stay empty and the script says so.

## Reading by mode

**Profile review.** Counts and ratios, rel mix, anchors, top pages, velocity, concentration warnings, then three findings that change an action: what to protect, what to reclaim, what to earn next. Each finding: observation, evidence tag, what it suggests, what would confirm it.

**Lost-link reclamation (Cleanup).** Filter to lost links on domains with real audience and relevance. Group by cause: page removed, page redirected, URL changed on your side, link edited out. Fixes in order: restore or redirect your own dead URLs (your site's fault, cheapest), then ask the linking site to reinstate or update the link. Check each target URL on your site returns the right page before you write to anyone. Competitor lost links (a competitor's export, same filter) make a prospect list.

**Handing off.** Emails and sequences go to `sales-outreach-specialist`; redirects and internal links to `marketing-seo-audit`.
