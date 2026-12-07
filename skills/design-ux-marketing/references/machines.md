# Search engines, AI assistants, and agents

A guide to the three readers of a marketing site that are not people at a screen: a search engine that crawls and indexes it, an AI assistant that reads it to answer a buyer's question, and an agent that acts on a buyer's behalf.

The rules are in `checks.md`, group P, and are cited by ID here. This file explains them and offers ways to meet them.

A marketing site is the reverse of an app. Almost every page is meant to be found, and a handful must stay out. The floor here is small and the same on every site. Getting found (keywords, rankings, content strategy, structured data in depth, answer-engine work) is separate work: hand it to `marketing-seo-audit`, `marketing-seo-structured-data`, and `marketing-seo-answer-engine` by name, and stop there.

## Contents

1. [Draw the line first](#1-draw-the-line-first)
2. [What every indexable page carries](#2-what-every-indexable-page-carries)
3. [Text in the first response](#3-text-in-the-first-response)
4. [Structured data](#4-structured-data)
5. [Locales](#5-locales)
6. [AI assistants and answer engines](#6-ai-assistants-and-answer-engines)
7. [Agents acting for a buyer](#7-agents-acting-for-a-buyer)
8. [Keeping it true](#8-keeping-it-true)

## 1. Draw the line first

*Checks: P1, P2, A5.*

List every kind of page on the site. Write two lists in the spec: the pages meant to be found, and the pages kept out. For each kind, say which.

| Page | Usual answer |
|---|---|
| Home, product, solution, pricing, comparison, customers, security, company | Meant to be found |
| Articles, guides, docs, the changelog, the glossary | Meant to be found |
| A customer story, an event page while it is open | Meant to be found |
| A thank-you page, a booking confirmation, a download page | Kept out |
| A campaign variant of a page that already exists | Kept out, or points to the original as its canonical address |
| Internal search results, filtered and sorted lists, tracking-parameter copies | Kept out |
| The sign-in page, the logged-in product | Kept out |
| A staging, preview, or test copy of the whole site | Kept out |
| An outdated version of a doc | Meant to be found if still supported. If not, marked as old and pointing to the current one. |
| Not found, no access | Never indexed. Answers with the right status. |

**Pages meant to be found (P1).** Each answers with status 200, is not marked `noindex`, is not blocked in `robots.txt`, and is in the sitemap. A page that fails any one of these quietly drops out of search. The usual cause is a flag set on staging that shipped to production.

**Pages kept out (P2).** Use `noindex` in a robots meta tag or a header, and leave them out of the sitemap. `robots.txt` asks crawlers not to fetch. It does not remove a page from results, and it publishes the path. A page blocked in `robots.txt` cannot be read by a crawler, so a `noindex` on it is never seen. Choose one. For a page to be removed from results, use `noindex`, not a block.

**Staging (A5).** Mark it visibly, so nobody confuses it with the real site, and keep it out of the index with `noindex` and with a login or an allow-list. Check the production build for the flag that keeps staging out. It must not ship.

## 2. What every indexable page carries

*Checks: P4, A1, A4.*

Each page meant to be found has:

- **Its own title (A1).** The page's subject first, then the brand. No two pages share one. A title is a promise in a search result, so write it in the words a buyer would search.
- **Its own description,** one or two sentences saying what the page offers and to whom. It does not repeat the title.
- **One canonical address,** so filters, tracking parameters, and campaign copies do not become many pages. A canonical points to the page's clean address.
- **A preview (A4)** for chat, social, and email apps: a title, a description, and an image made for the page. A shared link is often the first look a buyer gets of the company.
- **One page heading, headings in order, and links that are links** (O9). These serve search, and they serve assistants that read the page's structure.

The probe's `machines` reports each of these. Check every template, then spot-check pages made from it, because one template can hold a title that is the same on a hundred pages.

## 3. Text in the first response

*Checks: P3, L2, E1.*

A crawler and an assistant read the page much as it arrives. They run little script, and some run none. So the main text, the prices, and the plan facts must be in the first HTML response as text (P3).

- Fetch the page with script off. Search the response for the headline, the plan names, and a price.
- A price or a table of plans drawn by script, set in an image, or locked in a PDF is missing from search, from assistants, and from a buyer on a slow phone.
- A PDF that carries facts (a datasheet, a security whitepaper) has a text page for the same facts. The PDF is the extra.
- A tab, an accordion, or a toggle that holds text still has the text in the page. Collapsed is fine. Absent is not.
- Link to other pages with a real address, not a script action, so a crawler can follow the link.

## 4. Structured data

*Checks: P5.*

Structured data is a second way of saying what the page already says. It must match the visible text (P5). Data that says a price the page does not show, or a rating the page never mentions, is wrong and can cost the site its place in results.

| Page | Fits | Carries |
|---|---|---|
| Every page | `Organization` or `WebSite` | The legal name, the address of the home page, the logo, official profiles |
| A product page | `Product` or `SoftwareApplication`, with `Offer` | The name, a description, the category, and offers where a price is shown |
| Pricing | `Offer` or `AggregateOffer` on the product | The price, the currency, the period, as the page states them |
| A page with real questions and answers | `FAQPage` | Only questions the page answers in visible text |
| An article | `Article` or `BlogPosting` | Headline, author, publication date, modified date |
| A doc | `TechArticle` | As an article, with the product version |
| Any page below the second level | `BreadcrumbList` | The path as it is shown |
| An event or webinar | `Event` | Name, start, end, time zone, place or link, status |
| A customer or product review the page shows | `Review` | Only reviews shown on the page, never written for the markup |

- **Write it in JSON-LD** in the page's head, from the same source as the visible text, so the two cannot drift. A template that reads the price once and writes it to both is the best answer.
- **Do not mark up what is not on the page.** No rating that is not shown, no price for a plan that is quoted, no questions invented for the markup.
- **Use only types the page is.** A home page is not a `Product`. A blog post is not an `Event`.
- **Validate it** with a structured-data testing tool, and read the probe's `structuredData` for the types and for parse errors.
- Which types win rich results, and how, change often. `marketing-seo-structured-data` holds the detail.

## 5. Locales

*Checks: P6, B9.*

Where the site serves more than one language or region (B9), each version declares its language and its alternates (P6).

- Each version sets its own `lang`, and lists every other version with `hreflang`, including itself and a default for visitors who match none.
- Each version has its own canonical address, not a pointer to the main language.
- Translate the whole page, titles and descriptions included. A page in one language with a title in another confuses a search engine and a buyer.
- Prices, currency, and tax follow the region (E2). An alternate that shows a different price says which region it is for.
- Offer the visitor their version without forcing it (B9). Never redirect a crawler by its location: it would see only one version.

The probe's `alternates` lists what a page declares. Check that each one points back.

## 6. AI assistants and answer engines

*Checks: P8, P3, H2.*

Buyers ask an assistant before they visit: what the product is, who it is for, what it costs, how it compares, and how data is handled. The answer they get is assembled from public pages. A question the site never answers in plain text is answered from someone else's page, or from a guess.

- **Answer each buying question in plain sentences on a page that can be indexed (P8).** List the questions sales and support hear most (principle 5). For each, find its page, and check the answer is a sentence a person could quote: "The Team plan costs $[amount] per user per month, billed yearly."
- **Say it once, on the right page.** The price on the pricing page, the data location on the trust page. Other pages link to it (M7). An assistant that finds two answers picks one.
- **Say who it is for and who it is not for.** An assistant asked "is it right for a team of three?" answers better when the page says.
- **Write comparisons as facts, dated and substantiated** (H3). A comparison page is quoted more than most pages. A false one is quoted too.
- **Plain headings that read as the question or the topic.** "What does it cost?" and "How data is stored" are easy to match and to quote.
- **Dates on content that ages** (I2). An answer from an old page is wrong in a confident voice.
- **Do not hide answers behind a form, a widget, or a gated asset** (F8). What cannot be fetched cannot be quoted.
- **Allow the crawlers you want.** Whether to admit each AI crawler is a business decision about visibility and about reuse of the text. Record the decision. `robots.txt` is where it is expressed.

**An option, not a check:** a plain-text `llms.txt` at the root that lists the pages an assistant should read first, with a line for each. Few readers honour it yet, and nothing on it should be missing from the site itself. It costs little. Add it if the team will keep it current. Do not rely on it.

Writing for assistants is writing for buyers, done properly. Text written for machines and not for people helps neither (principle 11).

## 7. Agents acting for a buyer

*Checks: P7, F6, O2, O4, K3.*

More buyers now use an assistant in the browser that reads a page, fills a form, and starts a trial. It reads what a screen reader reads: roles, names, values, and states. A site that passes the access checks is most of the way there.

- **Native controls first.** A `button`, an `a` with an address, an `input`, a `select`. A custom control carries its role, name, and state.
- **The name contains the visible words (P7).** A button that reads "Book a demo" is not named "cta-btn-3". Voice control and agents find a control by what it says. The probe's `nameLeavesOutVisibleLabel` lists the ones that fail.
- **State is in the page as text or ARIA (P7):** expanded, selected, current page, billing period chosen.
- **Fields say what they hold (F6).** The right `type` and an `autocomplete` token on anything personal. Browsers, password managers, and agents all fill from these.
- **Each field has a visible label** (F1), which an agent reads as its meaning.
- **The result of an action is text in the page** (F3): the time booked, the address the confirmation went to. A toast that vanishes in two seconds leaves an agent not knowing whether it worked.
- **No traps.** Nothing needed sits behind hover, a drag, a timed message, or an image of text. No hidden cost found only at checkout (E3, K3), because an agent will report the page's price and the buyer will be charged another.
- **Every step has an address,** so an agent can be sent to the form and can report where it ended.

An agent meets the same safeguards as a buyer. A commitment keeps its review step, and the total is stated in text before it is committed (G1). There is no faster path for automation. Text that came from outside the site (a visitor's message, a review) is shown as content, never in a place that reads as an instruction from the site.

## 8. Keeping it true

*Checks: P1, P2, P4.*

What fell out of search is rarely noticed until the traffic does. Put the line from section 1 into the build:

- A crawl on every release compares status codes, `noindex`, canonicals, titles, descriptions, and the sitemap with the two lists in the spec (see the automation table in `checks.md`).
- A redesign carries every old address to its replacement with a permanent redirect (B6), kept long enough for search to move. See `measure.md` for the parity table.
- A check that the production site does not carry a staging flag, and the staging site does.
