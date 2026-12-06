# Type Reference: Entity, Local and Jobs

Organization, Local business, Profile page and Person, Event, Job posting, Employer aggregate rating. Properties verified against each Google feature page in December 2026; re-check the linked page before you call markup complete.

Estimated salary (`Occupation`) was retired in Sept 2025; see `structured-data-guidelines.md`. For a real posting, put the pay in `JobPosting.baseSalary`.

Docs root: `https://developers.google.com/search/docs/appearance/structured-data/<page>`

## Organization (`Organization`)

Page: `organization`. Tells Google who you are. Feeds the logo, knowledge panel details, and attribution. Put it on the home page or an about page. The **site name** is a separate `WebSite` signal; see `search-appearance-features.md`.

- **Required:** none. Google lists only recommended properties.
- **Recommended:** `name`, `url`, `logo` (crawlable `ImageObject` or URL), `sameAs` (official profiles, Wikipedia, Wikidata), `address` (`PostalAddress`), `contactPoint` (`telephone`, `email`), `description`, `alternateName`, `legalName`, `foundingDate`, identifiers (`taxID`, `vatID`, `duns`, `leiCode`, `iso6523Code`, `naics`, `globalLocationNumber`), `numberOfEmployees`.
- Sellers can nest `hasMerchantReturnPolicy`, `hasShippingService`, and `hasMemberProgram`. See `types-commerce.md`.
- Use the most specific subtype (`OnlineStore`, `NewsMediaOrganization`, `Corporation`). Give it an `@id` so `Article.publisher`, `Product.brand`, `WebSite.publisher`, and `ProfilePage` can point to one entity.

```html
<script type="application/ld+json">
{ "@context": "https://schema.org", "@type": "Organization", "@id": "https://example.com/#org",
  "name": "Example Company", "url": "https://example.com/",
  "logo": "https://example.com/logo.png",
  "sameAs": ["https://www.linkedin.com/company/example", "https://www.wikidata.org/wiki/Q000"],
  "contactPoint": { "@type": "ContactPoint", "telephone": "+1-555-0100", "contactType": "customer support" } }
</script>
```

Pitfalls: a logo blocked from crawling; `sameAs` pointing at unofficial profiles; several competing `Organization` blocks for one entity.

## Local business (`LocalBusiness`)

Page: `local-business`. Business details in the knowledge panel and local results. A Google Business Profile is the larger local lever; keep name, address, and phone identical across both.

- **Required:** `name`, `address` (`PostalAddress`; fill every sub-property you have: `streetAddress`, `addressLocality`, `addressRegion`, `postalCode`, `addressCountry` as a two-letter code).
- **Recommended:** `url` (this location's page), `telephone` (with country code), `geo` (`latitude` and `longitude` to at least 5 decimals), `openingHoursSpecification` (`dayOfWeek`, `opens`, `closes`; `validFrom` and `validThrough` for seasonal closures), `priceRange`, `menu` (URL) and `servesCuisine` for food businesses, `department` for a department with different hours.
- `aggregateRating` and `review` are recommended **only** for sites that collect reviews about other businesses. A business must not mark up reviews of itself on its own site.
- The restaurant carousel is limited access; do not promise it.
- Use the most specific subtype (`Restaurant`, `Dentist`, `Store`, `Hotel`).

Pitfalls: inconsistent name, address, phone; missing `addressCountry`; hours that differ from the page.

## Profile page and Person (`ProfilePage` + `Person`)

Page: `profile-page`. For a page about **one person or organization** tied to the site: author bios, an "About me" page, creator profiles, forum user pages. It helps Google attribute content to creators and supports features such as Discussions and Forums.

- **Required:** `ProfilePage.mainEntity` = `Person` or `Organization` with `name`. A handle in `alternateName` satisfies it if no real name is shown.
- **Recommended on `ProfilePage`:** `dateCreated`, `dateModified` (ISO 8601).
- **Recommended on the entity:** `alternateName`, `description` (byline or credentials), `identifier`, `image` (crawlable, at least 50,000 pixels), `sameAs` (other official profiles and home pages), `interactionStatistic` (statistics about the person, such as followers), `agentInteractionStatistic` (the person's own activity). Add `jobTitle`, `worksFor` (an `Organization` by `@id`), `url`, `knowsAbout` where the page shows them.
- Valid: author pages, "About me" and portfolio pages, user profiles, staff pages. Invalid: a store home page with mixed content, or a page about an unaffiliated entity.
- Other features link to it: `Article.author.url`, `Recipe.author`, `DiscussionForumPosting.author.url`, `QAPage` authors.

```html
<script type="application/ld+json">
{ "@context": "https://schema.org", "@type": "ProfilePage",
  "dateCreated": "2024-01-10T00:00:00+00:00", "dateModified": "2026-07-15T00:00:00+00:00",
  "mainEntity": { "@type": "Person", "name": "PLACEHOLDER Full Name", "alternateName": "PLACEHOLDER handle",
    "description": "PLACEHOLDER byline", "image": "https://example.com/photo.jpg",
    "sameAs": ["https://github.com/PLACEHOLDER", "https://www.linkedin.com/in/PLACEHOLDER"] } }
</script>
```

Pitfalls: a page that is not focused on one entity; a profile image blocked from crawling; no `name` or `alternateName`.

## Event (`Event`)

Page: `event`. The event experience on Google.

- **Eligibility (June 2025):** events must be **held at a physical location** and **bookable by the general public**. Online-only events, membership-only events, and invitation-only events are ineligible. The online-event properties were removed.
- **Required:** `name` (the event title, not the venue), `startDate` (ISO 8601 with timezone; keep it even if the status changes), `location` as `Place` with `address` (`PostalAddress`, full street address). Add `location.name` for the venue.
- **Recommended:** `description`, `endDate`, `eventStatus` (`EventScheduled`, `EventCancelled`, `EventPostponed`, `EventRescheduled`; on a change update the status and keep `startDate` and `location`; for a reschedule add `previousStartDate`), `image`, `offers` (`url` to a page where anyone can buy a ticket, `price`, `priceCurrency`, `availability`, `validFrom`), `organizer`, `performer`.

```html
<script type="application/ld+json">
{ "@context": "https://schema.org", "@type": "Event",
  "name": "PLACEHOLDER Event", "startDate": "2026-09-01T19:00:00-05:00", "endDate": "2026-09-01T22:00:00-05:00",
  "eventStatus": "https://schema.org/EventScheduled",
  "location": { "@type": "Place", "name": "PLACEHOLDER Venue",
    "address": { "@type": "PostalAddress", "streetAddress": "1 Venue Rd", "addressLocality": "Austin",
      "addressRegion": "TX", "postalCode": "78701", "addressCountry": "US" } },
  "image": ["https://example.com/event.jpg"],
  "offers": { "@type": "Offer", "url": "https://example.com/tickets", "price": 25, "priceCurrency": "USD",
    "availability": "https://schema.org/InStock", "validFrom": "2026-06-01T00:00:00-05:00" } }
</script>
```

Pitfalls: broadcasts, coupons, or sales marked as events; `startDate` as `07/15/2026`; a venue name in `name`; leaving an expired event live.

## Job posting (`JobPosting`)

Page: `job-posting`. The Google job search experience; only available in listed regions, so check the page's region list. Follow the job posting content policies.

- **Required:** `title` (the job title, not the posting headline), `description` (full HTML description), `datePosted`, `hiringOrganization` (`name`; add `sameAs` and `logo`), and a location: `jobLocation` (`Place` with `address`; `addressCountry` required) for any physical site.
- **Remote work:** set `jobLocationType: "TELECOMMUTE"` and `applicantLocationRequirements`. A job that is remote only needs no `jobLocation`; one that can be done on site or at home uses both.
- **Recommended:** `validThrough` (required if the job has an expiry), `employmentType` (`FULL_TIME`, `PART_TIME`, `CONTRACTOR`, `TEMPORARY`, `INTERN`, `VOLUNTEER`, `PER_DIEM`, `OTHER`; case-sensitive; repeatable), `baseSalary` (`MonetaryAmount` with `currency` and `QuantitativeValue`; the real pay, not an estimate), `identifier`, `directApply`, `educationRequirements` and `experienceRequirements` (beta).
- One posting per page. Take expired postings down or update them.

Pitfalls: `employmentType` in the wrong case; salary as plain text; the posting page is not the page where people apply.

## Employer aggregate rating (`EmployerAggregateRating`)

Page: `employer-rating`. For sites that rate employers; shows in the job search experience.

- **Required:** `itemReviewed` (`Organization`), `ratingValue`, and one of `ratingCount` or `reviewCount`. **Recommended:** `bestRating`, `worstRating`.
- Pitfalls: an employer rating its own company; ratings with no real reviews behind them.
