# Drop Diagnosis

Scope a drop or a gain from Search Console data. This reference finds when, where, and which metric. It does not prove why. A cause that lives on the site belongs to `marketing-seo-audit`.

## Decision tree

```
1. Is the change real?  --no-->  report it as a reporting artifact, annotate, stop
        | yes
2. When did it start?   step or slope; which events share the date
        |
3. Which metric moved?  impressions, position, CTR (clicks = impressions x CTR)
        |
4. Where is it?         page group, query class, device, country, search appearance, search type
        |
5. Who owns the next step?  data-side finding, site-side suspect, content, demand
```

## 1. Confirm the change is real

| Check | How | Artifact if it fails |
|---|---|---|
| Equal windows | Same length, same starting weekday, complete days, Pacific Time | Calendar mismatch: weekends and month lengths differ |
| No preliminary days | End the window 3 days before today; Google marks the newest days preliminary | Last-days dip that fills in |
| Anomalies page | Read Google's "Data anomalies in Search Console" for the window | Logging error, retired appearance (for example FAQ), bulk export gap |
| Same search type | Web vs image vs Discover are separate | A Discover or image swing read as Web |
| Aggregation | Pages tab and Queries tab totals differ by design | Chart total compared with a table total |
| Row cap | A file with exactly 1,000 rows lacks a tail | "Lost" queries that were never lost |
| Seasonality | Compare with the same dates a year earlier when the 16-month window allows it | Normal yearly cycle |
| Second source | Organic sessions in GA4 or Plausible for the same dates | Search Console-only change (reporting) vs a real traffic change |

Search Console and your analytics tool never match exactly. Google lists privacy filtering, processing, time lag, time zones, and JavaScript-only collection as reasons. Compare the direction and the size of the change, not the totals.

## 2. Align the date

1. Get the daily chart (Dates tab, or API grouped by `date`). Use daily granularity to find a step. Use weekly to judge a slope.
2. Mark the start: a one-day step, a few days of slide, or a slow multi-week decline.
3. Line it up against the intake event list: releases, template or CMS changes, redirects or migrations, robots.txt or sitemap edits, analytics or consent changes, campaigns, site name or title rewrites.
4. Check Google's Search Status Dashboard ranking history for confirmed core, spam, and other updates. It lists each update's start date and duration, and it offers a JSON history. A confirmed update whose window covers the start date is a candidate, not a cause.
5. A step on the exact day of a site event points at the event. A slope that starts inside a confirmed update's window points at that update. A slope with neither is a content, competition, or demand question.

Never write "the algorithm update did it" from a date match alone. Say "the drop began inside the window of the named update, and the pattern is X; this is consistent with it and does not show it".

## 3. Which metric moved

Clicks = impressions x CTR. Two factors, so one of them (or both) moved. The analyzer prints the split per row (`driver`).

| Pattern | Suggests | Next check |
|---|---|---|
| Impressions down, position flat, CTR flat | Less demand, or fewer queries shown | Year-over-year; Google Trends; impression loss concentrated in a few queries |
| Impressions down, position worse | Ranking loss | Which pages and queries lost position; site-side checks via `marketing-seo-audit` when broad |
| Impressions down, a page or section gone | Pages deindexed, redirected, or blocked | Indexation and redirect checks via `marketing-seo-audit` |
| Impressions flat, CTR down | Results page changed (features, ads, AI summary) or titles lost appeal | Live results page; recent title and description changes; device split |
| Position better, CTR down | A feature above you, or a title mismatch | Same as above |
| Position worse, impressions up | Mix effect: many new long-tail queries at low positions pull the average down | Compare rows present in both periods only |
| Clicks down, impressions and CTR flat in total, rows shifted | Click mix moved between pages or queries | Movers table; cannibalization view |
| Position change with clicks flat | Often a mix effect, not a ranking change | Same-query comparison |
| Impressions or CTR step with clicks flat, on a listed anomaly date | Reporting artifact | Annotate |

Average position is an average of everything shown. Judge position on rows that exist in both periods, never on the site-wide figure alone.

## 4. Scope it

Work from the largest unit down. Stop when one slice explains most of the change.

| Cut | How to get it | What a concentrated result suggests |
|---|---|---|
| Brand vs non-brand | `--brand` split | Brand: demand or campaigns. Non-brand: search visibility |
| Page group | Decays table, grouped by folder or template (do this by reading paths) | A template, section, or release |
| Query class | Question, comparison, "best", transactional words | Intent shift or one results-page change |
| Device | Devices tab or API `device` | Mobile-only: rendering, speed, or a mobile feature change |
| Country | Countries tab or API `country` | Localization, hreflang, a regional update, or a regional event |
| Search appearance | Appearance-only API query, then filter | A rich result retired or lost |
| Search type | Re-pull per type | Image, video, or Discover swings |

The analyzer's `top decays carry N% of the loss` line says how concentrated a loss is. High concentration: a few pages, so check those pages. Low concentration: broad, so suspect site-wide or algorithmic causes and hand off to `marketing-seo-audit`.

Device, country, and appearance cuts need their own exports. If the owner supplied only queries and pages, say those cuts are not assessed.

## 5. Hand off

| Finding | Owner |
|---|---|
| Loss is broad, begins on a release or migration date, or involves indexation, canonical, redirect, speed, or templates | `marketing-seo-audit` |
| Loss is on identifiable pages whose content is dated or outranked | `marketing-content-seo-article` |
| Two pages share a query, or the query now fits a different URL | `marketing-seo-keyword-strategy` |
| Brand queries fell | `marketing-analytics-campaign-attribution` |
| Search Console fell, analytics did not, or the reverse; events or consent changed | `marketing-analytics-tracking-plan` |
| Conversions fell while clicks held | `marketing-seo-cro` |

## Write-up template

1. **What changed:** metric, size, window, search type, source file. Tag `verified`.
2. **When:** start date, step or slope, aligned events and confirmed updates. Tag `verified` for the dates, `inferred` for any link to an event.
3. **Where:** the slices that carry the change, with each slice's share of the loss.
4. **Which metric:** impressions, position, or CTR, with the evidence from the driver split.
5. **Suspected causes:** ordered, each with its tag and the check that would confirm it. Tag `assumed` when unchecked.
6. **Hand-offs:** owner and exact question for each.
7. **Not assessed:** cuts and sources missing.

A gain follows the same tree. Do not claim credit for a gain without a dated action, a matching page set, and a position or CTR move that fits it.
