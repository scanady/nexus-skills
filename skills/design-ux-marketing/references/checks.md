# Checks: the design validations

Every statement here can be verified on a page, in the code, or by a tool. Use them three ways:

- **When designing,** as the floor and the defaults. Take them as given, and spend the design effort elsewhere.
- **When reviewing,** as the list to check. Report the ones that fail.
- **When improving,** as the order of work: fix failed Musts first.

## Levels

| Level | Meaning | When it is not met |
|---|---|---|
| **Must** | Holds on every site. Breaking it misleads buyers, shuts people out, breaks the law in many places, or loses the visitor at the decision. There are 35. | A finding of P0 or P1. No departure without the owner's decision. |
| **Default** | The right answer unless the product gives a reason. | Fine, if the spec records the departure and its reason. Otherwise a finding of P2. |

Anything not listed is **judgement**: the promise, the structure of each page, which paths lead, how the site expresses itself. That is the designer's contribution. The guides offer patterns for it. They do not decide it.

**A rule is stated here and nowhere else.** The guides explain why a check exists and how to meet it, and cite it by ID. When a guide and a check disagree, the check is right and the guide needs fixing.

A check applies only where its subject exists. A site with no prices skips most of group E, but never E1.

**Verify** says how: `Probe` (a value from `scripts/page-probe.js`), `Use` (do it on the running site), `Look`, `Code`, or `Tool` (an automated checker).

## A. Identity and preview

| ID | Check | Level | Verify |
|---|---|---|---|
| A1 | Each page's title names the page's subject first, then the brand, and no two pages share a title | Default | Probe `identity.title`, on every page in scope |
| A2 | A favicon that reads at 16 px on light and dark tabs, with a touch icon | Default | Probe `identity.icons` |
| A3 | `lang` is set, zoom is not blocked, and the viewport is declared | Default | Probe `identity` |
| A4 | A link to any page, shared in chat or social, previews with that page's title, description, and an image made for it | Default | Probe `machines.preview` |
| A5 | A staging or preview copy of the site is visibly marked and cannot be indexed | Default | Look, Probe `machines.robots` |

## B. Navigation and page map

| ID | Check | Level | Verify |
|---|---|---|---|
| B1 | Primary navigation is in one place, has seven top-level items at most, names them in the buyer's words, and marks the current section | Default | Look, Probe `machines.currentMarked` |
| B2 | The primary call to action and "Sign in" are in the header on every page, and look different from each other | Default | Look |
| B3 | Every indexable page is reachable from the navigation, the footer, or a hub page. No indexable page exists only as a link in a campaign. | Default | Tool: a crawl from the home, compared with the sitemap |
| B4 | The footer indexes the whole site: products, pricing, resources, company, contact, and legal | Default | Look |
| B5 | A menu opens and closes by click, by keyboard, and by touch, never only by hover, and Esc closes it | Must | Use |
| B6 | Addresses are lowercase readable words that do not change. A moved or removed page answers with a permanent redirect to its nearest replacement. | Default | Use, Tool |
| B7 | A missing page answers with status 404, keeps the site's header and footer, says so, and offers search or the main sections, and a way to contact | Default | Use: request an address that does not exist |
| B8 | A site with about fifty or more pages of content has a search that covers docs, articles, and pages | Default | Use |
| B9 | Where the site serves several languages or regions, the visitor is offered their version and never forced into it, and can switch from every page | Default, where localized | Use |

## C. Pages and paths

| ID | Check | Level | Verify |
|---|---|---|---|
| C1 | Each page answers one visitor question, written in the spec | Must | Look |
| C2 | The first screen of the home page and of every product page says what the product is, who it is for, and what it changes for them, with the next step beside it | Must | Look, at 1440 by 900 and at 390 px |
| C3 | Every page offers a next step toward the visitor's decision, and none is a dead end: articles, customer stories, docs, thank-you pages, and the not-found page included | Must | Use: walk each main path from its entry page |
| C4 | The site offers each path to a decision that fits how the product sells (try, see, talk, read), and each is reachable from the home in one step and labeled for what it is | Default | Use |
| C5 | One primary action per page. Secondary actions look secondary. | Default | Look |
| C6 | A call to action with the same words leads to the same place everywhere, and two different labels never lead to the same place | Default | Probe `ctas`, Use |
| C7 | Each claim is followed, near it, by its proof: a screen, a number with its source, or a named customer | Default | Look |
| C8 | Sections follow the order of the visitor's questions: what it is, is it for me, how it works, can I trust it, what it takes, what next | Default | Look |
| C9 | No fact or section repeats on a page, and no paragraph is kept that changes nothing the visitor decides | Default | Look |
| C10 | A page for an audience (a role, an industry, a company size, a use case) exists only where the answer differs for them, and says what is different | Default | Look |
| C11 | A page reached from a campaign continues the promise that brought the visitor: the same offer, the same words, and the same next step | Default | Use: follow each live ad or email link |
| C12 | Nothing sits between a selector (tabs, a toggle, a filter) and the content it changes | Default | Look |
| C13 | A visitor who is already a customer reaches sign-in, docs, and support in one step from every page | Default | Use |
| C14 | A trial or purchase button in the first screen carries its terms on one line beneath it: the length, the starting price, what is charged today, and whether a card is needed | Default, where the site sells a trial or a plan | Look |
| C15 | Where the decision is a booking, the first screen shows the next real open times, each one step from booking. A generic "Book a call" button is the fallback when none is open. | Default, where visitors book a time | Look, at 1440 and 390 px |

## D. Showing the product

| ID | Check | Level | Verify |
|---|---|---|---|
| D1 | Product images show the real, current product, or are labeled as an illustration or a concept | Must | Look, compared with the product |
| D2 | The home page and every product page show the product doing its job on the first or second screen | Default | Look |
| D3 | A video states its length, does not play sound by itself, and has a text summary beside it | Default | Use |
| D4 | A tour or demo that can be watched or clicked through works without a form, or says before what it asks | Default | Use |
| D5 | Each main job the product does has a page or section that shows it done, step by step | Default | Look |
| D6 | Features are grouped by what the buyer gets done, never by internal module names | Default | Look |
| D7 | Integrations are listed with what each connects and what it does, and can be searched or filtered once there are about twenty | Default | Use |
| D8 | A live sample of the product (a believable, fictional account) can be browsed from the first screen and the menu without a form. It says it is a sample, refuses real actions with a message, and is kept out of search. | Default, where the product can be shown this way | Use |
| D9 | Product screens and samples show fictional data, never a real customer's records or a real person who did not agree | Default | Look |

## E. Pricing

| ID | Check | Level | Verify |
|---|---|---|---|
| E1 | The price is shown where buyers look for it, or the pricing page says why it is not, what it depends on, and a starting figure or typical range where one exists | Must | Look, Probe `prices` |
| E2 | Each price states its unit, period, currency, and whether tax is included. A per-seat or usage price has a worked example. | Must | Look |
| E3 | The price on the page is the price charged: no fee, minimum, or required add-on appears first at checkout | Must | Use: go as far as the step before payment |
| E4 | Free plans and trials state on the pricing page their limits, their length, whether a card is needed, and what happens when they end | Must | Look |
| E5 | Plans differ by what a buyer can name. The comparison lists only what differs, in the buyer's words, grouped by job. | Default | Look |
| E6 | Three or four plans side by side at most. An enterprise plan says what triggers it. | Default | Look |
| E7 | A recommended plan names who it is for. "Most popular" appears only when it is true. | Default | Look |
| E8 | A monthly and yearly switch shows the billing period inside each price, states the saving in money, and makes the default period visible | Default | Look |
| E9 | The page answers the billing questions: changing plan, cancelling, refunds, overage, payment methods, invoices | Default | Look |
| E10 | Each plan's button names what happens ("Start free trial", "Buy Team", "Talk to sales") and carries the chosen plan into the next step | Default | Use |
| E11 | Plan names and prices are the same on the pricing page, at checkout, in the product, and on the invoice | Default | Use |
| E12 | Where the price depends on usage or volume, a calculator shows the price for the buyer's numbers, and its arithmetic | Default, where usage-based | Use |

## F. Forms

| ID | Check | Level | Verify |
|---|---|---|---|
| F1 | Every field has a visible label. A placeholder is never the only label. | Must | Probe `forms` |
| F2 | A failed submit keeps everything typed, and says beside each field how to fix it | Must | Use: submit empty, then with a wrong email |
| F3 | After a submit, the visitor is told what happens next, who will act, and by when, and is offered something to do at once | Must | Use |
| F4 | A consent box starts unticked, and consent to marketing is asked apart from the request itself | Must | Look, Probe `forms` |
| F5 | A form asks only what its next step needs: about five fields for a demo request, an email for a newsletter, none for a guide that could be open | Default | Probe `forms` |
| F6 | Every field declares its `type` and, on personal data, an `autocomplete` token | Default | Probe `forms` |
| F7 | A personal email address is accepted, unless the form says why a work address is needed | Default | Use |
| F8 | Content that teaches (guides, docs, prices, comparisons) is open. A form stands only in front of an asset worth the exchange, and says what it is first. | Default | Use |
| F9 | The submit button names the action: "Book a demo", "Get the report" | Default | Probe `forms` |

## G. Sign-up, trial, and the handoff to the product

| ID | Check | Level | Verify |
|---|---|---|---|
| G1 | A purchase or a paid plan shows, before it is committed, the total, what is charged when, and when it renews | Must | Use |
| G2 | Sign-up asks only what the account needs, and offers the sign-in the audience already uses | Default | Use |
| G3 | The plan, offer, or intent chosen on the site carries into sign-up and the product, and is never asked again | Default | Use: start from a plan button |
| G4 | The first screen after sign-up continues the promise of the page the visitor came from | Default | Use |
| G5 | A demo request lets the visitor pick a time in the same flow, where the sales team works from a calendar | Default, where demos are offered | Use |
| G6 | Sign-in and sign-up are visibly different, and each links to the other | Default | Look |

## H. Proof and trust

| ID | Check | Level | Verify |
|---|---|---|---|
| H1 | Every testimonial names a real person, role, and company, used with permission. Every customer logo is a current customer who agreed to it. | Must | Look, ask the owner |
| H2 | Every number in a claim says what was measured, for whom, and when, or links to where it is shown | Must | Look |
| H3 | A comparison with a named competitor is accurate and dated, and the source of every competitor claim is kept with the page | Must | Look |
| H4 | A customer story opens with the customer and the outcome, then the situation, then how, and ends with a next step | Default | Look |
| H5 | Proof matches the page's audience: the enterprise page shows enterprise customers, the security page shows audits | Default | Look |
| H6 | A site selling to businesses has a trust or security page with certifications, data location, subprocessors, and how to report a problem | Default, where buyers are businesses | Look |
| H7 | The company can be identified from every page: legal name, address, and a way to reach a person | Default | Look |
| H8 | A third-party rating links to its source and says when it was taken | Default | Look |

## I. Education and help

| ID | Check | Level | Verify |
|---|---|---|---|
| I1 | Learning content is organized by the reader's job and stage, with a hub page for each topic, never only by format or date | Default | Look |
| I2 | Each article and doc shows when it was last updated, and which version of the product it covers where that matters | Default | Look |
| I3 | Each article ends with the next step for its reader: the related task, the feature it describes, a trial, or a story | Default | Look |
| I4 | Docs are public and indexable, with search, unless there is a stated reason | Default | Use |
| I5 | Each category or product term is defined in plain words where it first appears | Default | Look |
| I6 | What is new in the product is published, dated, and links to the docs for each change | Default | Look |
| I7 | An event or webinar page states the date, time zone, length, and where the recording will be | Default, where events exist | Look |

## J. Words

| ID | Check | Level | Verify |
|---|---|---|---|
| J1 | Headlines use the buyer's words for the problem and the job. No unexplained category term or internal name. | Default | Look |
| J2 | Each product, plan, and feature has one name, everywhere | Default | Look |
| J3 | Navigation labels (the names of places, in the header, menus, and footer) in Title Case. Everything else in sentence case, buttons included: "Book a demo", "Start free trial". | Default | Probe `words` |
| J4 | A button or link names where it goes or what it does. No "Learn more", "Click here", or "Submit" on its own, and two links on a page with the same words go to the same place. | Default | Probe `ctas.vague`, `ctas.sameWordsDifferentTargets` |
| J5 | A headline or lead sentence describes all of what is below it, not one part, and carries no parenthetical qualifiers | Default | Look |
| J6 | No claim of "best", "leading", "#1", or "fastest" without a source beside it | Default | Look |
| J7 | No all-numeric date. A date on dated content includes the year. | Must | Look |
| J8 | No heading, label, or button ends in a full stop | Default | Probe `words.endInFullStop` |

## K. Honesty and consent

| ID | Check | Level | Verify |
|---|---|---|---|
| K1 | Refusing optional cookies is as easy as accepting them, on the first layer, and nothing optional runs before the choice where the law requires consent | Must | Use, Probe `consent` on arrival, before any choice |
| K2 | No fake urgency or scarcity: every countdown, stock count, and "people viewing" figure is true | Must | Use: reload, and wait for the countdown |
| K3 | No hidden cost, pre-ticked add-on, item added without asking, or shaming refusal ("No thanks, I like wasting money"). A struck-through price was really charged. | Must | Use, Look |
| K4 | Cancelling is as easy as signing up, by the same channel, and the site says how | Must | Use, Look |
| K5 | The privacy policy, terms, and cookie policy are linked from every page and from every form that collects personal data | Default | Look |
| K6 | A pop-up never covers the content on arrival, and closes with Esc and a visible control | Default | Use |
| K7 | A chat or assistant opens only when the visitor opens it, says whether a person or software is answering, and covers no primary action or content on a phone | Default | Use, at 390 px |

## L. Speed and loading

| ID | Check | Level | Verify |
|---|---|---|---|
| L1 | Largest contentful paint within 2.5 s, interaction to next paint within 200 ms, and layout shift under 0.1, at the 75th percentile on phones | Default | Tool: field data. Probe `vitals` as a first reading. |
| L2 | The text, prices, and calls to action read and work with script off | Default | Use: disable script |
| L3 | The main path works when analytics, chat, or tag scripts fail or are blocked | Must | Use: block third-party scripts |
| L4 | Images carry their dimensions and are served at the size shown. The image in the first screen loads first; the rest load when needed. | Default | Probe `media` |
| L5 | Each third-party script has an owner, a reason, and a place in a written budget | Default | Code |

## M. The same parts

| ID | Check | Level | Verify |
|---|---|---|---|
| M1 | The marketing pages, docs, blog, and help center share one header, one footer, and one navigation | Default | Look |
| M2 | One call-to-action style, one card, one form style, and one way to show a price, everywhere | Default | Look |
| M3 | Every color, space, and radius comes from a token named for its meaning | Default | Code, Tool |
| M4 | A page uses about five text sizes and three radii, not more | Default | Probe `system` |
| M5 | The accent color is kept for the primary action, links, and focus | Default | Look |
| M6 | The site has one complete theme. A dark theme, if offered, is complete on every page. `color-scheme` is declared. | Default | Look, Probe `identity` |
| M7 | Every dated fact (a price, a limit, a version, a customer count, a certification) is stated on one page and linked from the others, and has an owner | Default | Code, ask the owner |
| M8 | No decoration that carries no meaning: no small uppercase label over every heading, no gradient text, no colored stripe on a card's edge, no icon in a tinted tile beside every feature, no glow or glass, no section that appears only once script reveals it. Each one present has a written reason. | Default | Look, Use: script off |
| M9 | Where pages are built from templates and each customer's content and colors, every template is judged with the emptiest, the sparsest, and the richest real content, in every theme. Text and buttons on each band take colors computed from that band. A section with no content is hidden, never filled with samples. | Default, where pages come from templates | Use, Tool |

## N. Small screens

| ID | Check | Level | Verify |
|---|---|---|---|
| N1 | Every page works at 390 px with no sideways scroll | Default | Probe `scrolling`, at 390 px |
| N2 | On a phone, the primary action is in the first screen and again at the end of the page. A bar that stays on screen covers no content or control. | Default | Look, at 390 px |
| N3 | A plan comparison works on a phone: stacked plans or a plan picker, with the plan names kept in view | Default | Use, at 390 px |
| N4 | Primary controls are 44 px or more on a phone, and every control is 24 px or more | Default | Probe `controls`, at 390 px |
| N5 | No action depends on hover or on a gesture with no visible alternative | Must | Use |
| N6 | The phone menu holds the full navigation, sign-in, and the primary action | Default | Use, at 390 px |
| N7 | A bar that repeats the primary action on a phone hides while the same action is on screen, returns when it is not, and is absent on the page that completes it | Default, where such a bar exists | Use, at 390 px |

## O. Access

| ID | Check | Level | Verify |
|---|---|---|---|
| O1 | Text contrast is 4.5 to 1, and control edges and large text 3 to 1, including text over images and video | Must | Tool |
| O2 | Everything can be reached and used with the keyboard, in an order that follows the layout | Must | Use, Probe `controls.mouseOnly` |
| O3 | Focus is always visible and never hidden under a sticky header, a chat button, or a cookie banner | Must | Use |
| O4 | Every control has a name. Every image that carries meaning has a text alternative, and a decorative one has an empty one. | Must | Probe `controls.withoutAName`, `media.imagesWithoutAlt` |
| O5 | Color is never the only signal, including the plan marked as recommended and the checks in a comparison table | Must | Look |
| O6 | The layout holds at 200 percent zoom | Must | Use |
| O7 | Video with speech has captions, and audio has a transcript | Must | Use |
| O8 | Anything that moves by itself for more than five seconds (a carousel, a video, a marquee) can be paused, and motion stops when the device asks for less | Must | Use, Probe `media.motion` |
| O9 | One page heading, headings in order, landmarks for the regions, and a skip link | Default | Probe `structure` |
| O10 | A form's errors and its result are announced to a screen reader | Default | Tool, screen reader |

## P. Search engines, AI assistants, and agents

| ID | Check | Level | Verify |
|---|---|---|---|
| P1 | Every public page meant to be found answers with status 200, is not marked `noindex`, is not blocked in `robots.txt`, and is listed in the sitemap | Must | Probe `machines`, Tool: a crawl |
| P2 | Pages not meant to be found (thank-you pages, campaign variants, internal search results, staging, the logged-in product) carry `noindex` and are absent from the sitemap | Must | Probe `machines.robots`, Code |
| P3 | The main text, prices, and plan facts are in the first HTML response as text: not only in an image, a PDF, or a widget drawn by script | Must | Use: fetch the page with script off |
| P4 | Each indexable page has its own title, its own description, one canonical address, and a preview | Default | Probe `machines` |
| P5 | Structured data says what the page is (the organization, the product and its offers, an article, the breadcrumb) and matches the visible text | Default | Probe `machines.structuredData`, Tool |
| P6 | Each language version declares its language and its alternates | Default, where localized | Probe `machines.alternates` |
| P7 | A control's name contains its visible words, and its state (expanded, selected, current page) is in the page as text or ARIA | Default | Probe `machines.nameLeavesOutVisibleLabel` |
| P8 | The questions buyers ask an assistant (what it is, who it is for, what it costs, how it compares, how data is handled) are each answered in plain sentences on a page that can be indexed | Default | Look |

## Checks a project should automate

A check that runs by itself is kept. A check that needs eyes is skipped under pressure. Move as many as possible into the build.

| Automate | Catches | Checks |
|---|---|---|
| An accessibility scanner on every template and state, at the WCAG 2.2 AA level | Missing names, alternatives, contrast, heading order | O1, O4, O9, O10 |
| A crawl of the site on every release: status codes, redirects, orphans, `noindex`, canonical, titles, descriptions, sitemap agreement | A page that fell out of search, a staging page that fell in, a duplicate title | A1, B3, B6, B7, P1, P2, P4 |
| A fetch of the pricing and product pages with script off, asserting the prices and plan names are in the text | Prices that only exist in script | E1, L2, P3 |
| A test that reads each price from the one source of prices and compares it with the page, the checkout, and the product | Two prices for one plan | E3, E11, M7 |
| Field measurements of speed, with a budget that fails the build | A release that makes the site slower | L1, L4, L5 |
| A form test that submits each form empty, with a mistake, and correctly, and reads the thank-you page | A form that clears itself, a thank-you that says nothing | F1, F2, F3 |
| A link check that follows every call to action and records where it lands | A button that goes to the wrong place, two labels for one place | C6, J4 |
| A consent test that loads the site, refuses, and records which scripts and cookies still run | Tracking before consent | K1 |
| The page probe on each template at desktop and phone widths, with limits on its values | Sideways scroll, small targets, unnamed controls, mixed capitalization, long forms | F5, J3, N1, N4, O4 |
| A capture of every template in every theme, with the emptiest, sparsest, and richest content, at desktop and phone widths, compared with the last accepted set | A template that only works with ideal content, a theme whose buttons vanish on one band | M9, O1 |

Where a project already has a design system, a brand guide, or its own checks, those come first. Run them before anything here.

## Screen review

Run this for every new or changed page, in a browser, before handing it over.

1. Seen at 1440, 1024, 768, and 390 px.
2. Every state exercised: menus open, hover and keyboard focus on every control, each form empty, wrong, and sent, the thank-you page, the not-found page, script off.
3. The first screen read for five seconds as a stranger: what is it, who is it for, what do I click.
4. Every claim matched with its proof, and every price with its unit, period, currency, and tax.
5. Every call to action followed to where it lands.
6. The probe run, and the accessibility scanner run, on each page.
7. Used at 200 percent zoom, and with the keyboard alone.
8. For a redesign: a parity table that lists every page, section, claim, and call to action of the old site, and says whether the new one keeps it, moves it (with the redirect), or removes it. A removal is a decision someone made, never a side effect.
9. Every screenshot looked at closely, region by region, with each page getting the same attention as the first: text readable over every image, space between every pair of neighbors, nothing covered by a banner or a chat button, and every word read as the buyer would read it.

## The failures that actually happen

Keep a short ranked list, for each site, of the faults that have really shipped, and check those first. A team's own list beats any general one. It usually starts like this:

1. A headline that could belong to any competitor.
2. The price hidden, or shown without its period or its tax.
3. A thank-you page that says only "Thanks!".
4. A demo form of twelve fields.
5. Logos and quotes nobody can trace.
6. A cookie banner with "Accept" and no "Reject".
7. A redesign that dropped pages without redirects, and their search traffic with them.
8. The docs and the blog on another platform, with another header and no way back.
9. Content that fades in on scroll, and is blank without script or for a crawler (M8, L2).
10. The marks of a generated page: an uppercase label over every heading, gradient text, an icon tile on every feature, glows (M8).
