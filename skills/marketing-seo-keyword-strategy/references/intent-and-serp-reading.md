# Intent and SERP Reading

Intent decides the page type. A modifier gives a first guess; the live results page confirms it. Never fix a query-to-page decision on modifiers alone.

## Intent classes

These five classes are the canonical intent taxonomy for the SEO skills. `marketing-content-seo-article` applies them to one query's page; use the same class names when handing a query to it.

| Class | The searcher wants | Typical page that wins |
|---|---|---|
| Informational | To learn, fix, or understand | Guide, how-to, explainer, definition, video |
| Commercial investigation | To choose among options | Comparison, "best of" list, review, alternatives page, category page |
| Transactional | To buy, sign up, download, or book | Product, pricing, signup, or category page |
| Navigational | To reach a known site or page | The brand's own page; login; docs |
| Local | A provider or place nearby | Local pack, map listings, location pages |

Many queries mix two classes. A bare head term ("running shoes") is often unclear: the results page shows what the engine thinks people want.

## Modifier cues (first guess only)

The script labels queries from a visible cue table at the top of `scripts/keyword_cluster.py`. Override it with `--modifiers file.json` when your market uses other words.

| Cue words and phrases | First-guess class |
|---|---|
| how to, how do, why, what is, guide, tutorial, tips, examples, template, checklist, ideas | Informational |
| best, top, review, vs, versus, alternative, compare, pricing, price, cost, free | Commercial investigation |
| buy, order, purchase, coupon, discount, deal, cheap, download, free trial, demo, quote, sign up | Transactional |
| login, sign in, official site, a brand name | Navigational |
| near me, nearby, open now | Local |

A leading "how to" wins over a later cue ("how to buy a house" is informational). Words with no cue stay `unclear`.

## Confirm on the live results page

Search the query as a searcher in your target country and language, ideally logged out or in a private window. Results vary by place, device, and history, so treat one look as a sample. Record:

1. The page types in the top results: guides, listicles, product pages, category pages, forums, videos, tool pages.
2. The site types: publishers, brands, marketplaces, aggregators, forums, government or reference sites.
3. The SERP features: featured snippet, People Also Ask, local pack, shopping results, video or image blocks, sitelinks, knowledge panel, AI-generated overview. Features change often; read them live, do not assume.
4. The freshness: dates in snippets, "updated" signals, news results.
5. The angle: what the top titles promise (a list, a price, a method, a number of steps).

Do this for the primary query of each cluster you plan to act on. If you cannot browse, ask the user for a screenshot or pasted list of the top ten titles and URLs, and tag the finding `inferred`.

## SERP signal to decision

| You see | It says | Do |
|---|---|---|
| Top ten is nearly all how-to guides | Informational intent | Plan an article; hand the brief to `marketing-content-seo-article` |
| Listicles and comparison pages dominate | Commercial investigation | A comparison or "best of" page, not a product page |
| Product and category pages from shops | Transactional | A product or category page, not an article |
| Brand sites only | Navigational | Skip unless it is your brand |
| Local pack on top | Local intent | Location page and profile work; a blog post will not win |
| Forums and discussions rank high | The engine lacks a strong editorial answer | An opening for a well-made guide, or a signal to take part in the community |
| Mixed page types | Split intent | Choose the type you can serve best, or two pages for two intents |
| Mostly big brands and no small sites | Hard to enter | Aim at a narrower, long-tail version of the topic |

## Overlap test for clustering

Compare the top results of two queries. When most of the same URLs appear for both, one page can serve both. When few or none overlap, they are separate topics, whatever the wording suggests. This is a working rule used by practitioners, not a published Google threshold; record what you saw and decide.

## Query record

| Query | First-guess intent | Live intent | Page type favored | Features seen | Tag |
|---|---|---|---|---|---|

Tag `verified` when you read the live page, `inferred` when you rely on modifiers or a pasted list, `assumed` when unchecked.

## Handoffs

AI answer boxes and citation work go to `marketing-seo-answer-engine`. Writing the page that matches the confirmed intent goes to `marketing-content-seo-article`.
