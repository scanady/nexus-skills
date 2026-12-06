# Type Reference: Commerce

Product (snippet, merchant listing, variants), merchant policies, Review snippet, Software app, Subscription and paywalled content, Vacation rental. Properties verified against each Google feature page in December 2026; re-check the linked page before you call markup complete.

Docs root: `https://developers.google.com/search/docs/appearance/structured-data/<page>`

## Product (`Product`): snippet or merchant listing

Pages: `product` (chooser), `product-snippet`, `merchant-listing`, `product-variants`. Pick by what the page does.

| Experience | For | Required on `Product` |
|---|---|---|
| Product snippet | Pages where the visitor **cannot** buy directly: reviews, comparisons, editorial pages | `name`, plus one of `offers`, `review`, `aggregateRating` |
| Merchant listing | Pages where the visitor **can** buy from you | `name`, `image`, `offers` (with `price` and `priceCurrency`) |

Adding the merchant-listing properties usually makes the page eligible for snippets too.

**`Offer`**
- Required: `price` (a plain number, no currency symbol) or `priceSpecification.price`. Merchant listings also need `priceCurrency` (ISO 4217 such as `USD`).
- Recommended: `availability` (full schema.org URL such as `https://schema.org/InStock`), `priceValidUntil` (a past date can suppress the snippet), `url`, `itemCondition`, `validFrom`, `validThrough`, `shippingDetails`, `hasMerchantReturnPolicy`.
- `AggregateOffer` needs `lowPrice` and `priceCurrency`; add `highPrice`, `offerCount`.
- Sale prices, member prices, and unit prices have their own patterns on the merchant listing page. Use `priceType` to mark the original price.

**Recommended on `Product`:** `image`, `description`, `brand.name`, `sku`, `gtin` or `mpn`, `aggregateRating`, `review`, `color`, `size`, `material`, `hasCertification`. Product snippet reviews can carry `positiveNotes` and `negativeNotes` (at least two statements in total) for pros and cons.

**Variants:** wrap the variants in a `ProductGroup` (`name`; `productGroupID`, `variesBy`, `hasVariant` recommended). Each variant is a `Product` with its own `offers`.

```html
<script type="application/ld+json">
{ "@context": "https://schema.org", "@type": "Product",
  "name": "PLACEHOLDER product", "image": ["https://example.com/p-1x1.jpg"],
  "description": "PLACEHOLDER", "brand": { "@type": "Brand", "name": "PLACEHOLDER" }, "sku": "PLACEHOLDER",
  "offers": { "@type": "Offer", "price": 19.99, "priceCurrency": "USD",
    "availability": "https://schema.org/InStock", "url": "https://example.com/product",
    "priceValidUntil": "2027-12-31" } }
</script>
```

Pitfalls: ratings or reviews that the page does not show; one site-wide rating on a product; `"price": "$19.99"`; short-name or misspelled `availability`; a price that differs from the visible price.

## Merchant policies (nested under `Organization`)

Pages: `return-policy`, `shipping-policy`, `loyalty-program`. Optional additions for sellers; put them on the `Organization` markup.

| Type | Required | Notes |
|---|---|---|
| `MerchantReturnPolicy` | `applicableCountry` and `returnPolicyCategory`, or `merchantReturnLink` | Add `merchantReturnDays`, `returnFees`, `returnMethod` where they apply |
| `ShippingService` | `shippingConditions` | Merchant-level shipping policy (documented Nov 2025); cost and delivery time by destination, weight, order value |
| `MemberProgram` | `name`, `description`, `hasTiers` (each tier: `name`, `hasTierBenefit`) | Loyalty program (documented June 2025); add `url` |

`Offer.shippingDetails` and `Offer.hasMerchantReturnPolicy` still work per product.

## Review snippet (`Review`, `AggregateRating`)

Page: `review-snippet`. Star ratings, as part of another feature.

- **Supported hosts:** `Book`, Course list, `Event`, `LocalBusiness` (see below), `Movie`, `Product`, `Recipe`, `SoftwareApplication`, `CreativeWorkSeason`, `CreativeWorkSeries`, `Episode`, `Game`, `MediaObject`, `MusicPlaylist`, `MusicRecording`, `Organization` (see below). `HowTo` is no longer a host. An `Article`, a whole site, or a category page is not a host.
- **`Review` required:** `author` (a real name), `reviewRating.ratingValue`, `itemReviewed` unless the review is nested in its host. Recommended: `datePublished`, `bestRating`, `worstRating` (defaults 5 and 1).
- **`AggregateRating` required:** `ratingValue` and one of `ratingCount` or `reviewCount`; `itemReviewed` unless nested.
- **Rules:** reviews and ratings must be visible on the page. Review a specific item, not a category. Do not aggregate other sites' reviews. Several reviews need an aggregate rating too. Fake or undisclosed-incentive reviews are banned (guideline added July 2026).
- **Self-serving reviews:** a `LocalBusiness` or `Organization` that controls the reviews about itself on its own site (including embedded third-party widgets) is ineligible. Ratings must come directly from users, not editors.
- Employer ratings use `EmployerAggregateRating`. See `types-entity-jobs.md`.

## Software app (`SoftwareApplication`)

Page: `software-app`. Also `MobileApplication` and `WebApplication`.

- **Required:** `name`, `offers.price` (`0` for free; add `priceCurrency` when above 0), and one of `aggregateRating` or `review`.
- **Recommended:** `applicationCategory` (from Google's supported list, such as `GameApplication`, `BusinessApplication`), `operatingSystem`.

## Subscription and paywalled content (`isAccessibleForFree`)

Page: `paywalled-content`. Lets Google tell a paywall from cloaking.

- **Required:** `isAccessibleForFree: false` on the article.
- **Recommended:** `hasPart` as `WebPageElement` with `isAccessibleForFree: false` and a `.class` `cssSelector` that matches the gated section's class in the HTML. Class selectors only.
- JavaScript paywalls make it hard for Google to see what is gated; prefer server-rendered markup.

```html
"isAccessibleForFree": false,
"hasPart": { "@type": "WebPageElement", "isAccessibleForFree": false, "cssSelector": ".paywall" }
```

## Vacation rental (`VacationRental`) (gated)

Page: `vacation-rental`. Needs Google's partner integration (an interest form and extra setup), not markup alone. Check eligibility before investing.

- **Required:** `name`, `identifier`, `image` (at least 8 photos), `latitude` and `longitude` (5 decimal places), `containsPlace` with an `Accommodation` and `occupancy.value`. Recommended: `additionalType`, ratings, address.
