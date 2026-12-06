# Search Console Data Model

What the numbers mean, where they are cut, and which reporting changes put steps in the data. Read this before trusting any total or any period comparison.

Everything below was checked against Google's Search Console Help and API documentation in December 2026. Google changes these pages. Re-read the linked page before you state a limit or a date as current.

## Metric definitions

| Metric | Definition | Notes |
|---|---|---|
| Clicks | Times a user clicked through to your site from Google Search results | Counted per property or per page; see the next table |
| Impressions | How many times your site appeared in Search results | Counted per property or per page; see the next table |
| CTR | Clicks divided by impressions | Recompute it from clicks and impressions. Never average CTR values |
| Average position | Average of the topmost position your site (or page) held in each impression | Impression-weighted. Position 1 is the top. Never average position values across rows without weighting by impressions |

Source: Performance report help, "Overview and basic setup" and "About the data".

## Property vs page aggregation

| Grouping | Aggregated by | Effect |
|---|---|---|
| Chart (always) | Property | Two results from your site for one query count as one impression |
| Table by Queries, Countries, Devices, Dates | Property | Same as the chart |
| Table by Pages or Search appearance | Page | Each URL counts separately; one query can add two impressions and two clicks |
| API with page dimension, or `aggregationType=byPage` | Page | Clicks are credited to the canonical URL |

Consequences:

- Page-level CTR and position run lower than property-level when several of your pages show for one query, because property aggregation reports only the topmost position.
- Chart totals can differ from table totals. Causes Google lists: aggregation difference, the 1,000-row table cap, anonymized queries, and totals that do not add up after a filter.
- Clicks on a duplicate URL count toward its canonical URL, not the URL the user saw.
- Never add a pages file to a queries file. Compare like with like: queries to queries, pages to pages.

## Where rows are cut

| Source | Limit | Verified |
|---|---|---|
| Performance report table | 1,000 rows shown. Rare and long-tail rows can be missing while the chart still counts them | Help, "Troubleshooting data discrepancies" |
| Anonymized queries | Left out of query rows; included in chart totals unless a query filter is on. Bulk export marks them with `is_anonymized_query` and leaves the query empty | Help, "Dimensions and data groupings"; bulk export table reference |
| Search Analytics API | `rowLimit` 1-25,000 per request (default 1,000), page with `startRow`; at most 50,000 rows per day per search type per property, sorted by clicks | API reference; "Getting your performance data"; Help, API export |
| API with page and query dimensions | Some data may be dropped to keep computation bounded. For accurate totals, omit page and query | "Getting your performance data" |
| Bulk export to BigQuery | All performance data except anonymized queries. Rows repeat keys, so always `SUM` | Help, "About bulk data export"; table reference |

A file with exactly 1,000 rows is almost certainly the table cap. The analyzer warns. Treat "lost query" and "new query" findings from capped files as unconfirmed.

## Retention and freshness

| Topic | Fact | Source |
|---|---|---|
| History | Search Console keeps 16 months. Analytics reports built on it show at most 16 months | GA4 Help, "Connect Search Console to Google Analytics" |
| Bulk export history | Starts at setup. It does not backfill. Pull earlier history from the API or reports. Partitions are kept until you set an expiry | Help, "Start a new bulk data export"; table reference |
| Delay | Data is usually available after 2-3 days. GA4 shows it 48 hours after collection | API how-to; Help, data discrepancies |
| Preliminary data | The newest days can change within hours. The report shows complete days by default. API `dataState=all` includes fresh data and may return `first_incomplete_date` | Help, "About the data"; API reference |
| Time zone | Daily data is labelled in Pacific Time. Weeks run Sunday to Saturday; months are calendar months | Help, "Dimensions and data groupings" |
| Empty cells | `~` and `-` in the report export as zero. A zero position means "no value", not position zero | Help, "Overview and basic setup" |

Start a bulk export early. It cannot recover history. The 16-month window also caps year-over-year comparisons: a full-month prior-year comparison needs the month to fall inside the window.

## Search types and appearances

- The API `type` values: `web` (default, the "All" tab), `image`, `video`, `news`, `discover`, `googleNews`, `webMultimodal` (Lens, Circle to Search, image uploads). Each export holds one type. Say which one you pulled.
- The queries dimension is unavailable for multimodal search.
- Search appearance cannot be combined with other dimensions in the API. Run a search-appearance-only query first, then filter by one appearance and add dimensions.
- Brand classification: Google offers a branded and non-branded filter, classified by an internal AI-assisted system, not by regex. It needs a top-level property with enough volume, and some queries are misclassified. The API `brandedClassification` filter has data from February 21, 2026 and cannot combine with a `query` filter. Use your own `--brand` regex for repeatable reporting and say so; check the filter for a cross-check.

## Known reporting changes that create steps

Check the live "Data anomalies in Search Console" page for the date range you analyze. It lists issues from roughly the last 3 to 16 months.

| Date (as listed or reported) | Change | Effect on your data | Source |
|---|---|---|---|
| May 13, 2025 to April 2026 | A logging error mis-reported impressions. Once fixed, impressions fell in the Performance report | Impressions, CTR, and position shift; clicks unaffected. The printed dates on the page are inconsistent (heading April 3, range ends April 27); read the entry | Data anomalies page |
| April 16-27, 2026 | Job listing and Job details appearances not logged | Gap for those appearance types only | Data anomalies page |
| May 7, 2026 onward | FAQ rich results no longer shown in Google Search | Impressions for the FAQ appearance fall to zero; not a ranking loss | Data anomalies page |
| Feb 28 and Mar 1, 2026 | Two days missing from bulk export for some properties; not recovered | Dips in BigQuery daily series only | Data anomalies page |
| 2026, various days | Logging errors on the Discover and Generative AI in Search reports (for example Aug 13-17, restored Aug 21; Nov 9-11) | Those reports only; not the Search results report | Data anomalies page |
| Mar 24, 2023 (Bing) | Chat, News, Images, Videos, and Knowledge Panel sources added to Bing Search Performance | Step up in Bing clicks and impressions; changes average CTR. Average position stays Web only | Bing Webmaster help, "Search performance" |
| September 2025 | Industry reports of a step in impressions and average position after Google dropped support for the `num=100` results parameter | `assumed`: not on Google's anomalies page at the time of checking; confirm with a desktop vs mobile split before you cite it | Third-party reports only |

Rules for using this table:

- A step that lines up with a listed date and moves only impressions, CTR, or position, with clicks flat, is a reporting artifact until shown otherwise.
- Annotate every artifact in the report's annotation log. See `reporting.md`.
- Google's page lists only issues it chose to record. Absence from the page does not prove the data is clean.

## Analysis checklist

1. Say the search type, the property type (domain or URL-prefix), and the aggregation (property or page) of each file.
2. Same-length periods, same weekday start, complete days only.
3. Row count per file. Exactly 1,000 means capped.
4. Compare queries with queries and pages with pages.
5. Recompute CTR and weight position by impressions in every aggregation.
6. Check the anomalies page for the window.
7. Mark anything outside the retention window as unavailable.
