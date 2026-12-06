# Structured Data Guidelines, Formats and Retired Features

Rules that apply to every type. Read this before you write markup or give an audit verdict.

Verified against Google Search Central in December 2026: the structured data gallery, the Search documentation changelog, and the general structured data guidelines. Google changes these. Re-check the gallery and the feature's own page before you recommend a type or tell someone their markup is complete.

- Gallery: https://developers.google.com/search/docs/appearance/structured-data/search-gallery
- General guidelines: https://developers.google.com/search/docs/appearance/structured-data/sd-policies
- Changelog: https://developers.google.com/search/updates

## What structured data does

- Valid markup makes a page **eligible** for a rich result. Google decides whether to show it. `verified`
- It is not a ranking factor. It can raise click-through by making a listing richer, so measure it as a CTR change, not a rank change.
- Google's AI optimization guide says no special schema.org markup is needed for generative AI features, and advises against over-focusing on it. Keep markup for rich-result eligibility. For AI citations use `marketing-seo-answer-engine`. `verified`

## Formats

| Format | Verdict |
|---|---|
| JSON-LD (`<script type="application/ld+json">`) | Recommended. Allowed in `<head>` or `<body>`. Easiest to maintain |
| Microdata | Supported. Attributes inline in the HTML |
| RDFa | Supported. Attributes inline in the HTML |

Google reads all three if the markup is valid. Default to JSON-LD. Where Google's feature page and schema.org disagree on what a property needs, Google's page decides eligibility.

## Technical rules

- The page and every image URL in the markup must be crawlable and indexable: no `robots.txt` block, no `noindex`, no login wall.
- Put markup on the page it describes. On duplicate pages, put the same markup on all of them, not only the canonical.
- JSON-LD injected by JavaScript counts only if it appears in the rendered DOM Google sees. Prefer server-rendered output.
- Use the most specific type that fits (`Restaurant`, not `LocalBusiness`; `NewsArticle`, not `Article`).
- For several items on one page, nest them (one main item with children) or list them as separate blocks. Reference shared entities by `@id` instead of copying them.
- Required properties missing means the item is not eligible. Recommended properties raise quality; add the ones the page can honestly support.

## Quality rules (violations can cost rich-result eligibility)

- Mark up only content a reader can see on the page. Never add hidden text to hold markup.
- Describe the page truthfully. A woodworking guide is not a `Recipe`; a broadcast is not an `Event`.
- No fake, self-serving, or undisclosed-incentive reviews. No impersonation or false affiliation.
- Keep time-sensitive data current. Expired events, jobs, and prices lose the rich result.
- Content must follow the feature's own content policy, not only the general guidelines.
- A manual action for a structured data issue removes eligibility, not ranking. Fix it, then request review.

## Retired or reduced features

One table for everything that no longer earns, or only partly earns, a rich result. Do not list these as "eligible" or "missing opportunities". `verified` against the changelog entries named in the last column.

| Feature (type) | Status | Markup advice |
|---|---|---|
| FAQ (`FAQPage`) | No longer shown from 7 May 2026. Limited to well-known government and health sites since Aug 2023. Google's feature page is removed (June 2026); its notice scheduled the Search Console report and Rich Results Test support to drop in June 2026 and the API in Aug 2026 | Harmless if the FAQ is real page content. Earns no rich result. Do not sell it |
| HowTo (`HowTo`) | Removed 2023 | Harmless. `HowToStep` inside `Recipe` is a different, live use |
| Sitelinks search box (`WebSite` + `SearchAction`) | Removed Nov 2024 | `WebSite` stays useful for the site name. The `SearchAction` earns nothing in Google |
| Breadcrumb (`BreadcrumbList`) | Reduced: desktop results only since Jan 2025 | Keep it; mobile shows no trail |
| Course info (`Course` detail) | Retired Sept 2025 | The course list (an `ItemList` of `Course`) remains |
| Claim review (`ClaimReview`) | Phased out of Google Search (announced June 2025; out of the Rich Results Test and Search Console Sept 2025) | Fact Check Explorer still reads it |
| Estimated salary (`Occupation`) | Retired Sept 2025 | For a real posting use `JobPosting.baseSalary` |
| Learning video | Retired Sept 2025 | Use plain `VideoObject` |
| Special announcement (`SpecialAnnouncement`) | Deprecated 31 July 2025; retired Sept 2025 | Remove or leave; no effect |
| Vehicle listing | Retired Sept 2025 | None |
| Practice problems | Removed Jan 2026 (docs, Search Console report, Rich Results Test) | Education Q&A (flashcards) remains |
| Dataset (`Dataset`) | Reduced: feeds Dataset Search only, not Google Search results (clarified Nov 2025) | Keep for Dataset Search; set expectations |
| Event, online | Online-event properties removed June 2025; events must be physical and bookable by the general public | Do not mark up online-only events for the event experience |
| Guided recipes, home activity | Removed 2024 | None |
| Book actions (`Book`) | Not in the gallery. Phase-out announced June 2025, then the banner was dropped (Nov 2025) because a feature still uses the markup. Limited to large book providers and a data feed | Treat as a partner program, not page markup |

Still live but gated or beta, so check before investing: vacation rental (partner integration), math solver (qualifying sites), speakable (beta, news), restaurant carousel (limited), structured data carousels beta (South Africa, `LocalBusiness`, `Product`, `Event`). Product snippets and merchant listings are live; see `types-commerce.md`.

When markup is harmless but earns no rich result, say so in plain words: "valid schema.org, no Google rich result". Never tell a user to delete it unless it conflicts with page content or adds maintenance cost.

## What is eligible now

The gallery lists, as of December 2026: Article, Breadcrumb (desktop), Carousel (with Recipe, Course list, Restaurant, Movie), Course list, Dataset (Dataset Search), Discussion forum, Education Q&A, Employer aggregate rating, Event, Image metadata, Job posting, Local business, Math solver, Movie, Organization, Product (snippet, merchant listing, variants), Profile page, Q&A, Recipe, Review snippet, Software app, Speakable, Subscription and paywalled content, Vacation rental, Video. Site name (`WebSite`) is documented outside the gallery.

## Choosing what to implement

1. Foundation for every site: `WebSite` for the site name, `Organization` on the home or about page, `BreadcrumbList` on nested pages.
2. The page's primary entity: the one best-fit type (Article, Product, Recipe, Event, `JobPosting`, `LocalBusiness`, `ProfilePage`, `VideoObject`).
3. Enrichers: review snippets, images, video, only where the data is genuine.
4. Skip anything in the retired table above.

Order by effect over effort: site-wide foundations, then the highest-value primary entity, then enrichers.
