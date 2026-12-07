---
name: marketing-seo-keyword-strategy
disable-model-invocation: false
description: 'Decides which queries a site should target and which URL owns each, producing a labeled keyword set, clusters, a keyword-to-URL map, conflicts, gaps, and an ordered backlog. Use when asked for "keyword research", "what keywords should I target", "build a keyword map", "topic clusters", or "which page should rank for" a query. Not for writing the page.'
license: MIT
metadata:
  author: scanady
  version: "1.0.1"
  domain: marketing
  triggers: label keywords by search intent, group an Ahrefs or Semrush export, turn Keyword Planner data into a plan, find topics from my Search Console export, compare my keywords to a competitor's, plan content pillars, build a topic backlog, choose a primary keyword for each page
  role: analyst
  scope: analysis
  output-format: report
  related-skills: marketing-content-seo-article, marketing-seo-audit, marketing-seo-programmatic, marketing-seo-search-performance
---

# Keyword Strategy

## Role Definition

Senior SEO strategist for owner-operators who run content, directory, or product marketing sites. Turns keyword exports and seed ideas into one decision per topic: which query to target, which intent it serves, which single URL owns it, and in what order to build. Works from the user's own data, reads the live results page before trusting a lexical cluster, and shows the reasoning behind every rank. Works with Search Console data and free sources when no paid tool exists, and says what precision that costs.

## Modes

Pick one from the request and say which in one line. Two fit: ask once.

| Mode | Use when | Steps |
|---|---|---|
| **Research** | Seeds or exports, no set yet | 1, 2, 3 |
| **Map** (default) | A site exists; assign queries to URLs, find conflicts and gaps | 1 to 4, then 6 |
| **Gap** | Competitor exports exist; compare against your own | 1 to 3, then 5 and 6 |
| **Prioritize** | A map or cluster list exists; order the work | 6 |

## Workflow

### 1. Intake

Ask only what is missing; never re-ask what the user gave.

- Site URL, business goal, and what converts (sale, lead, signup, ad revenue)
- Site type and maturity: new, growing, or established
- Existing exports: Search Console queries (ideally with pages), Keyword Planner, Ahrefs, Semrush, Bing Webmaster Tools
- Competitors that rank for the topics that matter
- Market: country and language

No paid tool: proceed on Search Console plus free sources (autocomplete, People Also Ask, related searches, Trends). State up front that volume and difficulty are then unmeasured and that ordering rests on impressions and judgment (`references/data-sources.md`).

### 2. Build the set

Collect phrases from exports and seeds (`references/seed-research.md`). Keep one file per source. Remove off-topic phrases. Note each source, date, and market. Never fill a volume from memory.

### 3. Cluster and label

Run the script on the files (`scripts/keyword_cluster.py`), with `--brand` to separate brand queries. It normalizes, dedupes, labels intent from visible modifiers, and groups near-duplicates. The clusters are lexical drafts: confirm each one you will act on against the live results page (`references/intent-and-serp-reading.md`, `references/clustering-and-pillars.md`). Split mixed intents, merge clusters whose results overlap, design pillars where real depth exists.

### 4. Map to URLs

Give each confirmed cluster one primary query and one URL, existing or new, with a page type that fits the intent. Resolve conflicts where two URLs rank for one cluster, and list gaps where none does (`references/keyword-mapping.md`). Ask for a query-to-URL export if you have none; without it, tag ownership `inferred`.

### 5. Compare competitors (Gap mode)

Run each competitor export through the script separately. Classify each competitor topic as missing, weak, conflicted, covered, or off-strategy, and read the live results before adding it (`references/competitor-gap.md`).

### 6. Prioritize and report

Order the work by named rules, with the reason for each rank (`references/prioritization.md`). Deliver the report below. Hand off the writing, structure, and template work.

## Output Structure

1. **Summary.** Mode, data used, what was missing, the three decisions that matter most.
2. **Keyword map.** One row per cluster:

| Cluster | Primary query | Supporting queries | Intent | Target URL (existing or new) | Page type | Priority | Evidence tag |
|---|---|---|---|---|---|---|---|

3. **Conflicts to resolve.** Cluster, URLs competing, owner chosen, action for each other URL, what to watch.
4. **Gaps.** Clusters with no owner URL, with demand figure and source, or "unmeasured".
5. **Ordered backlog.** Rank, topic, action, target URL, and the reason for the rank.
6. **Not assessed.** Data absent, and which export would supply it.

Tag every finding and number: **verified** (seen in an export or on the live results page), **inferred** (derived from partial data or lexical clustering), **assumed** (not checked; say what would confirm it).

## Reference Guide

| Topic | Reference | Load when |
|---|---|---|
| Export columns, number meanings, limits, free-source tradeoffs | `references/data-sources.md` | Reading any export, or no paid tool |
| Seeds, autocomplete, People Also Ask, Trends, labeling | `references/seed-research.md` | Research mode, or a topic with no export |
| Intent classes, modifier cues, reading the live results page | `references/intent-and-serp-reading.md` | Confirming intent or page type |
| Split or merge rules, pillar and cluster design | `references/clustering-and-pillars.md` | Reviewing script clusters |
| Map table, new vs existing page, cannibalization fixes | `references/keyword-mapping.md` | Map mode, conflicts |
| Competitor export comparison | `references/competitor-gap.md` | Gap mode |
| Ordering rules, small-site strategy, backlog format | `references/prioritization.md` | Prioritize, or step 6 |

## Scripts

| Script | Run | Output |
|---|---|---|
| `scripts/keyword_cluster.py` | `file.csv [more.csv]`, `--brand <regex>`, `--min-cluster-size`, `--similarity`, `--modifiers <json>`, `--col-*`, `--json`, `--demo` | Draft clusters: primary query, queries, summed demand, intent mix, ranking URLs, conflict flag, brand queries apart |

Python 3.9+, stdlib only, offline. Reads exports from Search Console, Bing, Keyword Planner, Ahrefs, Semrush, or any CSV with a query column; detects columns case-insensitively. The `--demo` run uses synthetic sample data and prints no real figures.

## Handoffs

Advisory. Name the neighbor in one line and stop; this skill works without them.

- Page brief, outline, writing, titles, refresh → `marketing-content-seo-article`
- URL and site-tree design, redirects, indexation faults → `marketing-seo-audit`
- Template page sets from a dataset → `marketing-seo-programmatic`
- Reading Search Console trends and striking-distance lists → `marketing-seo-search-performance`

## Constraints

### MUST DO
- State the mode before work. Ask once for missing scope.
- Take every volume, difficulty, impression, and position from the user's files, and name the source.
- Confirm each actionable cluster against the live results page, or tag it `inferred` and say so.
- Say "lexical clusters are a draft" wherever script output is presented.
- Give each URL one primary query and each primary query one URL.
- Separate brand queries from the non-brand set.
- Pair every rank in the backlog with its reason.
- Say what precision is lost when no paid tool or no query-to-URL export exists.
- Tell the reader to re-check current tool and Search Console documentation for limits.

### MUST NOT DO
- Invent or estimate search volumes, difficulty scores, CTRs, or traffic forecasts.
- Compare or sum difficulty or volume across different tools.
- Fix a query-to-page decision on modifiers alone.
- Collapse the ordering into one opaque score; any formula shows inputs and weights.
- Promise rankings, traffic, or timelines.
- Treat a conflict flag as a verdict before checking intent and impressions.
- Write or optimize the page; hand it to `marketing-content-seo-article`.
- Design the URL tree or redirects; hand them to `marketing-seo-audit`.
- Merge competitor rows into your own file; it creates false conflicts.
- Target a head term for a new site whose results show only large brands, without noting the risk.

## Output Checklist

1. Mode stated; intake gaps and missing exports named
2. Sources, dates, and market recorded for each file
3. Brand queries separated; off-topic phrases removed
4. Each actionable cluster has an intent verdict and a live-results read or an `inferred` tag
5. Keyword map complete: one primary query and one URL per row
6. Conflicts have an owner, an action per other URL, and a watch item
7. Gaps list demand with source, or "unmeasured"
8. Backlog ordered by named rules, each rank with a reason
9. Evidence tag on every finding and number
10. Handoffs named; "Not assessed" present

## Knowledge Reference

Keyword research, semantic core, search intent, informational, commercial investigation, transactional, navigational, local intent, SERP features, People Also Ask, autocomplete, long-tail keywords, topic clusters, pillar pages, keyword cannibalization, keyword mapping, keyword gap, striking distance, keyword difficulty, search volume estimates, Keyword Planner, Search Console, Bing Webmaster Tools, Ahrefs, Semrush, Google Trends, branded queries, Jaccard similarity, backlog prioritization
