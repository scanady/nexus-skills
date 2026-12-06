# Quality gates

Two layers. **Google's policies** say what can get a set demoted or removed: read them as the floor. **The owner's gates** decide which rows ship: stricter than the floor and adjustable. Never present an owner gate as a Google rule.

Policy text below was verified against the live pages in December 2026. Re-check each URL when you write a report; Google edits these pages.

## Google's policies that bear on page sets

| Policy | What it says | Source |
|---|---|---|
| Scaled content abuse | "many pages are generated for the primary purpose of manipulating search rankings and not helping users", typically "large amounts of unoriginal content that provides little to no value to users, no matter how it's created". Examples: generative AI used to generate many pages without adding value; scraping feeds or search results into many pages, including through synonymizing or translating; stitching content from different pages without adding value; many pages that make little sense but contain search keywords. Google's remedy line: "exclude it from Search". | https://developers.google.com/search/docs/essentials/spam-policies#scaled-content |
| Doorway abuse | pages "created to rank for specific, similar search queries" that lead users to intermediate pages that are less useful than the destination. Examples include region or city pages that funnel to one page, pages generated to funnel visitors into the usable part of a site, and "substantially similar pages that are closer to search results than a clearly defined, browseable hierarchy". | https://developers.google.com/search/docs/essentials/spam-policies#doorway-abuse |
| Scraping | republishing others' content without original value, modified only by synonym swaps or automated techniques, or reproducing feeds without "some type of unique benefit to the user". | https://developers.google.com/search/docs/essentials/spam-policies#scraping |
| Generative AI guidance | generating many pages with AI "without adding value" may violate the scaled-content policy; fact-check and review all AI content, including titles, meta descriptions, and structured data. | https://developers.google.com/search/docs/fundamentals/using-gen-ai-content |
| Helpful-content self-assessment | questions on originality, completeness, value compared with other results, and whether content is "mass-produced" so pages "don't get as much attention or care"; plus the Who, How, Why test. | https://developers.google.com/search/docs/fundamentals/creating-helpful-content |

Consequence stated by Google: sites that violate the spam policies "may rank lower in results or not appear in results at all", found by automated systems and human review, and a manual action is possible (https://developers.google.com/search/docs/essentials/spam-policies). The policy is about purpose and value, not about the method: a database-driven set is not abuse by itself.

## Self-assessment questions to run on a sample

Pick 10 rows, rich and thin. For each page ask (from the helpful-content page above):

- Does it provide original information, or substantial added value over any source it draws on?
- Is it a substantial, complete description of the entity?
- Does it provide substantial value compared with other pages in the results?
- Is it mass-produced so that individual pages get no attention or care?
- Would the visitor need to search again for a better answer?
- Does it make clear who made it and how, and why it exists? (Who, How, Why)

Two "no" or "yes, a problem" answers on a page mean its row is `hold`. A pattern across the sample means the template or the data is the problem; stop and go back to Design.

## The owner's row gates (adjustable)

`scripts/dataset_quality.py` applies these. Defaults are named constants in the script; change them by flag and write the chosen values in the spec.

| Gate | Default | Meaning | Rationale |
|---|---|---|---|
| Required fields | declared by you | every one present, not a placeholder (n/a, tbd) | the page has no purpose without them |
| Optional fields | at least 2 filled | facts beyond the core | a page must differ from siblings by more than its name |
| Prose words | at least 40 | per-row text about this entity | about three specific sentences; Google names no word count |
| Near-duplicate similarity | 0.85 | field-tagged word overlap between two rows | flags rows that differ by a word or two |
| Templated prose similarity | 0.80 | sentence frame shared after masking each row's own values | flags one sentence with nouns swapped |

### Publish, hold, suppress

| Verdict | Rule | Action |
|---|---|---|
| **publish** | clears every gate | ship in a monitored batch (`indexation-rollout.md`) |
| **hold** | missing required field, too few optional facts, prose missing, short, identical, or templated, key collision, or near-duplicate of an earlier row | do not index: fix the data, then re-run. Keep the URL out of the sitemap; `noindex` it if it stays live for users |
| **suppress** | no identity, or exact copy of another row | do not build, or merge into the kept row; if a URL exists, 301 to the kept page or return 404/410 |

Never recommend publishing a row below the gate. Do not lower a gate to make the count look better; if a share of the set fails, the report says so.

### Near-duplicate rules

- Method: each row becomes a set of field-tagged words over the declared fields; rows whose Jaccard similarity reaches the threshold form a group. The first row is the proposed keeper; the owner may pick another.
- Resolve a group one of three ways: (1) merge the rows into one entity page and 301 the others, (2) add what really differs (a variation, region, or version) so each page stands alone, (3) hold the later rows.
- Do not reword near-identical rows to pass the check. Reworded text over the same facts is the same page.
- Two entities that differ by one ingredient may deserve one page with a variations section rather than two pages.
- Key collisions (same slug after folding case, accents, and punctuation) are a data fault first: confirm they are really two entities.

### Set-level gates

Set the numbers with the owner before launch and record them. Starting points, all assumed and adjustable:

| Question | Starting rule |
|---|---|
| Share of rows publishable now | state it; if under half, enrich the data before any rollout |
| Hold and suppress rows | stay out of the index and out of the sitemap |
| Templated or identical prose group | fix before the first batch; a group is a template defect, not a row defect |
| Pages per entity attribute combination | none unless the combination has its own data and demand |

## Fixing, not hiding

Removing the symptom (noindexing everything weak while keeping the same weak dataset) is fine as a first step. The fix is better data, merged duplicates, and fewer, richer pages. Rescue mode (`rescue-triage.md`) sorts the existing pages by this standard.

## Hand-off

- AdSense "low value content" review of the finished set: `marketing-seo-adsense-readiness`. Its policy is not Google Search's policy; do not merge the two.
- Site-wide crawl and indexation faults outside the set: `marketing-seo-audit`.
