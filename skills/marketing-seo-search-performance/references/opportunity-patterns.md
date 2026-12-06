# Opportunity Patterns

Where the next clicks are. Each pattern has a definition, a way to confirm it before anyone acts, the typical action, and the skill that does the work. The script finds candidates; confirming and choosing the action is your job.

## Ground rules

- Every threshold below is a named constant in `scripts/gsc_analyzer.py`, printed in its output, and overridable by flag. State the values you used.
- The CTR curve is the site's own: median CTR per position bucket from the supplied rows at or above the impression floor. A bucket needs a minimum number of rows before it is used. No outside benchmark curve drives any finding.
- Click upside is `inferred`. It reads "at the site's own typical CTR for that position, this row would earn about N more clicks". It is not a forecast, a ranking promise, or additive across patterns: striking-distance and CTR-gap rows overlap.
- Leave brand queries out of curves and opportunity lists. Brand CTR measures brand strength, not ranking appeal.
- Rank by estimated click upside, then by impressions. Show the top rows and say how many more exist.

## 1. Striking distance

| Item | Detail |
|---|---|
| Definition | Non-brand queries averaging position 8-20 with enough impressions (defaults: band 8-20, floor 100 impressions per period) |
| Upside | `(site median CTR at the target position x impressions) - current clicks`. Default target position 5. Change with `--target-pos` |
| Confirm | Search the query yourself in a clean browser at the right location; read the live results page. Check that the page is the right answer for the query's intent. Check the date trend: a query that dipped from page one is a decay, not an opening |
| Typical action | Strengthen the ranking page: answer the query more directly, add the missing subtopics, improve the title, add internal links from related pages. Do not rewrite a page that already satisfies the query |
| Owner | `marketing-content-seo-article` for the page; `marketing-seo-keyword-strategy` when no page is the clear owner of the query |
| Trap | Average position hides a spread. A query at 12.0 may hold 4 on desktop and 30 on mobile. Split by device before you plan |

## 2. CTR below the site's own curve

| Item | Detail |
|---|---|
| Definition | A row whose CTR sits below the curve median for its position bucket by more than sampling noise (one-sided z test, default 1.645), above the impression floor |
| Upside | `(curve median CTR x impressions) - clicks` |
| Confirm | Open the live results page. Look for features above or beside the result (answer boxes, AI summaries, video, shopping, local pack, forums) that take clicks. Read your title and description as a searcher would. Check the query's intent against the page. Check the device split |
| Typical action | Rewrite title and meta description for the page. Where a feature explains the gap, accept it, or target the feature through its own work |
| Owner | `marketing-content-seo-article`; markup-driven appearance questions go to `marketing-seo-structured-data` |
| Trap | A low-CTR row at position 1.0 may be a navigational or answer-in-snippet query. Position bucket 1 mixes both |
| Trap | The page-level curve includes brand-driven pages such as the home page. Say so when a home page sets the curve |

## 3. Decaying pages

| Item | Detail |
|---|---|
| Definition | Pages (or query-page pairs) that lost clicks between two equal-length periods, above the volume floor. The script splits each change into an impressions part and a CTR part and lists the position move |
| Upside | The clicks lost. Recovery is not guaranteed; call it "clicks lost", not "clicks recoverable" |
| Confirm | Check the page returns 200, is indexable, and holds its canonical. Check the query-page rows for the queries that lost the most. Compare with the previous period's live results page if you saved it. Check for a release, template change, or redirect on that date |
| Typical action | Content decay (outdated, outranked, intent drifted): refresh. Site-side fault (indexing, canonical, redirect, template): audit |
| Owner | `marketing-content-seo-article` for refresh; `marketing-seo-audit` for site-side causes |
| Trap | Seasonal pages fall every year. Compare against the same dates a year earlier when the 16-month window allows it |

## 4. New and lost queries

| Item | Detail |
|---|---|
| Definition | Queries present now and absent before (new), or the reverse (lost), above the impression floor |
| Confirm | Check for row-cap and anonymization effects first. An export capped at 1,000 rows loses the tail, and a query near the cut shows up as "new" or "lost" with no real change. Use the API or bulk export to confirm |
| Typical action | New queries with growing impressions: map each to a URL. Lost queries on pages that still exist: treat as decay. Lost queries on lost pages: check redirects and indexation |
| Owner | `marketing-seo-keyword-strategy` for mapping; `marketing-seo-audit` for lost pages |

## 5. Query cannibalization

| Item | Detail |
|---|---|
| Definition | Queries where two or more pages each hold at least a set share of the query's impressions (default 20%, query at or above the floor). Needs query-and-page rows |
| Upside | Not estimated. Consolidation upside cannot be derived from these rows, so the script gives none |
| Confirm | Two listings in one results page is often fine and sometimes good. The harm case is alternation: the ranking URL flips by day and neither holds a position. Pull the query's rows by date (API or BigQuery) and see whether one URL replaces the other over time. Check whether the pages serve the same intent |
| Typical action | Same intent: choose one URL, merge or redirect the other, update internal links. Different intent: sharpen each page's focus and titles |
| Owner | `marketing-seo-keyword-strategy` decides which URL owns the query; `marketing-content-seo-article` does the edit |
| Trap | Brand queries show several of your pages by design. The script leaves them out when `--brand` is given |

## 6. Brand vs non-brand

| Item | Detail |
|---|---|
| Definition | Clicks and impressions split by a brand regex you supply (`--brand`), applied to the query |
| Why it matters | Brand clicks follow demand you already have. Non-brand clicks show organic reach. A flat total can hide non-brand growth offset by brand decline, or the reverse |
| Confirm | Review the regex against the top 50 queries. Include product names, domain forms, common misspellings, and the founder's name when people search it. Google's own branded filter is AI-assisted and can differ; use it as a cross-check, not as the repeatable definition |
| Typical action | Non-brand decline: scope with `drop-diagnosis.md`. Brand decline: look outside search: campaigns, press, seasonality |
| Owner | Brand decline: `marketing-analytics-campaign-attribution`. Non-brand decline: this skill, then the owners above |

## Choosing what to do first

1. Decayed pages with large click loss and a known date: fix or explain these first. Lost clicks are the clearest money.
2. Highest estimated upside rows that pass confirmation.
3. Cannibalization that touches a top query.
4. New-query mapping.
5. Everything else waits for the next report.

Cap the action list at what the owner can ship in the period. Ten confirmed actions beat sixty candidates.
