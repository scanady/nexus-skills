# Refresh Playbook

For a published page that lost traffic. The first job is to decide whether to touch it. A refresh on a schedule, or a "freshness" edit with no substance, helps no one: Google's guidance lists changing dates to look fresh, and adding or removing lots of content only to seem fresh, as warning signs.

Finding which pages are decaying, and when, is `marketing-seo-search-performance` work. This playbook starts once a page is named.

## 1. Gather evidence

| Need | Source | If missing |
|---|---|---|
| Clicks, impressions, position by query for the page, before and after the drop | Search Console performance export, same-length periods | Ask for it. Tag every cause `assumed` until data confirms |
| Date the drop began, and whether it fits a known update or site change | Search Console, change log, release notes | Ask what changed on the site |
| Seasonality | Same period last year | Compare year over year before blaming the page |
| Current results for the main queries | Read the results as in `serp-intent-analysis.md` | Ask the user to paste titles and headings |
| Links and conversions on the page | Link export, analytics | Mark not assessed |
| Other URLs on the site that rank for the same queries | Search Console query-to-page rows | Mark not assessed |

## 2. Diagnose

Tag each cause `verified`, `inferred`, or `assumed`.

| Pattern in the data | Likely cause | Direction |
|---|---|---|
| Impressions steady, CTR down | Title or snippet lost to new results, a result feature took the clicks | Rework title and meta; check the results |
| Impressions down, position down on main queries | Competitors improved, intent shifted, facts are stale | Update, or re-fit the page to the new intent |
| Impressions and clicks down on the whole topic, all competitors too | Demand or seasonality | Leave |
| Two of your URLs trade places for one query | Cannibalization | Merge or differentiate |
| Page dropped out of the results | Index or technical fault | Hand to `marketing-seo-audit` |
| Results are now a different page type (products, tools, videos) | Intent no longer fits an article | Redirect or retarget; update will not help |

## 3. Decide

| Decision | Choose when | Do not choose when |
|---|---|---|
| **Update** | The page still fits the intent, has links or history, and the content is stale, thin, or off-angle | The topic is gone or the intent changed to a different page type |
| **Merge** | Two or more of your pages cover the same query and each is weaker for it | They serve different intents |
| **Redirect** | The topic is covered better by another URL of yours, or the page is retired but has links and readers | No close equivalent exists; do not send everything to the home page |
| **Prune** | No traffic, no links, no purpose, and no equivalent. Remove with a 404 or 410 | The page has links or readers: redirect it instead |
| **Leave** | The decline matches demand, seasonality, or a result feature you cannot change; the page is still correct and useful | The page is wrong, stale, or off-intent |

Say which decision applies and the evidence for it. Recommending "update" for every page is a sign the diagnosis was skipped.

## 4. Update procedure

1. Re-read the query results. Update the brief: intent, table stakes, gaps, current facts.
2. Check every fact, number, screenshot, price, and link on the page. Replace or remove what is out of date, citing a dated primary source.
3. Add what the page lacks and the author can supply: first-hand material, a worked example, a current comparison, a missing question.
4. Cut what no longer helps: dead sections, outdated advice, filler. Do not delete content just to shorten the page.
5. Keep the URL unless there is a strong reason to change it. Keep working internal links; add links from newer related pages.
6. Rewrite the title and meta description if CTR was the problem or if the promise changed. Do not add the current year unless the page content is actually for that year.
7. Run `scripts/article_check.py` on the new version and fix the fails.
8. Publish, then ask Google to recrawl through Search Console. Re-reading the title and snippet can take days to weeks per Google's title-link guidance.

## 5. Merge procedure

1. Pick the winner by evidence: more links, more impressions, better fit to intent, cleaner URL. Say why.
2. Move useful, non-duplicate content from the others into the winner. Rewrite for one voice and one outline.
3. Redirect each losing URL with a permanent server-side redirect (301 or 308) to the winner. Google treats permanent redirects as a signal that the target is canonical.
4. Update internal links to point straight at the winner, not through the redirect.
5. Check for chains and loops after publishing.
6. Record the URL map: old URL, new URL, date, reason.

Redirect handling at the server belongs to the site owner; give them the map.

## 6. Date handling

| Situation | What to show |
|---|---|
| Substantial update (facts, steps, advice changed) | Keep the original publication date. Show "Updated <date>", ideally with a one-line note of what changed |
| Typo, link fix, formatting | No date change |
| New year, no content change | No date change and no year added to the title |
| Page is now wrong and cannot be fixed | Remove or redirect it; do not date it as fresh |

- Visible dates and any date in markup must agree. Hand markup to `marketing-seo-structured-data`.
- Do not show a date in the future, or the date of the events the page describes.
- A "last updated" date is a claim to the reader. Make it true.

## 7. Report

1. Decision per page: update, merge, redirect, prune, or leave, with the evidence and its tag.
2. Change list: what changes, why, and which finding supports it.
3. Open items: facts to verify, material the author must supply.
4. Redirect map for merge, redirect, and prune.
5. Measurement plan: compare the same-length periods before and after, and the same period last year. Wait for the pages to be recrawled. Hand the reading of the data to `marketing-seo-search-performance`.
6. State the expected direction only. A refresh can fail to recover traffic; never promise recovery.
