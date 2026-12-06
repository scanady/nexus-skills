# Data defensibility

A page set is only as defensible as its data. Ask one question per dataset: **what does this page hold that the top results do not?** Run this before you design a template. Tag each answer `verified` (checked against live results), `inferred`, or `assumed`.

## Five tests

1. **Who else has it?** Search for three sample rows. If the same facts, in the same shape, appear on several sites, the data alone does not justify a page.
2. **Can a competitor rebuild it in a weekend?** Scraped lists, public feeds, and API pulls can. Years of curation, measurement, or customer history cannot.
3. **Does each row carry its own facts?** Count the distinct facts per row, not columns. A row of one name and generic attributes shared by its siblings carries almost none.
4. **Can you say where each fact came from?** A fact without a source is a liability on a page that claims to inform.
5. **Does the page finish the visitor's task?** A visitor who must search again to complete the job did not get a useful page.

Fail tests 1 and 2 together with no added value: no-go for that dataset. Fail 3 or 4: hold the rows until the data improves.

## Data sources and what each needs added

| Source | What it gives | Main risk | Add before publishing |
|---|---|---|---|
| Proprietary (you collected or measured it) | facts nobody else has | gaps; stale rows | method note, collection date, update rule; per-row prose that interprets the facts |
| Product-derived (your own users' or system's data) | real usage, prices, outcomes | privacy; small samples per row | aggregate and anonymize; show sample size; suppress rows below a minimum count |
| User-generated (reviews, submissions, tips) | first-hand experience at scale | spam, low quality, no moderation | moderation, reputation gate, `noindex` for new-user content (below), editorial summary on top |
| Licensed (you pay for or are granted a feed) | clean, complete records | other licensees publish the same data | your own layer: curation, tests, comparisons, sorting, original text; check the license allows republishing and what attribution it needs |
| Public or open (government, open datasets, Wikipedia-derived) | free, broad | everyone has it; license terms (attribution, share-alike) | analysis, cleaning, joins with your data, local context; attribution as the license requires |
| Scraped or aggregated from other sites | breadth fast | scraping and copying risk; terms of service; copyright | do not publish as is; use for research or as a lead list, then verify and rewrite from your own knowledge. Acquiring data: `engineering-dev-data-scraper` |
| AI-generated facts | volume | hallucination; no source | never a data source; AI drafting from verified fields only (`template-spec.md`) |

## Value-add ladder

Each step up makes a page more worth an index slot. Public data needs the most steps; proprietary data needs fewer.

1. **Facts**: values per row (necessary, rarely sufficient).
2. **Relations**: links between rows (substitutes, pairings, parent and child, "often used with"). Computed from the data, not typed per page.
3. **Computed fields**: counts, ranks, comparisons against the category ("sweeter than most gin drinks"). Verify each against the data.
4. **Editorial judgment**: a short human-written view per row or per cluster: when to choose it, what to watch for.
5. **First-hand experience**: tested, tasted, measured, photographed by someone on the team.

For a recipe or entity database the practical target is steps 1-3 on every row plus step 4 or 5 on the rows that drive demand. Rows stuck at step 1 are `hold` candidates (`quality-gates.md`).

## Licensing and rights checks

State what you assumed and what you checked; this skill does not give legal advice.

- Facts (an ingredient list, a date, a measurement) are generally not copyrightable, but the way another site wrote about them is. Confirm with the license or counsel when it matters.
- Read the license of every licensed or open source: attribution duty, share-alike, commercial use, and whether you may republish rows publicly.
- Images and descriptions inside a feed often carry different rights than the facts. Check them separately.
- Record the source and license per column in the data dictionary, not in someone's memory.

## User-generated data

Google's guidance on user-generated spam suggests adding a `noindex` robots meta tag to posts from new users with no reputation, then allowing indexing once reputation exists, and using `nofollow` or `ugc` link attributes on links in untrusted content (https://developers.google.com/search/docs/monitor-debug/prevent-abuse, verified 2026-12). Apply the same gate to user-submitted entity pages: unmoderated submissions start as `hold`.

## Data requirements to hand to the template

Before moving to Design, write the data dictionary: one line per column with `required`, `optional`, or `prose`; source; license; update rule; who fixes a bad value. `scripts/dataset_quality.py` takes the required, optional, and prose columns as flags, so the dictionary and the gate stay the same list.

## When the data is thin

If the dataset fails the tests, the options in order: (1) enrich it (research, user contribution, a licensed layer), (2) publish fewer, richer pages, (3) publish a single strong category or guide page instead of many weak leaves, (4) do not build. Say which one in the report and what would change the verdict.
