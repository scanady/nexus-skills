# Type Reference: Content and Publishing

Article, Breadcrumb, Carousel, Q&A, Education Q&A, Discussion forum, Course list, Speakable. Properties verified against each Google feature page in December 2026; re-check the linked page before you call markup complete.

Retired or reduced types that used to sit here (FAQ, Fact check, Course info) are in `structured-data-guidelines.md`. `FAQPage` markup is harmless but earns no rich result.

Docs root: `https://developers.google.com/search/docs/appearance/structured-data/<page>`

## Article (`Article`, `NewsArticle`, `BlogPosting`)

Page: `article`. Makes articles eligible for article treatment (title, larger images, news surfaces).

- **Required:** none. Google lists only recommended properties and says to add those that apply.
- **Recommended:** `headline`, `image` (several crawlable images, at least 50,000 pixels, ratios 16x9, 4x3, 1x1), `datePublished`, `dateModified` (ISO 8601 with timezone), `author` (a `Person` or `Organization` with `name` and `url` or `sameAs`).
- There is no 110-character headline limit (removed Jan 2023). Write a concise headline; long ones truncate.
- Author rules: list each author as its own object. Put only the name in `author.name`: no job title, "by", or publisher. Use `Person` for people, `Organization` for organizations. If the author link is an internal profile page, mark that page up with `ProfilePage`.
- `publisher` is not a Google-listed Article property. Keep it only for other consumers.
- Paywalled articles also need the paywall properties in `types-commerce.md`.

```html
<script type="application/ld+json">
{ "@context": "https://schema.org", "@type": "BlogPosting",
  "headline": "PLACEHOLDER concise headline",
  "image": ["https://example.com/img/cover-16x9.jpg", "https://example.com/img/cover-1x1.jpg"],
  "datePublished": "2026-07-15T08:00:00-05:00",
  "dateModified": "2026-07-20T09:30:00-05:00",
  "author": [{ "@type": "Person", "name": "PLACEHOLDER Author", "url": "https://example.com/authors/name" }] }
</script>
```

Pitfalls: author as one merged string for two people; `dateModified` earlier than `datePublished`; images blocked from crawling; marking up a category page as an article.

## Breadcrumb (`BreadcrumbList`)

Page: `breadcrumb`. A trail in place of the URL. **Desktop results only** since Jan 2025.

- **Required:** `itemListElement` as `ListItem`s, each with `position` (integer from 1) and `name`; `item` (absolute URL) on every breadcrumb except the last, which may omit it. If `item` is an object with an `@id` URL, `name` can be omitted.
- Several trails are allowed: use several `BreadcrumbList` blocks.
- The trail must match the visible trail and the site hierarchy.

```html
<script type="application/ld+json">
{ "@context": "https://schema.org", "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://example.com/" },
    { "@type": "ListItem", "position": 2, "name": "Guides", "item": "https://example.com/guides/" },
    { "@type": "ListItem", "position": 3, "name": "This page" } ] }
</script>
```

Pitfalls: gaps in `position`; relative `item` URLs; a trail that differs from the page's own navigation.

## Carousel (`ItemList`)

Page: `carousel`. A host carousel of cards from one site. Combine `ItemList` with **Recipe, Course list, Movie, or Restaurant** only. Product and Article are not host-carousel types.

- **Required:** `ItemList` with at least two `ListItem`s; each has `position` and `url`. All URLs unique and on one domain.
- Two shapes: a summary page whose items link to detail pages that carry the full markup, or one page with every item's full markup inline.
- A beta carousel (`LocalBusiness`, `Product`, `Event`) is documented for South Africa. Check availability first.

Pitfalls: mixed item types; item URLs that lead to pages without valid item markup.

## Q&A (`QAPage`)

Page: `qapage`. One question with user-submitted answers (a forum or support thread). Not for a site-authored FAQ.

- **Required:** `QAPage.mainEntity` = exactly one `Question`. `Question` needs `name`, `answerCount` (integer; 0 allowed), and at least one `acceptedAnswer` or `suggestedAnswer` to be eligible. Each `Answer` needs `text`.
- **Recommended:** `Question`: `text`, `author`, `datePublished`, `upvoteCount`, `comment`. `Answer`: `url` (a link straight to the answer; strongly recommended), `datePublished`, `upvoteCount`, `author`.
- `acceptedAnswer` must mean accepted by the asker, a moderator, or votes, not "newest".
- Google added more supported comment-thread properties in March 2026. Check the page for the current list.

Pitfalls: using it for FAQ or product copy; several questions on one page; answers not visible.

## Education Q&A (`Quiz`)

Page: `education-qa`. Flashcards for students.

- **Required:** `Quiz.hasPart` = `Question`. Each `Question` needs `text`, `acceptedAnswer` (one), and `eduQuestionType: "Flashcard"`.
- **Recommended:** `Quiz.about` (concept `Thing` with `name`), `educationalAlignment` (`alignmentType`, `targetName`).
- Practice problems, a sibling feature, was removed in Jan 2026.

## Discussion forum (`DiscussionForumPosting`)

Page: `discussion-forum`. Forum and community pages with first-hand perspectives. A question-and-answer pattern belongs in `QAPage`.

- **Required:** `author` (with `name`), `datePublished`, and one of `text`, `image`, `video`. Each `Comment` needs `author`, `datePublished`, and one of `text`, `image`, `video`.
- **Recommended:** `author.url` (the profile page), `url` (canonical thread URL; first page for multi-page threads), `headline` (only if the post has a title), `comment` (in page order), `commentCount`, `interactionStatistic` (likes, replies), `dateModified`, `isPartOf`, `creativeWorkStatus: "Deleted"` for kept-but-deleted posts, `digitalSourceType` where applicable.
- Pair with `ProfilePage` for authors. See `types-entity-jobs.md`.

Pitfalls: site-authored articles marked as forum posts; truncating a post into `headline`.

## Course list (`Course` in an `ItemList`)

Page: `course`. Course info as a stand-alone rich result was retired in Sept 2025; the list remains.

- **Required (`Course`):** `name`, `description` (about 60 characters display limit). **Recommended:** `provider` (`Organization`).
- **Required (`ItemList`):** `itemListElement` with `position` and `url` on each item. Each URL points at a page carrying the `Course`.

## Speakable (`speakable`)

Page: `speakable`. **Beta**, news, Assistant text-to-speech.

- Add `speakable` (`SpeakableSpecification`) to an `Article` or `WebPage`, with **either** `cssSelector` **or** `xPath`.
- Select short summary text, not whole articles. Treat availability as limited and subject to change.
