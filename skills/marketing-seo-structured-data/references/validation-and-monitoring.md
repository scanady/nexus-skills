# Validation, Testing and Monitoring

How to confirm markup is correct, ship it, and diagnose "valid but no rich result". Tool names and menu labels change; re-check Google's current documentation for exact report names.

## The tools

| Tool | Use it to |
|---|---|
| `scripts/jsonld_check.py` (offline) | Extract every JSON-LD block, find parse errors, and check each node's required and recommended properties, formats, and retired types. Fast first pass; no network except `--url` |
| Rich Results Test (`search.google.com/test/rich-results`) | The authoritative per-feature eligibility check for a URL or pasted code |
| Schema Markup Validator (`validator.schema.org`) | Generic schema.org syntax and vocabulary, with no Google feature opinion. Use for types Google has no rich result for |
| URL Inspection (Search Console) | See how Google rendered and indexed the live page, and request indexing |
| Rich result reports (Search Console) | After release: valid, warning, and error counts per feature, with example URLs |
| Performance report (Search Console) | Measure effect: filter by search appearance and compare clicks, impressions, CTR before and after |

The old Structured Data Testing Tool is gone. Types Google retired also left the Rich Results Test and the reports (Sept 2025 for course info, claim review, estimated salary, learning video, special announcement, vehicle listing; Jan 2026 for practice problems; FAQ in 2026). A missing report for those types is not a fault. Search Console API support for retired types ended on a schedule in the changelog.

## Reading `jsonld_check.py`

| Output | Meaning | Action |
|---|---|---|
| `FAIL` | A required property is missing or empty, a format is invalid, `@context` is wrong, or a block does not parse | Fix before release; the item is not eligible |
| `WARN` | A recommended property is missing or odd, a type is retired, or a date is stale | Add the property if the page can support it honestly; drop retired types from the plan |
| `NOTE` | Optional detail, or a gated or reduced type | Read; no change needed |
| `PASS` | No required or recommended gaps in the script's table | Still confirm in the Rich Results Test |

Limits `verified` in the script header: the property table is a snapshot of Google's docs; Microdata and RDFa are not parsed; the script cannot see whether markup matches visible content, whether the page is indexable, or whether a review is genuine. Those are your checks below.

## Pre-release checklist

- [ ] Every block parses (no trailing commas, straight quotes).
- [ ] `@context` is `https://schema.org`; `@type` is the most specific correct type.
- [ ] Required properties are present for the feature (check the feature page, not memory).
- [ ] Dates are ISO 8601 (`2026-07-15` or `2026-07-15T09:00:00-05:00`); durations are `PT30M` style; URLs are absolute; numbers are plain (`19.99`, not `$19.99`); enums are exact (`https://schema.org/InStock`).
- [ ] Every value matches what a reader sees on the page. Nothing hidden or invented.
- [ ] Image and URL values are crawlable.
- [ ] Shared entities use one `@id`; several items are nested or in `@graph`.
- [ ] The type is not in the retired table in `structured-data-guidelines.md`.
- [ ] The Rich Results Test detects the intended feature with no errors. Warnings on recommended properties are acceptable but worth filling.

## Errors and warnings

- **Error:** the item is ineligible until fixed (missing required property, wrong type).
- **Warning:** eligible, but a recommended property is absent. Add it where data exists.

## Ship and monitor

1. Run `jsonld_check.py` on the template output, then the Rich Results Test on code, then on the live URL.
2. Release to the live, crawlable page. Put the same markup on duplicate URLs.
3. URL Inspection: confirm Google renders the markup; request indexing for key pages.
4. Watch the rich result report as Google recrawls (days to weeks).
5. Compare Performance for that search appearance before and after. Expect a CTR effect, not a ranking effect.

## "Valid but no rich result": decision tree

Eligibility is not display. Work in order.

1. **Is the feature still live?** Check the retired table in `structured-data-guidelines.md` and the current gallery. FAQ, HowTo, sitelinks search box, course info, claim review, and the other retired types never show.
2. **Is the feature gated or limited?** Vacation rental, math solver, book actions, and the restaurant carousel need a program, not only markup. Breadcrumbs show on desktop only; the movie carousel on mobile only. Events must be physical and public.
3. **Does the test show zero errors?** If not, fix required properties first.
4. **Is the page indexed?** URL Inspection. No index, no rich result.
5. **Is the markup in the rendered HTML?** JavaScript-injected JSON-LD must appear in the rendered DOM. Images and URLs must not be blocked.
6. **Does the markup match visible content, and is the content good enough?** Google withholds rich results on thin, spammy, or mismatched pages. Reviews must be visible and genuine; self-serving business reviews do not qualify.
7. **Is any data stale?** An expired `priceValidUntil`, a past event, or an expired job can suppress the result.
8. **Manual action?** Search Console, Manual actions, "Structured data issue".
9. **Canonical and duplicates:** markup on the canonical and, ideally, all duplicates.
10. **It is Google's call, and it takes time.** Even correct markup may not show. Do not declare failure within days of release.

## Common concrete mistakes

- Relative image or `item` URLs.
- Dates as `07/15/2026`; times without timezone.
- Reviews or ratings that the page does not show, or a site-wide rating on one product.
- `"price": "$19.99"` or a short-form `availability`.
- Several conflicting blocks for one entity instead of one `@graph` or `@id` links.
- A second `Organization` block on every page instead of one entity referenced by `@id`.
- FAQ or HowTo markup added in 2026 in the hope of a rich result.
- Online-only events marked up for the event experience.
