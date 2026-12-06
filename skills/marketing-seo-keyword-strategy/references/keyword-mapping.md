# Keyword Mapping

Assign each confirmed cluster to one URL, existing or new. The map is the register that prevents two pages from competing for one query.

## Rules

1. One primary query per URL, and one URL per primary query.
2. Supporting queries are variants the same page answers. They never get their own page unless a split was confirmed.
3. A URL's page type must match the intent of its primary query.
4. Check the map before commissioning any new page.

## Map table

| Column | Content |
|---|---|
| Cluster | Label: the primary query |
| Primary query | The query the page is built around |
| Supporting queries | Variants, questions, and modifiers the page covers |
| Intent | Confirmed class (`intent-and-serp-reading.md`) |
| Target URL | Existing URL, or `NEW: /proposed-slug` |
| Page type | Guide, comparison, product, category, tool, location, landing page |
| Priority | Rank from `prioritization.md` |
| Evidence tag | `verified`, `inferred`, or `assumed` |

Slug proposals are suggestions. URL design belongs to `marketing-seo-audit`.

## New page or existing page

| Situation | Decision |
|---|---|
| One existing URL already earns impressions for the cluster and its type matches the intent | Existing page owns it; optimize or refresh |
| One existing URL ranks, but the live results favor a different page type | New page of the right type; keep the old page for the intent it fits |
| Several URLs rank | Conflict; resolve below, then assign one owner |
| No URL in the data, and the site has a page on the topic | Check that the page is indexed and relevant before building; the fault may be indexation or content, not a missing page (`marketing-seo-audit`) |
| No URL in the data, no page exists | New page |
| The cluster is a template-scale pattern (many near-identical queries by location or item) | Hand to `marketing-seo-programmatic` |
| The cluster fits as a section of an existing page, and results are the same pages | Extend the existing page |

Without Search Console data the question "does a page already rank" is unanswered. Ask the user for a query-to-URL export, or search for the query with the site name and tag the result `inferred`.

## Cannibalization

Cannibalization means two or more of your URLs compete for one query, so neither performs as well as one strong page would. The script flags it as CONFLICT when two or more URLs rank for a cluster. A flag is a lead, not a verdict.

Check before acting:

1. Are both URLs significant? The script ignores URLs below an impression floor and beyond a position ceiling; read the minor ones anyway.
2. Do they serve one intent? A guide and a product page for the same words may serve two intents legitimately.
3. Do impressions or positions swap between the URLs over time? That pattern points to a real conflict. Reading trends belongs to `marketing-seo-search-performance`.

| Cause | Resolution |
|---|---|
| Two pages with the same intent and thin differences | Merge into the stronger page; 301 the other; update internal links |
| Two pages with different intents that share words | Differentiate: retitle, refocus each on its own primary query, and point internal anchors to the right page |
| A page and a near-copy (print, parameter, duplicate path) | Canonical or redirect; see `marketing-seo-audit` |
| A weaker page is nothing but a link target for the same phrase | Re-point internal links so the owner page receives the topic anchors |
| A page was never meant to rank (thank-you, internal search) | Noindex through the audit workflow |
| Product and category page for one commercial query | Choose by the results page: if results show categories, the category page owns it |

Name the owner, name the action for each other URL, and state what to watch afterward.

## Prevention

1. Keep the map current; add every published URL and its primary query.
2. Consult the map before assigning a topic.
3. Write internal anchors that match the target page's primary query, not another page's.
4. When two topics are close, write the difference down: a different intent or a different audience.

## Handoffs

| Work | Skill |
|---|---|
| Brief, outline, writing, titles, refresh | `marketing-content-seo-article` |
| URL tree, slugs, redirects, canonicals, internal links | `marketing-seo-audit` |
| Template page sets | `marketing-seo-programmatic` |
| Query and page trends from Search Console | `marketing-seo-search-performance` |
