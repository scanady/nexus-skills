# Indexation rollout

Ship a page set in monitored batches. Never launch a whole set at once: if the template or data is weak, a first batch shows it while the damage is small and reversible. Thresholds below are the owner's adjustable gates or starting assumptions, not Google rules. Facts about Google's tools were verified against the cited pages in December 2026; re-check them when you write a plan.

## Pre-flight (before batch 0)

1. Every URL in the batch passed the row gates (`quality-gates.md`): publish verdict only.
2. Hubs exist and carry real copy; each leaf has a parent, siblings, and a breadcrumb.
3. URL pattern checked: no collisions, empty variables, or over-long paths (`scripts/url_pattern_expander.py`).
4. Each page returns `200`, has a self-referential canonical, a unique title, and is not blocked in robots.txt.
5. Empty or missing entities return a real `404`, not a `200` page saying "not found" (soft 404; https://developers.google.com/search/docs/crawling-indexing/http-network-errors).
6. Markup validated per template: `marketing-seo-structured-data`. Hosting, robots.txt, and sitemap serving verified: `devops-deploy-site-readiness`.

## Batch plan

| Batch | Contents | Size (starting assumption; adjust) | Gate to move on |
|---|---|---|---|
| 0 pilot | the strongest rows: complete data, best prose, real demand | a few dozen pages, or about 5% of publishable rows if that is smaller | review at least one full crawl-and-index cycle (below) |
| 1 | next-strongest tier | roughly 10-20% of publishable rows | expand criteria met |
| 2+ | remaining publishable rows in tiers | grow stepwise; stop at any hold signal | expand criteria met each time |
| never | hold and suppress rows | 0 | fixed and re-gated first |

Pick rows for the first batches by data completeness and demand (`marketing-seo-keyword-strategy`, or Search Console query data), not by alphabet. Weak rows added last, or never.

## Sitemaps: one per set or batch

- Put each batch in its own sitemap, listed in a sitemap index. Google allows 50,000 URLs or 50 MB uncompressed per sitemap, and up to 500 sitemap index files per Search Console property; sitemap index files cannot be nested. Submitting several sitemaps "may be useful if you want to track the search performance of each individual sitemap" (https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap, https://developers.google.com/search/docs/crawling-indexing/sitemaps/large-sitemaps).
- List only canonical, indexable, publish-verdict URLs with absolute addresses. Google ignores `<priority>` and `<changefreq>`; it uses `<lastmod>` only when it is consistently accurate, so set it on real content changes, not on every build.
- A submitted sitemap is a hint, not a guarantee of crawling or indexing.
- Never put hold or suppress rows, filtered views, or redirected URLs in a sitemap.
- Name the files by set and batch (for example by entity type and batch number) so the report below can read them one by one.

## Set-level internal linking

Google finds pages through links it can crawl: an `<a>` element with an `href` (https://developers.google.com/search/docs/crawling-indexing/links-crawlable).

| Link | Rule |
|---|---|
| Hub to leaves | every published leaf is linked from its hub, in a stable sort; paginate large hubs with crawlable links |
| Leaf to hub | breadcrumb and an "all [category]" link |
| Sibling links | 4-8 related entities chosen from the data (shared attributes, substitutes), not a random sample |
| Existing high-traffic pages | link to the new batch from pages already crawled often; new batches do not appear without an entry point |
| Held rows | no links to them; a link makes crawling and indexing likelier |
| Anchor text | the entity name or a descriptive phrase, never "click here" |

Check for orphans after each batch: the sitemap list minus the crawlable internal-link list (`marketing-seo-audit` for the crawl).

## Canonical, noindex, and removal decisions

| Situation | Treatment | Why |
|---|---|---|
| Filter, sort, or parameter views of a hub | block crawling in robots.txt, or point `rel="canonical"` at the unfiltered hub, or use URL fragments | faceted URLs can create "infinite URL spaces"; Google recommends preventing crawling of filter URLs you do not need indexed (https://developers.google.com/search/docs/crawling-indexing/crawling-managing-faceted-navigation) |
| Filter combination with no results | return `404` | same page; do not serve a `200` empty view |
| Held row that stays live for users | `noindex` meta tag or `X-Robots-Tag`, page crawlable | `noindex` works only if Googlebot can crawl the page; a robots.txt block hides the tag (https://developers.google.com/search/docs/crawling-indexing/block-indexing) |
| Duplicate or near-duplicate pages you are keeping apart | `rel="canonical"` to the kept page on the duplicate; self-referential on every kept page | canonical is a strong signal; redirect is stronger; sitemap inclusion is weak (https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) |
| Duplicate you are retiring | `301` to the kept page | strongest consolidation signal |
| Removed, no replacement | `404` or `410` | Google treats `4xx` as not indexable and drops indexed URLs that return it (http-network-errors page above) |
| Keeping a page out of results | `noindex` or remove it; never robots.txt alone | a disallowed URL can still be indexed from links (https://developers.google.com/search/docs/crawling-indexing/robots/intro) |

Do not mix signals on one URL: the sitemap, canonical tag, and internal links should name the same URL. Do not use `noindex` to choose between duplicates inside your site; Google prefers `rel="canonical"` for that.

## Read index coverage per sitemap

In Search Console, open the Page indexing report and filter by a specific sitemap URL; the filter lists only URLs submitted in that sitemap (https://support.google.com/webmasters/answer/7440203). The Sitemaps report links to the same per-sitemap view and shows the parsed URL count (https://support.google.com/webmasters/answer/7451001). Repeat per batch.

| Status (Google's wording) | Google's meaning | What it suggests for a programmatic set (`inferred`) |
|---|---|---|
| Indexed | in the index; eligible to appear | the goal; check impressions separately |
| Crawled - currently not indexed | "crawled by Google but not indexed"; common and "doesn't necessarily indicate an issue" | a high share in a batch points at thin or duplicate pages; compare with `dataset_quality.py` output |
| Discovered - currently not indexed | "found by Google, but not crawled yet", often because crawling "was expected to overload the site" | too many URLs too fast, a slow server, or low demand to crawl; slow the batches |
| Duplicate without user-selected canonical | Google chose another page as canonical | the template or data makes pages look alike; consolidate or differentiate |
| Duplicate, Google chose different canonical than user | Google disagrees with your canonical | the pages are not really duplicates, or the signals conflict |
| Soft 404 | a page that reads like an error but returns `200` | empty-state pages; return a real `404` |

Google notes that you should not expect 100% of URLs to be indexed, that new content can take a few days, and that fix validation "typically takes up to about two weeks" (Page indexing report page above). Wait for a cycle before judging.

## Expand, hold, or roll back

Set numeric cut-offs with the owner before batch 0 and write them in the plan. The numbers below are assumptions to adjust, not benchmarks.

| Decision | Signals (per batch sitemap) | Action |
|---|---|---|
| **Expand** | most of the batch indexed (owner cut-off, e.g. 70% or more); "Crawled - currently not indexed" and duplicate statuses small; no soft 404 cluster; pages begin to show impressions; server stays healthy | release the next batch |
| **Hold** | many pages "Discovered" or "Crawled - currently not indexed"; indexing stalls; duplicate statuses growing | pause; read the sample pages as a visitor; fix data or template; re-gate; do not add URLs |
| **Roll back** | indexed pages draw no impressions over a full cycle and statuses point at quality; site-wide drops after a batch; a manual action notice | `noindex` or remove the weakest pages, consolidate duplicates, return to Rescue mode (`rescue-triage.md`) |

Trend reading (clicks, impressions, decay by page group) belongs to `marketing-seo-search-performance`; this skill sets the cut-offs and says what to do with them.

## Crawl budget: only where scale warrants

Google says its crawl-budget guide is aimed at sites with 1 million or more unique pages changing about weekly, 10,000 or more unique pages changing daily, or a large share of URLs "Discovered - currently not indexed"; the numbers are "a rough estimate" (https://developers.google.com/crawling/docs/crawl-budget). Below that, keep the sitemap current and check the Page indexing report. At scale: consolidate duplicates, 404 or 410 removed pages, remove soft 404s, avoid long redirect chains, keep pages fast. The guide notes that `noindex` pages are still requested before being dropped, so for URL spaces you never want crawled, robots.txt is the lever; for pages you want kept out of results but crawlable, `noindex` is.

## Cadence

Check each batch's per-sitemap view weekly while it is live. Record date, batch, indexed count, top two non-indexed reasons, and the decision. Do not promise a ranking or traffic outcome from any batch.
