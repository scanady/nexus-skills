# Type Reference: Media, Recipes and Data

Video, Image metadata, Recipe, Movie, Math solver, Dataset. Properties verified against each Google feature page in December 2026; re-check the linked page before you call markup complete.

Retired or reduced types that used to sit here (Learning video, Practice problems, Book actions) are in `structured-data-guidelines.md`.

Docs root: `https://developers.google.com/search/docs/appearance/structured-data/<page>`

## Video (`VideoObject`)

Page: `video`. Video rich results, thumbnails, key moments, the LIVE badge.

- **Required:** `name`, `thumbnailUrl` (crawlable, one per aspect ratio is fine), `uploadDate` (ISO 8601).
- **Recommended:** `description` (it moved from required to recommended in 2023), `contentUrl` (preferred; the actual file) and/or `embedUrl`, `duration` (ISO 8601, `PT2M30S`), `expires` (only if the video expires), `regionsAllowed` or `ineligibleRegion`, `interactionStatistic`, `creator` or `author` (added Sept 2026).
- **Key moments:** nest `Clip` items in `hasPart` (`name`, `startOffset`, `url` to the same page with the time; optional `endOffset`), or add a `SeekToAction`.
- **LIVE badge:** `publication` as `BroadcastEvent` with `isLiveBroadcast`, `startDate`, `endDate`.
- A video sitemap helps large libraries find every video.

```html
<script type="application/ld+json">
{ "@context": "https://schema.org", "@type": "VideoObject",
  "name": "PLACEHOLDER title", "description": "PLACEHOLDER description",
  "thumbnailUrl": ["https://example.com/thumb-16x9.jpg"],
  "uploadDate": "2026-07-15T08:00:00-05:00", "duration": "PT2M30S",
  "contentUrl": "https://example.com/video.mp4" }
</script>
```

Pitfalls: a thumbnail that is blocked from crawling; clip offsets that do not match the video; one title and description reused across many videos.

## Image metadata (`ImageObject`)

Page: `image-license-metadata`. Adds the **Licensable** badge and credit detail in Google Images. Add the markup (or IPTC metadata in the file) on every page where the image appears.

- **Required:** `contentUrl` (the image file), plus one of `creator`, `creditText`, `copyrightNotice`, `license`.
- **Recommended:** `license` (a URL to the license terms) and `acquireLicensePage` (a URL where someone can get a license). Use both for the badge.
- **Pitfalls:** pointing the license URLs at unrelated pages; uncrawlable image files.

## Recipe (`Recipe`)

Page: `recipe`. Recipe rich result and host carousel eligibility.

- **Required:** `name`, `image` (several crawlable images).
- **Recommended:** `recipeIngredient`, `recipeInstructions` (`HowToStep` or `HowToSection`; each step needs `text`), `author`, `datePublished`, `description`, `prepTime`, `cookTime`, `totalTime` (exact ISO 8601 durations such as `PT30M`; ranges are not supported), `recipeYield`, `recipeCategory`, `recipeCuisine`, `keywords`, `nutrition.calories`, `video`, `aggregateRating` (real ratings only).
- The `image` property does not choose the text-result image; it feeds the recipe rich result only.
- Carousel: wrap several recipes in an `ItemList`. See `types-content.md`.
- Guided recipes were removed in 2024. Do not mention them.

Pitfalls: invented ratings; instructions that are not on the page; a woodworking or craft guide marked as a recipe.

## Movie (`Movie`)

Page: `movie`. A movie carousel for list pages ("best movies of 2026"), **mobile only**.

- **Required:** `name`, `image`. **Recommended:** `dateCreated`, `director` (`Person`), `aggregateRating`, `review`.
- Deliver as an `ItemList` of `Movie` items from one site.

## Math solver (`MathSolver`) (gated)

Page: `math-solvers`. Limited to qualifying math-solver sites. Check the page's eligibility notes before investing.

- **Required:** `url`, `usageInfo` (privacy policy URL), `potentialAction` as `SolveMathAction` with `target` and `mathExpression-input`, and `learningResourceType: "Math Solver"` on the `LearningResource`.
- **Recommended:** `inLanguage`, `assesses` (problem types from Google's list), `potentialAction.eduQuestionType`.

## Dataset (`Dataset`) (reduced)

Page: `dataset`. Google clarified in Nov 2025 that this markup feeds **Dataset Search**, not Google Search results. Keep it for researchers who use Dataset Search; do not promise a web rich result.

- **Required:** `name` (unique, descriptive), `description` (50 to 5,000 characters).
- **Recommended:** `creator`, `license`, `distribution` (`DataDownload` with `contentUrl`, `encodingFormat`), `identifier` (DOI), `keywords`, `temporalCoverage`, `spatialCoverage`, `variableMeasured`, `isAccessibleForFree`, `url`, `sameAs`, `citation`, `version`.
