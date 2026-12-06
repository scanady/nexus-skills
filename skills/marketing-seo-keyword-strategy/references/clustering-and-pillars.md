# Clustering and Pillars

Group queries so that each group is one page's job. The rules: one page per intent, and queries whose results overlap belong to one page.

## Principle

A search engine matches a page to a need, not to a string. "Cold email templates" and "cold email template" are one need. "Cold email templates" and "cold email software" share words and are two needs. Clustering by words gets close; clustering by what the results page returns gets it right.

## Draft, then confirm

1. Run `scripts/keyword_cluster.py` on the exports. It groups near-duplicate queries by shared content words and reports intent, demand, ranking URLs, a `narrower than` hint, and conflicts.
2. Treat every cluster as a draft. The script cannot see synonyms ("tools" vs "software") and cannot tell that different wordings return the same results.
3. For each cluster you will act on, read the live results for its primary query (`intent-and-serp-reading.md`) and apply the overlap test.
4. Record the verdict per cluster: confirm, split, merge with another cluster, or park.

## Split or merge

| Evidence | Verdict |
|---|---|
| Different intents inside one cluster (script flags MIXED INTENT) | Split: informational and transactional queries need different pages |
| Results favor different page types for two queries | Split |
| Most top results are shared between two clusters | Merge into one page |
| A modifier changes the product, not the phrasing ("trail running shoes" vs "running shoes") | Split; they are different items |
| A modifier narrows the audience ("for small business") and results are the same pages | Merge; cover it as a section |
| A modifier narrows the audience and results are different pages | Split; it is its own topic |
| Singular and plural, word order, "2026", "best", "top" | Merge; wording only |
| Synonyms with the same results | Merge, using the more common term as primary |
| Synonyms with different results | Split |

When the evidence is thin, start with one page and split later when impressions show two clear needs. Splitting a page that works is more costly than merging a page that does not.

## Reading script output

| Output | Meaning | Action |
|---|---|---|
| CONFLICT | Two or more URLs rank for one cluster | Go to `keyword-mapping.md`, cannibalization |
| MIXED INTENT | The cluster's queries span several intents | Split by intent, or confirm that one page really serves both |
| narrower than "X" | This cluster's words contain another cluster's words | Pillar candidate: X may be the parent topic |
| Unclustered | Below the minimum size | Review the list; a single high-demand query can still deserve its own page |
| No ranking URL | Search data shows no page for this cluster | Gap candidate; check that a page exists and is indexed before building |
| Brand queries | Separated by `--brand` | Handle apart; they are demand you already own |

## Pillars and clusters

A pillar page covers a broad topic and links to cluster pages, each owning one specific need. Cluster pages link back and to their neighbors where it helps the reader.

| Part | Role | Example |
|---|---|---|
| Pillar | Broad head topic; overview, definitions, routes into the details | "Hiking boots" guide |
| Cluster page | One specific need with its own intent | "How to break in hiking boots", "Waterproof hiking boots" |
| Supporting queries | Variants that the same page answers | "Breaking in new boots" |

Design rules:

1. Build a pillar only when you have, or will publish, several real cluster pages beneath it. A pillar with no depth is a thin overview.
2. A pillar should target the broad query only if its results show overview-type pages. If the head term returns product pages, the pillar is a category page, not an article.
3. Each cluster page owns one primary query. The pillar does not repeat their targets; it summarizes and links.
4. Small sites: start with the three to five cluster pages that answer the most valuable questions, then add the pillar when the pages exist.
5. Name each cluster by its primary query so the map, the backlog, and the briefs use one label.

Where the pages sit in the URL tree, and how they link, belongs to `marketing-seo-audit` (structure and internal linking). Many pages from one template belong to `marketing-seo-programmatic`.

## Checklist

1. Each cluster has one primary query and one intent verdict.
2. Each verdict rests on a live results read, or is tagged `inferred`.
3. Mixed-intent clusters are split or justified.
4. Each pillar names the cluster pages beneath it.
5. Unclustered queries are reviewed, not discarded.
