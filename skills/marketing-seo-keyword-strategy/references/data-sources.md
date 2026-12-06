# Data Sources

What each keyword export contains, what its numbers mean, and where they mislead. Re-check each vendor's current help pages before quoting a limit; tools rename columns and change caps without notice.

## The rule for every volume

A search volume is an estimate from one vendor's model. Two tools give different numbers for the same query. Use volume to rank queries against each other inside one tool. Do not add volumes from different tools, do not treat a volume as a traffic forecast, and tag every number with its source.

## Your own data

| Source | Rows are | Columns you get | What the numbers mean | Limits |
|---|---|---|---|---|
| Google Search Console, Performance report | Queries or pages where your site showed in Google results | Query or Page, Clicks, Impressions, CTR, Position | Impressions count times a link to you was shown; position is the average of your topmost result per query | Only queries you already showed for. Rare queries are anonymized and absent from tables. The interface exports at most 1,000 rows; the API and bulk export hold more. Roughly 16 months of history. |
| Bing Webmaster Tools, Search performance | Keywords or pages on Bing, up to about six months | Keyword or Page, Clicks, Impressions, CTR, average position | Bing totals include chat, news, image, and video sources; position and the keyword table are Web only | Smaller audience, so thinner data. Backdated data is not available. |
| Bing Webmaster Tools, Keyword research | Ideas for a root keyword | Related keywords, question keywords, newly discovered, volume trend, top 10 URLs and their topics | Volume and trend are Bing's own; "newly discovered" means newly judged relevant, not newly searched | Bing audience only. Filters by country, language, device, and a window of the last six months. |
| Site search, support tickets, sales calls | Phrases visitors and buyers use | Free text | Real wording of problems, with no search volume | No volume. Best source of terms the tools miss. |

Search Console exports queries and pages as separate tables. A query-to-URL file needs the API, a Looker Studio export, or the bulk export; in the interface, filter by one page and export its queries. Say which route you used. The query-to-URL pairs are what the conflict check needs.

## Third-party and ad-platform data

| Source | Key columns | What they mean | Limits |
|---|---|---|---|
| Google Keyword Planner | Keyword, Avg. monthly searches, Competition, Top of page bid (low and high range) | Searches for the exact keyword and close variants, averaged over 12 months by default, rounded. Competition is the share of advertisers showing, not organic difficulty. Bids are ad costs. | Needs a Google Ads account with billing set up. Volumes can appear as wide ranges when the account has little ad activity; this is widely reported but I did not find it stated in Google's help pages, so check what your account shows. Sensitive categories return little. |
| Ahrefs Keywords Explorer or Site Explorer | Keyword, Volume, KD, CPC, Traffic Potential, Parent Topic, SERP features, Current URL and position (organic keywords export) | Volume: estimated average monthly searches over the latest 12 months. KD: estimated difficulty of reaching the top 10, 0-100. Traffic Potential: estimated monthly organic traffic to the top page across all its keywords. Parent Topic: the broader topic that page ranks for. | Estimates. KD leans on backlink strength, so it understates content and brand barriers. |
| Semrush Keyword Magic or Organic Research | Keyword, Volume, Intent, KD %, SERP Features, URL and Position (organic research) | Volume: average monthly searches over 12 months. KD %: difficulty of reaching the top 10. Intent is Semrush's label. Keyword Magic groups by meaning and result similarity. | Estimates. KD is not comparable with Ahrefs KD. |
| Google Trends | Relative interest 0-100 over time | Shape of demand: seasonal, rising, fading | An index, not a count. Compares topics against each other, not volumes. |

Difficulty scores differ by vendor and by model version. Never compare them across tools, and never turn them into a forecast.

## Free sources and what you lose

Without a paid tool the work still runs on Search Console plus free sources: autocomplete, People Also Ask, related searches at the bottom of the results page, Bing keyword research, Google Trends, and the questions in forums and reviews. See `seed-research.md` for how to collect them. What you lose:

- Volume for queries you do not yet show for. Substitute impressions for queries you do; for the rest, use Trends for relative interest and say the demand is unmeasured.
- Difficulty. Substitute a read of the live results (`intent-and-serp-reading.md`): who ranks, what page types, how fresh.
- Competitor keyword lists. Substitute reading the competitor's titles and sitemap, and the live results for your ten most important queries.
- Precision. State that ordering rests on impressions and judgment, and tag it `inferred`.

## Reading impressions as demand

Impressions show visibility at the positions you hold, not total demand. A query at position 40 shows few impressions even when its true volume is large. Impressions are a floor for queries you rank for and silent for queries you miss. Trends in these numbers belong to `marketing-seo-search-performance`.

## Column names the script detects

| Role | Headers recognized (case-insensitive) |
|---|---|
| Query | Query, Top queries, Keyword, Search term, Phrase |
| Volume | Volume, Search volume, Avg. monthly searches |
| Difficulty | KD, KD %, Keyword difficulty, Difficulty |
| Impressions, Clicks | Impressions, Clicks |
| Position | Position, Average position, Avg. position, Current position |
| URL | URL, Page, Landing page, Current URL, Top pages |

Keyword Planner files with a title preamble and tab-separated UTF-16 text load as downloaded. Ranges such as `1K - 10K` load as the lower bound and raise a warning. Any other header: pass `--col-query`, `--col-volume`, `--col-difficulty`, `--col-impressions`, `--col-clicks`, `--col-position`, or `--col-url`.

## Pre-flight checklist

1. Note the source, export date, country, language, and date range of each file.
2. Confirm every file covers the same market.
3. Confirm Search Console rows are not capped at the interface limit; if they are, pull more through the API or bulk export.
4. Keep one file per source. Do not paste competitor rows into your own file.
5. Write down which numbers are estimates (volume, difficulty) and which are counts (clicks, impressions).
