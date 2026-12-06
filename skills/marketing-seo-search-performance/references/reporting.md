# Reporting

A recurring monthly SEO report with a small KPI set. Report mode compares this month with the last, adds the annotation log, and says what to do next. Keep it short enough that the owner reads it.

## KPI set

Six measures. Add one only when a decision depends on it; remove one that no decision uses.

| KPI | Definition | Source | Caveat |
|---|---|---|---|
| Non-brand clicks | Clicks from queries that do not match the brand regex | Queries file, `--brand` | Anonymized queries are not in query rows, so this runs below the true figure. Keep the regex fixed month to month |
| Brand clicks | Clicks from queries that match the regex | Same | A demand signal. Do not credit it to SEO work |
| Non-brand impressions | Impressions of non-brand queries | Same | Impression logging has had corrections; see `gsc-data-model.md` |
| Queries in striking distance | Count of non-brand queries at position 8-20 above the floor, with the summed estimated upside | `gsc_analyzer.py` section 2 | Upside is `inferred` from the site's own curve. Report the count as the KPI and the upside as context |
| Pages with clicks | Count of pages with at least one click in the period | Pages file | A capped export understates it. Report the row count with it |
| Organic landing-page conversions | Key events or goals completed in sessions from organic search, by landing page | GA4 or Plausible | See the join section below. Not available from Search Console |

Choose the figures for the headline from this set. Do not headline "average position" for the whole site: it is a mix of every query shown and moves when the query mix changes. Do not use "ranking keywords" counts from a tool as a Search Console KPI.

State every KPI as: value, change versus the previous period, change versus the same period a year earlier when inside the 16-month window, and a tag (`verified`, `inferred`, or `assumed`).

## Cadence

| Rhythm | Work | Output |
|---|---|---|
| Monthly | Export the last full calendar month and the month before. Run Compare. Fill the template | The report |
| Weekly, optional | Glance at the daily chart for steps. Check the anomalies page. Annotate | A line in the annotation log |
| Quarterly | Compare quarter to quarter and year to year. Review the KPI set and the brand regex | Notes in the report |
| After an event | Release, migration, tracking change, or confirmed Google update: pull the window and use `drop-diagnosis.md` | An event write-up |

Use full calendar months, or full Sunday-to-Saturday weeks for weekly work. Wait about three days after month end for the data to settle.

## Report template

```
# SEO report: <site>, <month>

## Verdict
3-5 findings, each with a tag. Lead with the change that matters most.

## KPIs
| KPI | This month | Last month | Change | Same month last year | Tag |

## What moved
Top gains and top decays (pages), with the driver (impressions or CTR) and position move.
New queries worth mapping. Lost queries worth checking.

## Opportunities (estimated click upside, inferred)
| # | Type | Item | Impressions | Position | Clicks now | Est. upside |

## Actions
| Action | Owner skill or role | Due | Evidence |
Cap at what the team can ship this month.

## Annotation log
| Date | Event | Source | Effect on the data |

## Not assessed
Sources, cuts, and periods missing, and what would supply them.
```

Report in this order. The first screen answers: did search traffic go up or down, why do we think so, what do we do next.

## Annotation log

Keep one running list. Each row is a dated fact the next reader needs to interpret a chart.

| Type | Example entry | Where the date comes from |
|---|---|---|
| Site release | Redesign shipped; new template for /blog | Release notes |
| Migration or URL change | Moved /guides to /learn with 301s | Redirect map |
| Tracking change | Consent banner added; GA4 stream replaced | Analytics change log |
| Content programme | Refreshed 12 posts; 8 new comparison pages | Editorial calendar |
| Google confirmed update | Named core or spam update, start and end dates | Google Search Status Dashboard |
| Reporting artifact | Logging fix lowered impressions; appearance retired | Google's Data anomalies page |
| Seasonal or market event | Sale, holiday, industry event | Owner |

When a chart moves, read the log before you theorize. Add a row the day you learn of an event, not at report time.

## Join Search Console landing pages to analytics outcomes

Search Console knows queries, clicks, and positions. GA4 and Plausible know sessions and conversions. The only shared key is the landing page. Join on it. Do not try to join on query.

### Ways to join

| Route | How | Notes |
|---|---|---|
| GA4 and Search Console link | Link a web data stream to a Search Console property. GA4 then offers the Google Organic Search Traffic report (landing pages with Search Console and Analytics metrics, drillable by country and device) and the Google Organic Search Queries report (queries with Search Console metrics only) | The report collection is unpublished by default. A data stream links to one property and the reverse. Data covers at most 16 months and appears 48 hours after collection. Search Console metrics pair only with Search Console dimensions plus landing page, device, and country |
| Spreadsheet join | Export the pages file and a GA4 landing-page report filtered to organic search. Match on normalized path | Works anywhere; manual |
| Plausible integration | Connect the Search Console property in Plausible. Sources then shows queries with impressions, CTR, and position beside goals | Plausible fetches the data when you view it and stores none. It lists only queries with at least one click, so impressions-only queries do not appear |

### Normalize before matching

Host and scheme, trailing slash, letter case, query strings and fragments, and index-file names. GA4 reports a landing page path; Search Console reports full URLs and credits a canonical URL.

### Caveats to state in the report

- Clicks and sessions differ. Google's causes: privacy filtering, processing, time lag, Pacific Time vs your analytics time zone, and analytics that need JavaScript.
- Search Console clicks go to the canonical URL. A user may land on a variant. Matching on the canonical path undercounts the variant.
- Channel grouping rules decide which sessions count as organic. Check the rules your analytics property uses before you call a session count `verified`.
- Consent choices remove users from analytics but not from Search Console.
- A landing page's conversion rate mixes all of its queries. Never state a conversion rate or revenue for a single query. State it for the page.
- Small counts mislead. A page with 12 sessions and 2 conversions has no rate worth reporting. Show counts; add a rate only above a volume you name.

Setting up or fixing the events behind the conversions belongs to `marketing-analytics-tracking-plan`. Crediting revenue to channels belongs to `marketing-analytics-campaign-attribution`. A reporting dashboard design belongs to `data-analysis-kpi-reporting`.

## Join table to put in the report

| Landing page | Clicks (GSC) | Organic sessions | Key events | Event rate | Position | Note |
|---|---|---|---|---|---|---|

Show it for the top pages by clicks and for any page named in an action. Tag the join `inferred` and name the normalization you used.
