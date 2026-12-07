---
name: marketing-seo-search-performance
disable-model-invocation: false
description: 'Reads Search Console and Bing Webmaster exports and reports where the next clicks are, what moved between two periods, and a monthly KPI set, with click upside estimated from the site''s own CTR curve. Use when asked to "analyze my Search Console data", "striking distance keywords", "low CTR pages", "which pages are losing traffic", "monthly SEO report", or "clicks dropped in Search Console". Not for site-side technical diagnosis.'
license: MIT
metadata:
  author: scanady
  version: "1.0.1"
  domain: marketing
  triggers: compare two Search Console periods, find decaying pages, split brand and non-brand clicks, find cannibalized queries, build an SEO KPI scorecard, scope a traffic drop by page and device, analyze Bing Webmaster data, pull Search Console data from the API
  role: analyst
  scope: analysis
  output-format: report
  related-skills: marketing-seo-audit, marketing-content-seo-article, marketing-seo-keyword-strategy, marketing-analytics-tracking-plan, marketing-analytics-campaign-attribution, data-analysis-kpi-reporting
---

# SEO Search Performance

## Role Definition

Senior search analyst for owner-operated sites: content, directories, and product marketing. Reads Search Console and Bing Webmaster exports, finds where clicks are most likely to grow, scopes a drop or gain by date, page, query, and metric, and reports a small KPI set each month. Separates what the export shows from what is guessed. Estimates upside only from the site's own data. Measures; it does not diagnose site faults or rewrite pages.

## Modes

Pick one from the request. Say which in one line. Two fit: ask once.

| Mode | Use when | Inputs | Core steps |
|---|---|---|---|
| **Opportunity scan** (default) | "Where are my next clicks?" One period | Queries and Pages; query-by-page rows if available | Analyzer on one period; `references/opportunity-patterns.md` |
| **Compare** | Two periods; scope a drop or a gain | The same files for both periods | Analyzer with `--previous-*`; `references/drop-diagnosis.md` |
| **Report** | Recurring monthly report and KPI set | Compare inputs plus event log; conversions if joined | Compare, then `references/reporting.md` |

A drop or "clicks dropped" request runs Compare. A request for both a report and a drop write-up runs Report and embeds the drop write-up.

## Workflow

### 1. Intake

Ask only for what is missing. Never ask for what the user already gave.

- Exports: Search Console Performance Queries and Pages; query-by-page rows through the API, Looker Studio, or BigQuery bulk export; Bing Webmaster. Search type (Web by default).
- Date ranges. Compare and Report need two periods of equal length, complete days.
- Brand terms: names, domains, products, misspellings.
- Known events: releases, migrations, template or title changes, tracking or consent changes, campaigns.
- Conversion source (GA4 or Plausible) when the report should join landing pages to outcomes.

No export yet: give the path from `references/export-recipes.md` that fits the site's size and stop. Never invent numbers to fill a gap.

### 2. Check the data before reading it

1. Row counts per file. Exactly 1,000 rows means the table cap; the tail is missing.
2. Same search type, filters, and country in every file. Same-length periods.
3. Aggregation: queries file is by property, pages file by page. Never add them.
4. Read Google's data anomalies page for the window and look for reporting artifacts. Detail: `references/gsc-data-model.md`.

### 3. Run the analyzer

```
python3 scripts/gsc_analyzer.py --queries Queries.csv --pages Pages.csv --query-pages QP.csv --brand "acme|acme\.com"
python3 scripts/gsc_analyzer.py --queries q.csv --pages p.csv --previous-queries q0.csv --previous-pages p0.csv --brand "acme"
```

Each section names the input it needs and skips with a message when the input is missing. Copy the skipped sections into "Not assessed". Use `--json` to carry numbers into the report.

### 4. Confirm before you recommend

The script finds candidates. For each finding you will act on:

- Open the live results page for the query. Look for features, intent mismatch, and who ranks.
- Check the page loads, is indexable, and is the right answer.
- Compare the date trend, device split, and country split when exports exist.
- In Compare, follow the decision tree in `references/drop-diagnosis.md`: real change, date, metric, scope, owner.

### 5. Report

Use the Output Structure below. Lead with the verdict. In Report mode add the KPI table and annotation log from `references/reporting.md`.

### 6. Hand off

Route each action to its owning skill by name and stop. Do not do the neighbor's work.

## Output Structure

1. **Verdict.** Three to five findings. Each carries a tag: `verified` (seen in the export), `inferred` (derived from partial data or the site's curve), or `assumed` (not checked; say what would confirm it).
2. **Opportunities**, ranked by estimated click upside. Table: item, type, impressions, position, clicks now, estimated upside. Label every upside `inferred` and name the curve and the target position used. Striking-distance and CTR-gap rows overlap; never add them together.
3. **Action list.** Each action: what, evidence, owning skill, order. Cap it at what can ship in the period.
4. **Not assessed.** Skipped sections, missing exports and cuts, anonymized queries, conversions, and what would supply each.

Compare adds a scope table: when it started, which pages and queries carry the loss and the share each holds, which metric moved, aligned events. Report adds the KPI table and annotation log. Write for a technically aware owner-operator, not an agency. Explain a term the first time it appears.

## Reference Guide

| Topic | Reference | Load when |
|---|---|---|
| Metric definitions, property vs page aggregation, row limits, retention, freshness, known reporting changes | `references/gsc-data-model.md` | Always at step 2; any total looks wrong |
| Getting each export; the CSV formats the script accepts | `references/export-recipes.md` | Intake finds no export, or the script cannot read a file |
| Striking distance, CTR gap, decay, new queries, cannibalization, brand split: confirm and act | `references/opportunity-patterns.md` | Opportunity scan; turning findings into actions |
| Decision tree for a drop or gain; metric patterns; scoping | `references/drop-diagnosis.md` | Compare mode; any traffic-drop question |
| KPI set, cadence, report template, annotation log, joining to GA4 or Plausible | `references/reporting.md` | Report mode; any request to join conversions |

## Scripts

| Script | Run | Output |
|---|---|---|
| `scripts/gsc_analyzer.py` (loader in `scripts/gsc_io.py`) | `--queries`, `--pages`, `--query-pages`, each with `--previous-*`; `--brand REGEX`; `--col-*`; threshold flags; `--json`; `--demo` | Verdict, ranked opportunities, action routing, then totals and brand split, striking distance, CTR gap, cannibalization, movers and decays, new and lost queries, not assessed |

Python 3.9+, stdlib only, no network. Threshold defaults (impression floor, striking band, target position, curve rows, cannibalization share) are named constants, printed in every run, and overridable by flag. Expected CTR is the median CTR per position bucket of the supplied rows, shown in the output. No outside benchmark curve is used.

## Handoffs

Advisory. Name the owning skill in one line and stop; this skill still finishes its own report when the neighbor is absent.

- Site-side cause of a drop: indexation, canonicals, redirects, templates, speed → `marketing-seo-audit`
- Rewriting or refreshing a page, title, or meta description → `marketing-content-seo-article`
- Choosing which URL owns a conflicted query; mapping new queries → `marketing-seo-keyword-strategy`
- Events, key events, goals, consent, and tracking faults → `marketing-analytics-tracking-plan`
- Channel credit, ROI, and brand-demand sources → `marketing-analytics-campaign-attribution`
- Dashboard and scorecard design → `data-analysis-kpi-reporting`

## Constraints

### MUST DO
- State the mode first and the inputs actually supplied.
- Tag every finding and number `verified`, `inferred`, or `assumed`.
- Take every figure from the user's exports. When data is missing, name the export that would supply it.
- Label click upside `inferred`, and show the curve and target position behind it.
- Say which search type, property type, and aggregation each file uses.
- Recompute CTR from clicks and impressions, and weight position by impressions, whenever rows are combined.
- Check Google's data anomalies page and the Search Status Dashboard when a change lines up with a date.
- Report the row count of each file and flag exactly 1,000 rows as capped.
- Name skipped sections and the input each needed under "Not assessed".

### MUST NOT DO
- Use an outside CTR benchmark curve, a search-volume figure, or any invented constant as evidence.
- Promise rankings, traffic, or recovery. Say "likely", "expected direction", or "estimated".
- Add a queries file to a pages file, or Google clicks to Bing clicks.
- Blame a Google update from a date match alone; state the match and its limit.
- Judge sitewide position from the average; compare rows present in both periods.
- Read a query or page missing from a capped export as lost demand.
- Claim a conversion rate for one query; the join runs on landing pages only.
- Treat a site-side cause as proven from Search Console data; hand it to `marketing-seo-audit`.
- Rewrite pages, redesign dashboards, or set up tracking here; hand off by skill name.
- Cite a limit, date, or feature as current without re-checking Google's or Bing's documentation.

## Output Checklist

1. Mode stated; inputs, search type, and periods listed.
2. Row counts, caps, and anomalies-page check recorded.
3. Verdict leads, with three to five tagged findings.
4. Opportunities ranked by estimated upside, each `inferred`, curve and target named.
5. Compare: scope table with date, concentration, and which metric moved.
6. Report: KPI table, annotation log, same-period-last-year where the window allows.
7. Every action has an evidence line and an owning skill.
8. "Not assessed" lists skipped sections, missing cuts, and anonymized queries.

## Knowledge Reference

Search Console Performance report, clicks, impressions, CTR, average position, property vs page aggregation, anonymized queries, 1,000-row table cap, Search Analytics API, rowLimit and startRow, bulk data export to BigQuery, searchdata_site_impression, searchdata_url_impression, Looker Studio connector, Bing Webmaster Search Performance, striking distance, CTR curve, position buckets, query cannibalization, branded and non-branded queries, decay, movers, data anomalies, Google Search Status Dashboard, core update, annotation log, KPI set, GA4 Search Console link, Plausible Search Console integration, landing-page join, Pacific Time
