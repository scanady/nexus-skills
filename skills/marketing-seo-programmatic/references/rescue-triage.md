# Rescue: an existing set that is thin or unindexed

Start from evidence, not from deletion. Sort the existing pages into four decisions: **improve**, **consolidate**, **noindex**, **remove**. Do not mass-delete before checking which pages draw impressions or clicks.

## Evidence to collect

| Evidence | Source | Use |
|---|---|---|
| Index status by URL group | Page indexing report, filtered per sitemap (https://support.google.com/webmasters/answer/7440203) | where pages sit: indexed, crawled but not indexed, discovered but not crawled, duplicate, soft 404 |
| Clicks and impressions per URL for the last full period | Search Console performance export (analysis: `marketing-seo-search-performance`) | which pages earn anything |
| The dataset behind the pages | the file | gate results from `scripts/dataset_quality.py` |
| Current templates and 10 sample pages, rich and thin | fetch the pages | read as a visitor |
| Notices | Search Console message center and the Manual actions report (https://support.google.com/webmasters/answer/9044175) | a manual action changes the plan |

Tag every finding `verified`, `inferred`, or `assumed`. If no export exists, say that index status and traffic are `assumed` and name the export that would confirm them.

## Triage table

| Page state | Data state (from the gate) | Decision | Action |
|---|---|---|---|
| Indexed, earns clicks | publish | keep, improve where thin | enrich; leave the URL alone |
| Indexed, earns clicks | hold | improve first | fix the missing data or prose; do not change the URL |
| Indexed, no impressions over a full period | hold | improve or consolidate | enrich if the row can be fixed; else merge |
| Crawled - currently not indexed | hold | improve or noindex | fix the row, or `noindex` until it is fixed |
| Crawled - currently not indexed | publish | investigate | read the page; fix template-level sameness; re-check after a cycle |
| Discovered - currently not indexed | any | slow down | cut the URL count; fix links and server speed; see crawl notes in `indexation-rollout.md` |
| Duplicate or near-duplicate group | near-duplicate | consolidate | keep one page; `301` the rest, or `rel="canonical"` if both must stay live |
| Soft 404 or empty entity page | suppress or empty | remove | return `404` or `410` |
| Template or identical prose across rows | hold | improve at template level | add real per-row content; do not reword |
| Filter or parameter URLs indexed | n/a | noindex or block | follow the faceted-navigation rules in `indexation-rollout.md` |
| Rows that cannot be enriched | suppress | remove | `404` or `410`; fold useful facts into a hub or guide |

## Decisions defined

- **Improve**: add facts, relations, per-row prose, a source note; keep the URL. Re-gate before expecting anything.
- **Consolidate**: merge pages that serve the same query into one stronger page; `301` the others to it; update internal links and the sitemap to the kept URL. A `301` is the strongest consolidation signal Google documents (https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).
- **Noindex**: keep the page for visitors but out of results. The page must stay crawlable or Googlebot never sees the tag (https://developers.google.com/search/docs/crawling-indexing/block-indexing). Remove the URL from the sitemap and stop linking to it from hubs.
- **Remove**: `404` or `410`. Google drops `4xx` URLs from the index. Redirect a removed page only to a page with similar content; Google's soft-404 guidance reserves `404` or `410` for pages with "no replacement page on your site with similar content" (https://developers.google.com/search/docs/crawling-indexing/http-network-errors).

Google's guidance for scaled content is to "exclude it from Search" (https://developers.google.com/search/docs/essentials/spam-policies#scaled-content). Noindex and removal are the ways to do that.

## Order of work

1. Stop the bleeding: freeze new batches; remove hold and suppress URLs from sitemaps.
2. Fix status faults: soft 404s to real `404`s, empty states, redirect chains, canonical conflicts.
3. Consolidate duplicate groups with a redirect map; check for chains.
4. `noindex` or remove rows that cannot be fixed soon.
5. Improve the rows that draw impressions first, then the rest by demand.
6. Re-gate the improved rows with `dataset_quality.py`; confirm hubs and links.
7. Re-enter in batches under `indexation-rollout.md`, with the same expand and roll-back cut-offs.

## If a manual action exists

Read the notice and the Manual actions report. For "Thin content with little or no added value" Google lists scraped content, thin affiliate pages, and doorway pages as the areas to check, and asks whether the site gives users significant added value; fix, then file a reconsideration request describing the fixes (https://support.google.com/webmasters/answer/9044175, verified 2026-12). Partial fixes with the same pattern left in place are the common failure; fix the pattern, not a sample.

## Rescue plan table

| URL group | Count | State (tag) | Decision | Action | Owner | Check |
|---|---|---|---|---|---|---|
| e.g. spirit hub pages | n | indexed, clicks (`verified`) | improve | add intro and sort rule | owner | per-sitemap view |

## Expectations

Recovery depends on how Google reassesses the site over time; a fix validation can take about two weeks, and quality reassessment can take longer. Say "expected direction", never a date or a ranking result. Report progress as index status per sitemap and page-group impressions, and hand the trend reading to `marketing-seo-search-performance`.
