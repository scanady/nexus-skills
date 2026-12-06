# Entity Consistency

An entity here means the thing an answer is about: your business, product, person, place, or dataset. An AI system that retrieves your page, a directory listing, and a review site should find one name and one set of facts. Conflicting facts make a system choose between sources or hedge.

Evidence position: Google documents that its generative features can reflect what is said about products and services across blogs, videos, and forums, and that business profile and merchant data can appear in AI responses. No vendor page quantifies an effect of consistency on citation. This is an inferred, cheap practice. Label it so. Markup work goes to `marketing-seo-structured-data`.

## Fact sheet

Build one canonical fact sheet first. Everything else is checked against it. Ask the owner to confirm each line; do not fill from memory or from the most recent page you read.

| Field | Canonical value | Rule |
|---|---|---|
| Legal and trading name | | One spelling, one capitalization, in every place |
| Short name or product name | | Decide whether the short form is allowed in running text |
| Founded, location, headquarters | | Year and place as the owner states them |
| One-sentence description | | Subject, category, audience; the same sentence everywhere it appears as a description |
| Offer list and names | | Product and plan names exactly as on the pricing page |
| Prices and units | | Only values the owner confirms today; date them |
| Key people and roles | | Name, title, link to the author or profile page |
| Contact, address, hours | | Identical formatting; match the business profile |
| Official profile URLs | | The profiles the owner controls |

## Consistency audit

Check each surface against the fact sheet. Record the exact string found, the URL, and a verdict.

| Surface | What to compare |
|---|---|
| Home and About pages | Name, description sentence, founding facts |
| Pricing and product pages | Plan names, prices, feature claims, units |
| Author and team pages | Names, titles, credentials, dates |
| Footer, contact page, policy pages | Legal name, address, contact details |
| Page titles and meta descriptions | Same name and description wording |
| Structured data (Organization, Product, LocalBusiness, Person) | Same values as the visible page; no value only in markup |
| Business profiles (Google Business Profile, Bing Places, Apple Business Connect) | Name, address, hours, category |
| Merchant feed or catalog | Product names, prices, availability against the product page |
| Social, video, and marketplace profiles | Bio sentence, links, name |
| Directory and review listings | Name, URL, category, description |
| Wikipedia or Wikidata, if an entry exists | Facts against the fact sheet; follow each site's conflict-of-interest rules |

Mark each row `verified` (you read both strings), `inferred` (one side read), or `assumed` (not checked, say what would confirm it).

## Fix order

1. Contradictions about facts a buyer acts on: prices, hours, address, availability, product capabilities.
2. Name variants: pick one form and apply it everywhere you control.
3. Missing facts a question would need: add them as visible text on the owning page first, markup second.
4. Stale pages: update or retire. Keep the updated date honest.
5. Third-party listings you do not control: claim the profile where possible and correct it; for the rest, ask the publisher.

## Earn presence honestly

Google says seeking inauthentic mentions is not helpful. Earn coverage that would be worth having without AI.

| Source type | Honest way in |
|---|---|
| Industry directories and category listings | Claim and complete the profile; accurate fact sheet values |
| Review platforms | Ask real customers; never buy, gate, or script reviews |
| Forums and communities | Answer questions with disclosure of affiliation; no link drops |
| Press and trade publications | Original data, a named expert, a story with a real hook (link and PR tactics belong to `marketing-seo-link-building`) |
| Video and podcasts | Substantive appearances with accurate descriptions and links |
| Reference sources (Wikipedia, Wikidata) | Only when notable under that site's rules; propose edits on talk pages, do not write about yourself |
| Documentation and integrations partners | Accurate listings in partner marketplaces |

To pick targets, look at what the engines already cite for your prompt set. The citation log records competitors cited per run (`measurement.md`). Treat the pattern as observed, not as a rule.

## Output for this layer

A table: surface, string found, canonical value, verdict, fix, owner, evidence tag. Then a short list of facts the owner must confirm and the profiles the owner must claim.
