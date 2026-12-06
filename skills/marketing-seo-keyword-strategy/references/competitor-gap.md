# Competitor Gap

Find the topics competitors cover that your site does not, and the ones where you are present but weak. Use it in Gap mode.

## Inputs

| Input | Source | Note |
|---|---|---|
| Your queries | Search Console export (query and page), or a rank export for your domain | Real data, counts |
| Competitor queries | Ahrefs or Semrush organic keywords export for each competitor domain | Third-party estimates; tag `inferred` |
| Competitor list | The user, or the sites that repeatedly appear in the live results for your core queries | Choose true search competitors, not just business rivals |

No paid tool: read the live results for your ten to twenty most important queries and record who ranks and with what page type; read each competitor's sitemap and titles for the topics they cover. Both are `verified` for what you read and `inferred` for what you conclude. Say that this misses long-tail coverage.

## Procedure

1. Pull a competitor export per domain. Keep each in its own file.
2. Remove competitor brand queries and queries outside your business.
3. Run `scripts/keyword_cluster.py` on your export with `--json`, and on each competitor export separately with `--json`. Do not combine files: the script would treat the competitor's URLs as yours and report false conflicts.
4. Compare cluster primaries and `core_tokens` between your run and theirs, by eye or with a short sheet formula. A competitor cluster whose core words match none of yours is a candidate gap.
5. Classify each competitor cluster:

| Class | Test | Next step |
|---|---|---|
| Missing | They rank; you have no page and no impressions | Map as a new page if it fits the goal |
| Weak | You rank, but far from page one, or with the wrong page type | Refresh or retype the page |
| Conflicted | You rank with two or more URLs | Resolve first (`keyword-mapping.md`) |
| Covered | You rank well | Leave |
| Off-strategy | You cannot serve it, or it does not convert | Park with the reason |

6. Read the live results for the primaries of the missing and weak classes. Confirm the page type and that a site like yours can enter.
7. Feed the survivors into the map and the backlog.

## Reading competitor data with care

- Competitor rank and traffic figures are modeled by the tool, not measured. Quote them with the tool name.
- A competitor ranks partly on authority and links. A gap that exists because they have far more links is a harder target; note it and hand the link side to `marketing-seo-link-building`.
- A keyword the competitor ranks for may bring no business value for you. Filter by what converts before listing.
- Volume and difficulty come from the same vendor within one comparison; do not mix tools.
- One competitor is a sample. A topic that several competitors cover and you do not is a stronger gap.

## Output

| Competitor topic (cluster) | Competitors covering it | Your status | Class | Evidence from live results | Suggested action | Tag |
|---|---|---|---|---|---|---|

Follow with the gaps ranked using `prioritization.md`.

## Handoffs

Backlink and authority gaps go to `marketing-seo-link-building`. Competitor landscape research beyond keywords goes to `research-market-competitor-intel`. Writing for a gap goes to `marketing-content-seo-article`.
