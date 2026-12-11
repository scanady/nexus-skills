# Paths and pages: who visits, what they ask, where each page leads

A guide to planning the site before any page is designed: the visitors, the questions they ask, where they arrive, the paths from a first visit to a decision, the page types a site draws from, and how the home and product pages are built.

The rules are in `checks.md`, group C, and are cited by ID here. This file explains them and offers ways to meet them. It gives patterns and reasons. Choose among them for the product in front of you.

## Contents

1. [Visitors and the buying roles](#1-visitors-and-the-buying-roles)
2. [The visitor's three questions](#2-the-visitors-three-questions)
3. [Entry points](#3-entry-points)
4. [Drawing the paths](#4-drawing-the-paths)
5. [Never stuck](#5-never-stuck)
6. [The page catalogue](#6-the-page-catalogue)
7. [The home page](#7-the-home-page)
8. [The product page](#8-the-product-page)
9. [Audience pages](#9-audience-pages)
10. [One question per page, and saying less](#10-one-question-per-page-and-saying-less)
11. [Campaign landing pages](#11-campaign-landing-pages)
12. [Parity table for a redesign](#12-parity-table-for-a-redesign)

## 1. Visitors and the buying roles

A site is visited by people, not by "the market". List them. One person who decides in minutes is one visitor. A committee that decides in months is five or six, and each needs a different page.

| Role | Wants to know | Where the site answers |
|---|---|---|
| **User** | Will this make my work easier? Can I try it? | Product and feature pages, a tour, a trial |
| **Champion** | Can I make the case to my manager? | A page worth forwarding: outcomes, a customer story from a similar team, the price |
| **Budget holder** | What does it cost, and what do we get back? | Pricing, outcomes, stories with numbers |
| **Technical evaluator** | Does it fit our stack? How does it work? | Integrations, docs, architecture, an API reference |
| **Security and legal** | Can we let it near our data? What are the terms? | Security and trust page, privacy, terms, subprocessors |
| **Procurement** | Who are you, and how do we buy? | Company identity, contract basis, a person to talk to |
| **Existing customer** | Where do I sign in? Where are the docs? | Sign-in, docs, support, what is new (C13) |

Take the roles from `fit.md`, question 2, and from what sales and support hear. Write each role's question in the words they use. A role that never visits the site gets no page.

## 2. The visitor's three questions

Every visitor, on every page, carries the same three questions:

1. **Is this for me?** Is it made for someone like me, with a problem like mine?
2. **What will it take?** The price, the effort, the time to first result, the risk, the contract.
3. **What do I do next?** The one step that moves me toward a decision.

A page earns its place by answering the first one it is asked, and by answering the others, or pointing at the page that does, before the visitor has to hunt. The order is not fixed. A visitor from a pricing search asks the second first. A visitor from a competitor comparison asks the first.

The test is the one in principle 1: arrive cold on a page, as a stranger, and answer all three without hunting.

## 3. Entry points

Most visits do not start at the home page. They start below it.

| Entry | Arrives with | The page they land on | What goes wrong |
|---|---|---|---|
| **Search** | A question typed in words, often a problem or a comparison | An article, a feature page, a comparison, a docs page | The page answers a different question, or ends without a next step |
| **An assistant's answer** | A summary and a cited link | The page the assistant cited | The page does not state the fact the assistant quoted, so the visitor doubts it |
| **An ad or an email** | A specific promise | A campaign page | The page forgets the promise (C11) |
| **A referral** | A name and a recommendation, or a forwarded link | Anything: a story, pricing, a product page | The page assumes the visitor saw the home first |
| **The product** | A user who wants to upgrade, invite, or read docs | Pricing, docs, a feature page | A different header and no way back (see `structure.md`) |
| **Direct** | The brand name, a bookmark | The home, or a page they saw before | None, if the home is clear |

Two things follow.

- Every page is a front door. It names the product, says who it is for, and offers the next step, as though it were the first page seen. Do not rely on the home having done that work.
- Pages below the home are designed for the visitor of their entry point. A comparison page is written for the buyer who already knows the category. A how-to article is written for the one who has the problem and not yet a product.

## 4. Drawing the paths

*Checks: C3, C4.*

Before any page is designed, draw each main path from its entry page to its decision. A path is a sequence of pages, each handing the visitor to the next, ending at something real: a started trial, a booked time, a purchase, a conversation.

There are four ways to decide. Fit decides which the site offers and which leads (`fit.md`).

| Path | The visitor says | It ends in | The pages |
|---|---|---|---|
| **Try** | "Let me use it." | A started trial, a free plan, an account | Entry page, product or feature, pricing, sign-up, the first screen of the product |
| **See** | "Show me." | A watched or clicked tour, with the visitor ready for the next step | Entry page, product, a tour or video, a story, then a demo or trial |
| **Talk** | "Let me ask someone." | A booked time or a sent request, with a person named | Entry page, product, proof for my role, demo or contact sales, thank-you |
| **Read** | "I am not ready yet." | An article read, a guide kept, a visitor who comes back | Article, topic hub, a related guide, a trial or a newsletter |

Draw it as a line of pages. For each page write:

- the visitor's question on that page,
- what the page proves,
- the one step it hands over to, and the page that step reaches.

A path in a small site might read:

> Search "[problem]" → article → feature page → pricing → sign-up → first screen of the product.

A path in a committee sale:

> Referral link → product page → customer story from my industry → security page → contact sales → thank-you with a time booked.

Then check that each path starts where visitors really arrive, not at the home by default; that no page on it lacks a visible step to the next; and that each offered path is reachable from the home in one step and labeled for what it is: "Start free trial", "Watch the 3-minute tour", "Talk to sales", "Read the guide" (C4). The end of each path is an event to measure (`measure.md`).

## 5. Never stuck

*Checks: C3, C4, C11, C13.*

A visitor is stuck when a page ends, when the next step does not suit them, or when the step they need is somewhere they cannot see. The remedies:

- **Every page hands over (C3).** The list of pages that tend to end in nothing is the same on every site: articles, customer stories, docs pages, thank-you pages, and the not-found page. Each ends with the step that suits its reader (see `education.md` and `conversion.md`).
- **The step fits the reader.** A reader at the end of a how-to guide is offered the feature it described or a trial. A reader at the end of a customer story is offered the product page for that job, or a time to talk. A step that does not suit is as bad as none: "Book a demo" after a glossary entry.
- **The paths are open at the top (C4).** From the home, each path the site offers is one step away, and the label says what it is. A visitor who wants to read and finds only "Book a demo" is stuck.
- **A campaign promise is kept (C11).** The page after the ad is not the home.
- **The customer is not lost among prospects (C13).** Sign-in, docs, and support are one step from every page, and they do not compete with the main action. See `structure.md`.
- **Leading is not trapping.** A page with no header, a form that hides the exit, and a pop-up that will not close are the opposite of this section. The visitor can always go somewhere else.

## 6. The page catalogue

*Checks: C1, C3.*

Choose the pages the paths need. A small site has eight or ten of these. A platform has all of them. Each page has one question (C1) and one next step (C3). Write both in the spec before the page is designed.

| Page | The question it answers | It must show and prove | It hands over to |
|---|---|---|---|
| **Home** | What is this, is it for me, and where do I go? | The promise, the product working, one proof, the leading path | The product page, pricing, or the path the visitor chose |
| **Product or platform** | What does it do and how? | The job done, step by step, with real screens | Pricing, a tour, a trial, or a feature page |
| **Feature** | How does it do this one job? | That job done, with the result | The product page, pricing, a story that used it |
| **Solution by use case** | Can it do my job? | The job, and what is different for this use | The product page for the steps, a story, the trial |
| **Solution by industry, role, or size** | Is it made for someone like me? | What differs for this audience, proof from this audience (H5) | A story from the same audience, pricing, talk |
| **Pricing** | What will it take? | Each price with unit, period, currency, tax; limits; what ends a trial (group E) | The plan's own sign-up, or talk to sales |
| **Demo request** | Can I see it with a person? | What the session covers, how long, who it is with; a time picked in the form | A thank-you with the time booked and something to do now |
| **Contact sales** | Can I ask someone? | Who answers, how fast, what to include | A thank-you; a number or a calendar |
| **Sign-up or trial** | Can I start now? | What the account needs, what it costs, what comes next | The first screen of the product, with the plan kept |
| **Customer story** | Did it work for someone like me? | The customer and the outcome first, a number with its source (H2, H4) | The feature or product it used, a trial, talk |
| **Customers hub** | Who uses it? | Stories sorted by industry, size, and job; logos with permission (H1) | A story, or the product |
| **Comparison and alternatives** | Why this over the one I know? | Differentiators aimed at that product's gap, accurate and dated (H3) | A trial, pricing, a migration guide |
| **Integrations** | Does it work with what I use? | What each connects and does (D7) | The integration's own page, docs, the trial |
| **Security and trust** | Can I let it near our data? | Certifications, data location, subprocessors, how to report a problem (H6) | Contact sales, the privacy policy, the questionnaire |
| **Resources hub** | Where do I learn about this? | Topics by job and stage (I1) | A topic hub or an article |
| **Docs** | How do I do it? | Open, searchable, dated pages (I2, I4) | The next doc, the product, support |
| **Blog or article** | What should I know about this? | One answer, a date, an author, a next step (I2, I3) | A guide, a feature, a trial |
| **Events and webinars** | When, and is it worth it? | Date, time zone, length, recording (I7) | Registration, then the recording |
| **About** | Who are you? | The company, the people, the identity (H7) | Customers, careers, contact |
| **Careers** | Would I work here? | What the work is, how hiring goes | The open roles |
| **Press** | What can I quote? | Facts, logos, a contact | The product, the story |
| **Changelog** | What is new? | Dated changes, each linked to its docs (I6) | The docs, the feature, the trial |
| **Contact** | How do I reach a person? | The right channel for each need, and who answers | The channel itself |
| **Legal** | What are the terms? | The text, dated, in plain words | The related policy, contact |
| **Thank-you** | What happens now? | What happens, who acts, by when (F3) | Something to do at once |
| **Not found** | Where did it go? | Says so, with search and the main sections (B7) | Search, the home, contact |

Not every site needs every row. A site with one buyer and one product needs no solutions pages, no events, no press page. Draw only the pages the paths use, and give a page that nobody can name a question for no place at all.

## 7. The home page

*Checks: C2, C5, C8, C14, C15, D8.*

The home is for the visitor who knows only the name: who is this, is it for me, where do I go. It is also the page that carries the others. It is not a summary of the whole site.

**The first screen (C2)** says what the product is, who it is for, and what it changes for them, with the next step beside it. A pattern that works:

| Part | Holds |
|---|---|
| Headline | The outcome or the job, in the buyer's words |
| Line below | The product and the buyer it is for |
| Primary action | The leading path, labeled for what it does |
| Secondary action | The next path, looking secondary (C5). Where the product can be shown live, "See a sample account" (D8). |
| Terms | One line under the buttons: "14-day free trial · from $49/month · $0 today · card required" (C14). The full terms stay on pricing. |
| Product | The product working, not a decorative image (D2), with fictional data (D9) |

Test it by showing it to someone outside the company for five seconds. Can they say what it is, who it is for, and what to click?

**When the decision is a booking (C15),** the first screen shows the next real open times, each one step from booking, in place of a "Book a call" button. On a phone they come straight after the line below the headline, before any proof. The button is the fallback while no time is open.

**Sections after it follow the visitor's questions (C8).** Start from this order and remove what the product does not need:

1. What it is, and the product at work.
2. Is it for me: the jobs it does, or the audiences, named in their words.
3. How it works, in a few steps, with real screens.
4. Can I trust it: customers and numbers, each with its source, and the security basis where buyers are businesses.
5. What it takes: the price, the time to start, or where to find them.
6. What next: the leading action again, and the other paths.

Each section links to the page that answers the question in full. The home says less so that the pages below can say more (section 10).

**Do not put on the home** the site map in prose, a section for every product feature, three kinds of customer logo, a list of awards, or news. Each of those answers a question few visitors ask first. A known brand speaking to people who already know it can lead with the news, and the test is still the visitor who does not.

## 8. The product page

*Checks: C2, C7, D2, D5.*

The product page answers "what does it do and how?" It is the page the home and most searches send people to, so it carries the same first-screen duty as the home (C2).

A structure to start from:

1. **First screen.** The product, the buyer, the change. The product working.
2. **The jobs.** One section for each main job the product does, with a screen, in the order a buyer would do them (D5). Group by what is done, never by module names (D6).
3. **Proof.** A number or a named customer beside each claim (C7).
4. **Fit.** Where the product works with others, with a link to the integrations page. Who it is not for, where saying so saves both sides time.
5. **What it takes.** Price, setup time, and the next step.
6. **Next.** The primary action, and the paths beside it.

For a platform with several products, draw one page per product and one overview that tells the visitor which to read first. The overview says how the products differ and who buys each. It does not list every feature of each.

Choose the structure for the product. A product with one job gets one long section. A product with many jobs gets a short page of jobs, each linking to its feature page. A product bought by a committee gets a page with a section for each role, or a page for each.

## 9. Audience pages

*Check: C10.*

A page for a role, an industry, or a company size is a promise that the answer is different for them. Make one only where it is true.

Ask, for each candidate audience:

- What does this audience do with the product that others do not?
- What do they need that the product page does not say: a feature, an integration, a certification, a price?
- Who has proof for this audience?

If every answer is "the same", there is no page. A page that repeats the product page with the noun changed competes with it in search, and tells the visitor nothing.

Where the answers differ, the page says what is different, near the top, and it carries proof from the same audience (H5). It is a way into the product for that visitor, and it hands over to the same pricing and the same trial as everyone else. A site with a committee sale needs these pages. A site where one person decides in minutes does not.

## 10. One question per page, and saying less

*Checks: C1, C9, C12.*

Write the question each page answers (C1). Then, for each section, name the question it answers. It is either the page's question, or one the visitor asks on the way to it. A section that answers another question has its own page.

Ways pages grow past their question:

- **A second page inside the first.** A product page that holds the pricing, the security story, and the comparison. Move each, and link.
- **Repeats.** The hero says it, the first section says it, the closing band says it again. Say it once, where the visitor first needs it (C9).
- **Paragraphs that change nothing.** If a visitor reads it and decides nothing differently, cut it (C9).
- **A selector with something in the way (C12).** Tabs, a toggle, or a filter should sit directly above the content they change. A heading, a paragraph, or a banner between them makes visitors think the control belongs to something else.

Saying less is the work. Each fact appears on one page and is linked from the others, and that holds for prices, limits, and customer numbers (M7). A long page is fine when every section answers the next question a visitor in that state asks.

## 11. Campaign landing pages

*Checks: C11, P2.*

A visitor who clicks an ad or an email has been promised something. The page continues the promise (C11): the same offer, the same words, the same next step. A visitor who clicked "Free audit" and lands on the home page must find the audit.

- **Write the page from the promise.** Take the ad's words for the headline. If the offer ends or changes, the page and the ad change together.
- **One action, the one promised.** The page has the header and footer of the site, so nobody is trapped (C3), and one primary action (C5).
- **Draw it as a path.** The ad, the page, the form, the thank-you. Each step keeps the words of the one before.
- **Keep variants out of search (P2).** A campaign variant carries `noindex` and is absent from the sitemap. The campaign's main page is linked from the site (B3).
- **Follow every live link before launch, and again at intervals.** Ads outlive pages. A link to a removed page loses the money spent on the click.

## 12. Parity table for a redesign

*Screen review step 8 in `checks.md`.*

A redesign loses pages, claims, and links in silence. Before any page is designed, list everything the old site has, and decide for each. A removal is a decision someone made, never a side effect.

| Old page or section | Claim or call to action it holds | Search traffic it earns | Kept, moved, or removed | New address and redirect | Who decided |
|---|---|---|---|---|---|
| [page or section] | [the claim, the button, the form] | [visits, from the analytics] | [kept, moved, or removed] | [address, and the status of the redirect] | [name] |

Fill it for every page, every section of the main pages, every claim, and every call to action. Then:

- A **moved** page has a permanent redirect to its nearest replacement (B6).
- A **removed** page with search traffic or inbound links has a reason written down, and a redirect to the nearest page, or a not-found page that helps (B7).
- A **removed** claim is checked with its owner. A claim that sales still makes should not vanish from the site.
- After launch, crawl the old addresses and read each answer.

A site that passes every check and has lost the pages that earned its search traffic did not pass.
