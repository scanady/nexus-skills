# Structure: the frame of the site

A guide to the parts every page sits inside: the header, menus, the footer, hub pages, addresses and redirects, the not-found page, site search, language versions, breadcrumbs, and the docs, blog, and help center that live on other platforms.

The rules are in `checks.md`, groups B and M, and are cited by ID here. This file explains them and offers ways to meet them. It gives patterns and reasons. Choose among them for the product in front of you.

## Contents

1. [The header](#1-the-header)
2. [Sign-in and the customer](#2-sign-in-and-the-customer)
3. [Menus and mega menus](#3-menus-and-mega-menus)
4. [The footer](#4-the-footer)
5. [Hub pages and orphans](#5-hub-pages-and-orphans)
6. [Addresses and redirects](#6-addresses-and-redirects)
7. [The not-found page](#7-the-not-found-page)
8. [Site search](#8-site-search)
9. [Locales and language choice](#9-locales-and-language-choice)
10. [Breadcrumbs](#10-breadcrumbs)
11. [Docs, blog, and help on other platforms](#11-docs-blog-and-help-on-other-platforms)

## 1. The header

*Checks: B1, B2.*

The header is the one part of the site every visitor sees on every page, so it carries the few things every visitor may need: the mark linked to the home, the navigation, the primary action (the leading path: "Start free trial", "Book a demo", "Get a quote"), the way in for customers, and a control that opens site search where the site has one (section 8).

**Items.** Keep the navigation in one place, within the limit in B1, named in the buyer's words. The limit protects the visitor's attention. When a site grows past it, group, and do not shrink the type.

**Choosing the items.** Start from the paths in `paths-and-pages.md`. A usual set, to be cut to fit: Product (or Platform), Solutions (only where the answers differ, C10), Pricing (not behind another menu), Customers, Resources (docs may be their own item once they are large), and Company (often better in the footer on a small site).

**Name items for what the visitor finds, not for what the company calls it.** "Pricing" beats "Plans and packages". "Customers" beats "Success". A label that is the company's name for a thing, such as a module or a program, is read as a guess.

**Mark the current section (B1).** Set `aria-current` on the item for the page's section, and show it. It tells the visitor where they are and lets a screen reader say so.

**Keep it the same.** The same header on every page, including the product pages, the docs, the blog, and the help center (M1). A campaign page can shorten it, never remove it.

**A small site** has four or five plain links, a primary action, and a sign-in, and no menus. Do not borrow a platform's header for a site of ten pages.

## 2. Sign-in and the customer

*Checks: B2, C13, G6.*

A visitor who is already a customer comes for sign-in, docs, and support. They should not have to look. A prospect, meanwhile, should not see "Sign in" as the loudest thing in the header.

- **Both are in the header on every page (B2).** The primary action and "Sign in" sit side by side, and look different from each other: the first a filled button, the second a plain link or an outlined one. This is the pattern most products settle on, because the two groups are different people.
- **The customer's other needs are one step away (C13).** Sign-in is in the header. Docs and support are either in the header's Resources menu or in the footer on every page, with one click to each. A "Support" link in the footer is not hidden. A support link only inside the product is.
- **Sign-in and sign-up are different pages, and link to each other (G6).** A person who clicks "Sign in" with no account sees a path to sign up. A person who clicks "Start free trial" with an account sees a path to sign in.
- **Do not give the customer a second site.** "Customer login" in a corner, leading to a different look and a different brand, tells prospects the company has two faces.
- **The header on a phone keeps both** (N6). The phone menu holds the full navigation, sign-in, and the primary action.

## 3. Menus and mega menus

*Checks: B5, B1, N5.*

A menu that opens from a header item is a promise that the visitor can open it however they work. Honor that first.

**Every menu opens and closes by click, by keyboard, and by touch, never only by hover, and Esc closes it (B5).** This is a Must, because a menu that opens only by hover cannot be opened on a phone, or by someone who cannot hold a pointer still. Build it as a button that toggles a panel, with its state in the page (`aria-expanded`). A hover may also open it, for people who like that, provided that click and keyboard work and the panel does not vanish when the pointer crosses a gap.

Further patterns that tend to work:

- **Focus goes in and comes back.** Tab moves through the items in the panel. Esc closes it and returns focus to the item that opened it.
- **The panel does not cover the header's other controls**, and does not move the page when it opens.
- **Items are real links**, so they open in a new tab and can be copied.
- **A label says where each item goes**, with a line of text under it where the name alone is not enough. A column of bare product names tells a new visitor nothing.

**When to use a mega menu.** By fit: no mega menu on a handful of pages. A product site with resources gets one only when a menu would hold more than about eight links. A platform with many products and audiences needs one (`fit.md`).

Group the links by the buyer's job or question, never by the company's org chart. Keep the panel to a few columns, each with a heading. If the panel is the only way to reach a page, the page is one hover from lost: the footer and the hubs must reach it too (sections 4 and 5).

## 4. The footer

*Check: B4.*

The footer is the site's index. A visitor who has not found a page in the header looks here, and so does a crawler, and so does a person who wants a legal or a company fact.

It indexes the whole site (B4): products, pricing, resources, company, contact, and legal. A pattern that fits most sites:

| Column | Holds |
|---|---|
| Product | The products and features, and pricing |
| Solutions | Use cases, industries, roles, where the site has them |
| Resources | Docs, the blog, guides, customers, events, the changelog |
| Company | About, careers, press, contact, security and trust |
| Legal | Terms, privacy, cookies, and where the site sets cookies, the control to change the choice |

Beside the columns: the company's legal name and address, a way to reach a person (H7), the language or region switch (section 9), and the social links.

- **The footer is for finding, not for selling.** A newsletter form is welcome as a closed disclosure ("Leave your email") that opens in place, so the closing call to action stays the last strong thing on the page. Leave it off the pages that complete a conversion. A second primary action competes with the one in the header.
- **Every link is a link to a page that exists.** A footer link to a removed page is the first thing a crawl finds.
- **It is the same on every page,** including the docs and the blog (M1).
- **A small site's footer is small:** a few links, the company's identity, and the legal links.

## 5. Hub pages and orphans

*Check: B3.*

A page is reachable if the visitor can get to it by following links from the navigation, the footer, or a hub (B3). A page that is only a link in an email, an ad, or someone's bookmark is an orphan. Nobody finds an orphan through the site, search engines find it late or never, and a redesign deletes it without anyone noticing.

A **hub** is a page whose job is to lead to the pages of one collection: all articles on a topic, all stories, all integrations, all solutions. It is the place a visitor lands when they want to browse, and the place that makes a deep page reachable without putting it in the navigation.

- **One hub for each collection** that is too large for a menu: resources, customers, integrations, solutions. By fit, a handful of pages has no hubs, a product site has one for each resource collection, and a platform has one for each collection, product, and audience.
- **A hub says what the collection is for, and sorts by what the visitor chooses on.** Customers by industry, size, and job. Integrations by category. Articles by topic and stage (`education.md`).
- **Each hub is linked from the navigation or the footer,** and each page of the collection from its hub.
- **Find orphans with a tool.** Crawl from the home, and compare the pages reached with the sitemap. A page in the sitemap and not in the crawl is an orphan. A page in the crawl and not in the sitemap is one search may not know of. This belongs in the build (`checks.md`, the checks a project should automate).

## 6. Addresses and redirects

*Check: B6.*

An address is a promise. It is printed in a deck, linked from another site, and typed from memory.

- **Lowercase, readable words that do not change (B6).** `/pricing`, `/customers/[story-name]`, `/solutions/[industry]`. Not `/Page?id=4731`, not a date or a campaign code in a page that is meant to last.
- **A moved or removed page answers with a permanent redirect to its nearest replacement (B6).** A permanent redirect (status 301 or 308) keeps the page's links and ranking. A temporary one does not. A redirect chain of three hops is slow and fragile. Point the old address at the final one.
- **Nearest means nearest in meaning.** A removed feature page goes to the product page for the job, not to the home. Sending everything to the home reads, to a search engine, as a missing page.

Test by requesting the old addresses and reading the status and the destination (`Use`, `Tool`).

## 7. The not-found page

*Checks: B7, C3.*

A missing page is where a visitor from an old link, a typo, or a stale ad lands. It is a moment when they are close to leaving. It is also a page that has to be a page: it cannot be a dead end (C3).

**It answers with status 404 (B7).** A page that says "not found" while the server answers 200 teaches search engines to index it. A removed page that should be gone for good may answer 410.

It says so in plain words, and offers three ways on:

1. **Search,** where the site has it (section 8).
2. **The main sections:** the same links as the header, so the visitor can go on.
3. **A way to contact a person.** A visitor who came for a particular page is often sure it exists.

**Match the page to the visitor.** A missing address that starts with `/docs` gets the docs search. Keep the header and the footer: a not-found page with no navigation is a dead end (M1).

Test by asking for an address that does not exist, on the marketing pages, in the docs, in the blog, and in the help center. Each should answer with 404 and the same help. These are often different platforms that each have their own error page.

## 8. Site search

*Check: B8.*

A site of about fifty pages of content or more has a search that covers docs, articles, and pages (B8). Below that size, good navigation does the job, and a search box adds a thing to maintain. (`fit.md`)

- **One search across the parts.** A visitor does not know that the docs and the blog are on different systems. Results from each are shown together, labeled by kind: page, article, doc.
- **Opens from the header** by a control with a name, and by `/` for those who use it.
- **It forgives typing** and finds the words the buyer uses, not only the company's. Pricing is found by "cost" and "how much".
- **An empty result is a page that helps (C3).** It says nothing matched, offers the main sections, and a way to contact a person. It never shows a blank list.
- **Internal search results are kept out of search engines (P2).** They carry `noindex` and are absent from the sitemap.

Search in the docs may be a stronger tool than the site's. Where it is, link it from the header, and keep one box that reaches both (M1).

## 9. Locales and language choice

*Checks: B9, P6.*

Where the site serves several languages or regions, the visitor is offered their version and never forced into it, and can switch from every page (B9). Each version declares its language and its alternates (P6).

- **Offer, do not force.** Guess from the browser's language or the region, and say so in a banner or a link the visitor can dismiss. Do not redirect away from the address they asked for. A visitor who followed a link to an English page and was sent to German did not choose it.
- **A switch on every page,** in the footer, and in the header where the site is large. The control names each language in that language: "Deutsch", not "German". A flag is a country, not a language.
- **A switch keeps the visitor on the same page** in the other version. Where that page does not exist in the language, say so, and offer the nearest one. Never send the visitor to the home.
- **A region is not a language.** A price, a currency, a tax rule, and a legal text change by region. Say which version the visitor is on, and what changes: prices in another currency, a contract with another law.

## 10. Breadcrumbs

*Checks: B1, P5.*

A breadcrumb shows where a page sits in the site. It helps in a deep collection: docs, resources, a platform with products and audiences. It does not help on a flat site, and there it is clutter.

- **By fit:** none on a handful of pages, in docs and resources on a product site, and everywhere below the second level on a platform (`fit.md`).
- **It shows position, not history.** Home, section, collection, page. Each part but the last is a link. The last is the current page, marked as such.
- **It is in the page as structured data too (P5),** so a search result can show the path.

## 11. Docs, blog, and help on other platforms

*Checks: M1, C13, B7.*

A site grows by many hands, often across tools: the marketing pages in one system, the docs in another, the blog in a third, and the help center in a fourth. The visitor sees one company. If the header changes, the footer changes, and the navigation loses the way back, they notice, and they stop trusting the parts.

The marketing pages, docs, blog, and help center share one header, one footer, and one navigation (M1). This is a Default, and it is the one most often broken. Ways to meet it:

| Way | How | Trade-off |
|---|---|---|
| **One source of the frame** | A shared package or a fragment the platforms fetch, so the header and footer are one thing | Needs a build step on every platform |
| **One domain** | The docs at `/docs`, the blog at `/blog`, behind one proxy | Keeps links, ranking, and the cookie choice in one place |
| **Mirrored by hand** | Each platform's theme copies the header | Cheap at first, drifts within months. Keep it only with an owner and a check. |

What the shared frame has to keep:

- **The header's items, the primary action, and "Sign in"** (B2). A visitor in the docs is often a customer and a prospect at once. They need to start a trial from a doc page as much as they need to sign in from it.
- **The footer's index** (B4), with the legal links on every page (K5).
- **A way back to the marketing site** from the docs, and from the docs to the product.
- **The same not-found page** (B7) and the same search (section 8).
- **The same parts:** the call to action, the form, the price. A trial button in the blog is the same button as on the pricing page (M2).

A docs site on a subdomain is a different site to a search engine and to a cookie. Say so in the plan, and put it on the list to check at each release. A help center that exists only behind a login fails C13: the logged-out visitor with a question has nowhere to go.
