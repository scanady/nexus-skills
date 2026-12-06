# Template spec

The template spec is the contract between the dataset and the page. Every block names its source field, says what happens when the field is empty, and says whether the block differs from page to page. Write it before any page is built. Examples use a cocktail entity page; swap in your own entity.

## Spec table format

One row per block. This is the deliverable for Design mode.

| Block | Source field(s) | Required | When empty | Differs per page | Notes |
|---|---|---|---|---|---|
| H1 | `name` | yes | do not publish | yes | exact entity name |
| Quick facts | `spirit`, `glass`, `serve`, `origin` | 3 of 4 | hide the empty line, never print "N/A" | yes | feeds the title and meta |
| Ingredients list | `ingredients` | yes | do not publish | yes | one line per item, units normalized |
| Method | `method` | yes | do not publish | yes | numbered steps |
| Entity description | `description` (prose) | yes, 40+ words | hold the row | yes | written or reviewed by a person (see below) |
| Variations and substitutes | relation table | conditional | omit block | yes | computed from the data |
| Related entities | siblings by `spirit` and shared ingredients | yes | link to the category hub | partly | 4-8 links |
| Breadcrumb | category, then entity | yes | none | partly | matches the URL |
| Source and update note | `source`, `updated` | yes | hold the row | yes | per-fact source where a fact is not common knowledge |

Add columns for structured data only as a pointer: "JSON-LD type: Recipe" and hand the markup to `marketing-seo-structured-data`.

## Required and conditional blocks

**Required for every published page:** unique H1, a facts block, the entity's core content (here ingredients and method), per-entity prose, a breadcrumb, a link up to the hub, and links to siblings.

**Conditional blocks** appear only when the row has the data: images, video, variations, history, FAQ, user ratings, price or availability. A conditional block that renders empty is a defect; a conditional block with filler text is worse. If most rows would show most conditional blocks empty, the dataset is thin (`quality-gates.md`).

Blocks that add length without adding facts do not belong: repeated intros, "why you will love this", category boilerplate pasted on every page. Google says it has no preferred word count and lists writing to a word count as a warning sign (https://developers.google.com/search/docs/fundamentals/creating-helpful-content, verified 2026-12). Judge a block by the fact it carries.

## Variable versus boilerplate

| Content | Rule |
|---|---|
| Per-row facts, prose, relations, computed fields | the substance of the page |
| Site chrome (nav, footer, search box) | fine; not counted as page content |
| Shared explanatory text (how to read the facts, a safety note) | allowed once, short, below the entity content, not the bulk |
| The same sentences with the entity name swapped in | forbidden; `dataset_quality.py` flags it as templated prose |

Owner's gate to set and adjust: the shared share of visible text. A page where most of the visible text is shared with its siblings is a thin page whatever its word count. Choose a limit, write it in the spec, and check a sample by eye. No Google number exists for this; do not cite one.

## Minimum data per row to publish

State the gate as three lists, then give them to `scripts/dataset_quality.py`:

1. **Required fields**: the page is meaningless without them (name, core content).
2. **Optional fields plus a minimum count**: facts that make the page differ from siblings. Default gate in the script is 2.
3. **Prose field plus a minimum word count**: default gate in the script is 40 words. These are the owner's gates, not Google rules.

A row that fails any list is `hold`: do not index it. Show it to users only if it is still useful, with `noindex` (`indexation-rollout.md`).

## Title, H1, and meta description patterns

Google asks for descriptive, concise titles and warns against titles that repeat the same boilerplate or vary by a single piece of information (https://developers.google.com/search/docs/appearance/title-link, verified 2026-12). It states no length limit and says titles are truncated to fit the device width.

| Element | Pattern | Keep unique by |
|---|---|---|
| Title | `{name}: {spirit} cocktail, {serve}` | the name plus a fact that differs between rows; no fixed suffix that repeats the same promise |
| H1 | `{name}` or `{name} recipe` | one H1 per page, entity name first |
| Meta description | one sentence from the row's own facts: key ingredients, serve style, one distinctive point | built from fields; hold the row if the fields are missing |

Rules:

- Never build a title from the query alone with a swapped noun ("Best [thing] in [city] 2026").
- Check every title and description pattern on 10 random rows and on the 5 shortest rows. A pattern that reads well only on rich rows will print gaps on thin ones.
- Google documents programmatic descriptions as acceptable for database-driven sites: "Good descriptions are human-readable and diverse. Page-specific data is a good candidate for programmatic generation" (https://developers.google.com/search/docs/appearance/snippet, verified 2026-12). Keyword strings do not qualify.
- Check duplicates across the set: no two published pages share a title. `scripts/url_pattern_expander.py` checks URL collisions; check titles with the same grouping approach.
- A single page's title and description tuning belongs to `marketing-content-seo-article`.

## Where per-entity prose comes from

In order of preference:

1. **Written or edited by a person** who knows the entity. Best for the pages that drive demand.
2. **Assembled from structured facts** by a rule that adds information: "Sweeter than most gin drinks because of the honey syrup" computed from the data. Each sentence traces to a field.
3. **AI-assisted draft from verified fields**, then reviewed by a person. Allowed with the controls below.

AI generation without added value is named in the spam policy: "Using generative AI tools or other similar tools to generate many pages without adding value for users" (https://developers.google.com/search/docs/essentials/spam-policies#scaled-content, verified 2026-12).

### Keep AI-assisted prose truthful

Google states that generative models "don't retrieve facts" but predict likely words, and that it is "critical to manually factcheck and review all AI-generated content" before publishing, including titles, meta descriptions, structured data, and image alt text (https://developers.google.com/search/docs/fundamentals/using-gen-ai-content, verified 2026-12). Controls:

- Give the model only the row's verified fields and instruct it to use nothing else. No invented history, quotes, awards, health claims, or numbers.
- Require each claim to map to a field. Reject sentences that do not.
- Review a sample per batch before the batch ships; review every row for sensitive topics (health, money, safety).
- Run `scripts/dataset_quality.py --prose-field <field>`. Identical or templated outputs go back, not out.
- Do not rewrite or reword text to defeat the duplicate check. Unique wording over the same facts is spinning, not value.
- Tell visitors how the page was made where they would reasonably ask. Google's "How" question lists whether automation is evident, how it was used, and why (https://developers.google.com/search/docs/fundamentals/creating-helpful-content#how-the-content-was-created).
- Do not invent authors. Google calls fabricated creator profiles deceptive (same page, "Who").

## Checks before the spec is accepted

1. Every block has a source field and an empty-state rule.
2. Two sample rows, one rich and one thin, rendered on paper: do both pages stand alone?
3. Title, H1, meta patterns tested on the five thinnest rows.
4. The gate lists (required, optional, prose) exist and the script runs on a sample.
5. The URL pattern is chosen and checked with `scripts/url_pattern_expander.py`.
