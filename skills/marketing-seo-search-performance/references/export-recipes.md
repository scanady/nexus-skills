# Export Recipes

How to get each export and what `scripts/gsc_analyzer.py` accepts. Pick the richest source the owner can reach. Row-level detail decides which sections run.

| Source | Gives | Cost and effort | Best for |
|---|---|---|---|
| Performance report export (UI) | Queries and Pages as separate files, up to 1,000 rows each | Free, two minutes | First scan; small sites |
| Looker Studio table export | Query and URL together in one table | Free, ten minutes | Query-by-page rows without code |
| Search Analytics API | Query and page rows, up to 25,000 per request, 50,000 per day per type per property | Free; needs an authorized script or add-on | Mid-size sites; history before a bulk export existed |
| Bulk export to BigQuery | Daily rows, all except anonymized queries | Google Cloud billing; free tier exists; no backfill | Large sites; long-running reporting |
| Bing Webmaster Search Performance | Keywords and Pages, Web traffic only | Free, `Download` button | Sites with real Bing traffic |

Re-check each path in current Google and Microsoft documentation before you give click-by-click steps. Menus move.

## What the script accepts

CSV only. One file per input flag.

| Flag | Rows carry | Needed columns |
|---|---|---|
| `--queries` | One row per query | query, clicks, impressions (CTR and position optional) |
| `--pages` | One row per page | page, clicks, impressions |
| `--query-pages` | One row per query and page pair | query, page, clicks, impressions |
| `--previous-queries`, `--previous-pages`, `--previous-query-pages` | Same shape, earlier period | Same |

Column detection is case-insensitive. These headers are matched without flags:

| Field | Headers recognized |
|---|---|
| query | `Top queries`, `Queries`, `Query`, `Search query`, `Keyword`, `Search term` |
| page | `Top pages`, `Pages`, `Page`, `URL`, `Landing page`, `Address` |
| clicks, impressions | `Clicks`, `Impressions` |
| ctr | `CTR`, `Avg. CTR`, `Site CTR`, `URL CTR`, `Click-through rate` |
| position | `Position`, `Average position`, `Avg. position`, `Avg. impression position` |

Anything else: pass `--col-query "Häufigste Suchanfragen"` and the matching `--col-*` flags. A file that cannot be mapped stops with the headers it found.

Parsing the script does for you:

- UTF-8 or UTF-16 byte-order marks; comma, semicolon, or tab delimiters.
- CTR as `5.2%` or `5,2%`. CTR is checked against clicks divided by impressions, then recomputed from clicks and impressions. A mismatch beyond rounding on more than 5% of rows prints a note: wrong column, or mixed aggregation.
- Thousands separators in clicks and impressions (`1,234` and `1.234` both read as 1234). Decimal commas in CTR and position (`12,3`). A lone separator followed by exactly three digits in a count column is a thousands separator; in a CTR or position column it is a decimal mark.
- Duplicate keys in one file are summed, with position weighted by impressions.
- `-` and `~` cells become zero. Zero position means no position and is left out of position math.
- Blank queries (anonymized rows in some tools) are skipped and counted.

A file with both query and page columns passed as `--queries` stops with a pointer to `--query-pages`.

## 1. Performance report export

1. Open Performance, choose the search type (Web is the default), set the date range, and export again for the previous range. Use full weeks or full months.
2. Export. Google's download holds one file per table, such as `Queries.csv` and `Pages.csv`, usually in a zip. Open the file once to confirm the header row.
3. Typical header: `Top queries,Clicks,Impressions,CTR,Position`. Pages: `Top pages,Clicks,Impressions,CTR,Position`. Your file is the authority.
4. Count rows. 1,000 means capped; say so in the report.

The export does not carry query and page together. To see which page ranks for a query, filter the report to the page and read its Queries tab, or use a source below.

## 2. Looker Studio

1. Create a data source with the Search Console connector. Choose the table: **Site Impression** (property aggregation) or **URL Impression** (page aggregation). One data source holds one of them.
2. Choose the search type for the data source.
3. Build a table with dimensions Query and URL and metrics Clicks, Impressions, CTR, Average position. Export the table as CSV.
4. Blank query rows are rare queries grouped by Looker Studio. Filter out null queries, as Google's connector page suggests.

Field labels vary by data source. Use `--col-*` if detection fails.

## 3. Search Analytics API

Request body for query-and-page rows, one day at a time:

```json
{"startDate": "2026-11-03", "endDate": "2026-11-03", "dimensions": ["query", "page"], "type": "web", "rowLimit": 25000, "startRow": 0}
```

- Dates are Pacific Time. Run one day per request and page with `startRow` in steps of 25,000 until a response has no rows. Google recommends one day per query to stay inside quota.
- Verify the available dates first with a request grouped by `date` only.
- `ctr` comes back as a fraction from 0 to 1, `position` as a decimal.
- Page or query dimensions can drop data. For accurate totals, run a second request without them.
- Authorization needs the `webmasters.readonly` scope.

Save each response body to its own JSON file. This stdlib snippet merges them into one CSV the analyzer reads. Pass the dimensions in the same order as the request:

```python
import csv, json, sys
from collections import defaultdict

dims = sys.argv[1].split(",")                 # for example: query,page
acc = defaultdict(lambda: [0.0, 0.0, 0.0])    # clicks, impressions, position * impressions
for path in sys.argv[2:]:
    for row in json.load(open(path)).get("rows", []):
        a = acc[tuple(row["keys"])]
        a[0] += row["clicks"]
        a[1] += row["impressions"]
        a[2] += row["position"] * row["impressions"]

w = csv.writer(sys.stdout)
w.writerow(dims + ["clicks", "impressions", "ctr", "position"])
for keys, (c, i, pw) in sorted(acc.items(), key=lambda kv: -kv[1][0]):
    w.writerow(list(keys) + [int(c), int(i), round(c / i, 6), round(pw / i, 2)])
```

## 4. Bulk export to BigQuery

Tables, in the dataset you created (default `searchconsole`):

| Table | Aggregation | Use |
|---|---|---|
| `searchdata_site_impression` | Property | `--queries` rows |
| `searchdata_url_impression` | URL | `--pages` and `--query-pages` rows |

Rows repeat keys, so aggregate. Position is stored zero-based as a sum: average position is `SUM(sum_position) / SUM(impressions) + 1` for the URL table and `SUM(sum_top_position) / SUM(impressions) + 1` for the site table. Run `SELECT DISTINCT search_type` first; the documentation lists lowercase values and the filter below ignores case.

```sql
-- queries.csv
SELECT query, SUM(clicks) AS clicks, SUM(impressions) AS impressions,
       SUM(sum_top_position) / SUM(impressions) + 1 AS position
FROM `PROJECT.searchconsole.searchdata_site_impression`
WHERE data_date BETWEEN DATE '2026-11-01' AND DATE '2026-11-28'
  AND LOWER(search_type) = 'web' AND is_anonymized_query = FALSE
GROUP BY query ORDER BY clicks DESC;

-- query_pages.csv
SELECT query, url AS page, SUM(clicks) AS clicks, SUM(impressions) AS impressions,
       SUM(sum_position) / SUM(impressions) + 1 AS position
FROM `PROJECT.searchconsole.searchdata_url_impression`
WHERE data_date BETWEEN DATE '2026-11-01' AND DATE '2026-11-28'
  AND LOWER(search_type) = 'web' AND is_anonymized_query = FALSE
GROUP BY query, page ORDER BY clicks DESC;
```

Written from Google's documented schema. Run a dry run, then compare one total with the Performance report. Filter by `is_anonymized_query` as shown or the script counts blank-query rows as skipped. `data_date` is Pacific Time. Use `LIMIT` or a clicks floor to keep very large sites to a size a CSV can hold. Two days (Feb 28 and Mar 1, 2026) are missing for some properties; check `ExportLog`.

## 5. Bing Webmaster Tools

1. Open Search Performance, choose the source Web, set dates, and use `Download` on the Keywords and Pages views.
2. Keywords and Pages exist for Web traffic only. Average position exists only for Web. Each of several pages in one result counts as an impression.
3. Bing's help page says six months of history; Bing's October 2024 announcement says 16. Confirm in the dashboard.
4. Column labels vary (for example `Avg. Impression Position`, `Avg. Click Position`). The script prefers the impression position. If a label is not matched, pass `--col-position`.
5. Treat Bing as its own dataset. Do not add Bing and Google clicks inside one analysis; report them side by side.

## Period rules for Compare

- Same length, same starting weekday, complete days. Sunday-to-Saturday weeks match Search Console's own weekly grouping.
- Previous period directly before, or the same dates a year earlier if inside the 16-month window. Say which.
- Export every previous file with the same search type, filters, and country as the current one.
