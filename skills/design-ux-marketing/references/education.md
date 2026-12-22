# Education: content that teaches

A guide to every page whose job is to teach: the resources hub, topic hubs, articles and guides, docs, the changelog, events and webinars, and the reports some sites offer in exchange for an address.

The rules are in `checks.md`, groups I and F, and are cited by ID here. This file explains them and offers ways to meet them. It gives patterns and reasons. Choose among them for the product in front of you.

## Contents

1. [What teaching is for](#1-what-teaching-is-for)
2. [Organising by job and stage](#2-organising-by-job-and-stage)
3. [Articles that end in a next step](#3-articles-that-end-in-a-next-step)
4. [Dates and versions](#4-dates-and-versions)
5. [Open docs](#5-open-docs)
6. [Defining terms](#6-defining-terms)
7. [The changelog](#7-the-changelog)
8. [Events and webinars](#8-events-and-webinars)
9. [Gating, and when a report is worth a form](#9-gating-and-when-a-report-is-worth-a-form)
10. [How education feeds the paths](#10-how-education-feeds-the-paths)
11. [Ownership and review dates](#11-ownership-and-review-dates)

## 1. What teaching is for

Education serves three visitors, and each reads for a different reason.

| Visitor | Reads | To decide |
|---|---|---|
| **Has the problem, not the product** | How others solve it, what the options are | Whether a product like this is what they need |
| **Is comparing** | How it works, how it fits, what goes wrong | Which one, and whether it will work for them |
| **Is a customer** | How to do a task, what changed | Nothing: they want to get on with their work |

The first is the "read" path in `paths-and-pages.md`. The second is evaluating. The third uses the docs and the changelog, and is lost if they cannot be found (C13). Know which a page is for before it is written. Education is also where search and assistants meet the site: a buyer asks a question in their own words, and the page that answers it plainly is the page they arrive on (P8). Each article is a front door and works as one (`paths-and-pages.md`, section 3).

## 2. Organising by job and stage

*Check: I1.*

Learning content is organised by the reader's job and stage, with a hub page for each topic, never only by format or date (I1). A blog sorted by date and a library sorted by "ebook, webinar, video" put the sorting work on the reader. The reader came with a job and a question.

**Job.** The thing the reader is trying to get done, in their words: "run a hiring process", "close the books each month", "move off spreadsheets". Take the jobs from the product's jobs (D5), from what sales and support hear, and from the search queries that already bring visitors.

**Stage.** Where the reader is in their own progress:

| Stage | The reader asks | The content that serves |
|---|---|---|
| **Learning the problem** | What is going on, and what are the options? | Explainers, guides, definitions |
| **Choosing** | Which approach, and which tool? | Comparisons, checklists, buyer's guides, stories |
| **Starting** | How do I set it up? | Setup guides, migration guides, templates |
| **Getting good** | How do I do this better? | How-tos, patterns, advanced guides |

A hub for each topic shows the stages in order, with the pages for each, and a short plain introduction to the topic, so that it can be understood without following its links. A hub is more than a tag archive. A resources hub lists the topics first, one for each job with a line on what the visitor will learn. Formats are a filter after that, and a date-sorted list as the whole page is a blog, not a hub. A small site has no hub and a few well-linked articles (`fit.md`). Add one when a topic has enough pieces that a visitor would miss the others.

## 3. Articles that end in a next step

*Checks: I3, C3.*

Each article ends with the next step for its reader (I3). An article is where a first visit often lands, and one that ends in nothing sends the visitor back to the search results (C3).

The next step is the one that suits the reader. Pick by what the article was about:

| The article was | It ends with |
|---|---|
| A how-to guide | The feature that does it, or a trial that lets the reader do it now |
| An explainer on a problem | The next article in the topic, or the product page for the job |
| A comparison or a buyer's guide | Pricing, or a trial, or a conversation |
| A customer story | The product page for that job, and a time to talk |
| A doc page | The next doc in the task, or the product |

- **One step, plainly offered,** with an action that names where it goes (J4). A row of six links is a decision made for nobody.
- **Beside the reading, not over it.** An in-line note part-way through, where the article reaches the point the product helps. A pop-up that covers the text at arrival fails K6, and one that follows the reader down the page covers the content. Say it once, where it is relevant.
- **Related reading is chosen,** by topic and stage, not by date. The list "recent posts" is the lazy version and tells the reader nothing.
- **The article's author or owner is shown,** and a way to ask a question, where that suits (H7).

## 4. Dates and versions

*Checks: I2, J7, M7.*

Each article and doc shows when it was last updated, and which version of the product it covers where that matters (I2). A reader deciding whether to trust a how-to asks whether it is still right. A date is how they answer.

- **Show the last update,** and the first publication where the age is part of the story. An article that has been revised should not look as if it was written today, and one that is current should not look old.
- **The date has the year (J7).** "12 March 2026" or "March 12, 2026", never "12/03/26".
- **A version, where it matters.** A doc for a product with versions states which one it covers, and links to the page for the others. A how-to that depends on a screen the product has since changed says what version it was for.
- **Do not bump a date without a change.** Move it when someone has read the page and judged it right, so it shows which pages have been checked.
- **Old pages are updated, marked for their version, or redirected to their replacement (B6).** Deleting one loses its traffic. Dates go in the structured data too (P5), so a result and an assistant quote the right one.

## 5. Open docs

*Checks: I4, F8, P3.*

Docs are public and indexable, with search, unless there is a stated reason (I4). Docs are teaching, and teaching is open (F8). They are also what a buyer's technical evaluator reads to decide whether to recommend the product, and what a search engine and an assistant read to answer a question about it.

- **Public, without a login.** A doc behind a sign-in cannot be found, cannot be linked, and cannot be read by the evaluator before the trial.
- **Indexable,** with each page its own title and canonical address (P4), in the first response as text (P3).
- **With search,** across the docs, and ideally across the site (B8, `structure.md`).
- **In the same frame as the marketing site (M1).** A header with the primary action and "Sign in", so the docs lead to a decision (C3), and a footer with the site's index.
- **Each page ends in a next step (I3):** the next task, the reference, support, or the product.

A **stated reason** to depart is real: content that is licensed or sensitive, or docs only customers hold. Write it in the spec. "We have not got to it" is not a reason. An API reference is a docs page like the others: open, dated, versioned, with examples that run.

## 6. Defining terms

*Checks: I5, J1.*

Each category or product term is defined in plain words where it first appears (I5). A visitor who meets an unfamiliar category word cold, on a page they were sent, will either guess or leave.

- **Define in the sentence,** not behind a hover: "[Term] is [what it is, in plain words]." A hover tooltip is missed by touch, and often by a keyboard or an assistant that reads the text. The exception is a row in a comparison table, which has no room for a sentence (`pricing.md`, section 5).
- **Define it once, then use it.** The first appearance on the page carries the definition. A later use does not need it.
- **Link to a glossary entry** where the term has a page, for the reader who wants more. The entry is its own page, with a definition that stands alone, an example, and the next step.
- **Prefer the buyer's word (J1).** Where the company's term and the buyer's word differ, lead with the buyer's, and introduce the company's once.

A glossary of terms nobody searches for is padding. Write an entry where visitors look the term up, and where the product has a name for it.

## 7. The changelog

*Check: I6.*

What is new in the product is published, dated, and links to the docs for each change (I6). It is the page where a customer learns what to try, a prospect sees that the product is alive, and an evaluator sees how fast it moves.

- **Newest first,** each entry with a date that includes the year (J7).
- **Each entry says what changed for the user,** in the user's words, and links to the docs for it. "Invoices can now be sent in the customer's language" beats "i18n for the invoicing module".
- **Say what it takes.** A change that needs action from the customer says so at the top.
- **Group the small things,** so a fix does not look like a launch. A short list under "Fixes" is enough.
- **Link it** from the footer under Resources, and from the product's own help (C13). It is open: a changelog behind a login hides the proof that the product moves.

The changelog is the product team's page. Agree who writes the entries, and who checks them against the docs (section 11).

## 8. Events and webinars

*Check: I7.*

An event or webinar page states the date, time zone, length, and where the recording will be (I7). A visitor deciding whether to give an hour needs those four facts, and one missing is a reason not to register.

| The page says | Because the visitor wonders |
|---|---|
| What it covers, and who it is for | Is this for me? |
| Who is speaking, with their role | Is it worth my time? |
| Date, time in a named time zone (and in the visitor's, where it can be shown) | When do I need to be there? |
| How long it runs | Can I fit it in? |
| Where the recording will be, and when | Can I miss it? |
| What registration asks, and what is sent | What will it take? (F5) |

- **The registration form asks what the event needs** (F5), and says before it is sent what happens next: the link, the reminder, the recording (F3).
- **Afterwards, the page stays.** It becomes the recording, with the slides, a summary in text, and the captions (O7). A page that disappears after the event loses the traffic and the proof that the company teaches.
- **A past event is marked as past,** with the recording first. A visitor who registers for an event that has happened has been misled.

## 9. Gating, and when a report is worth a form

*Checks: F8, F5.*

Content that teaches (guides, docs, prices, comparisons) is open (F8). A form stands only in front of an asset worth the exchange, and says what it is first.

**Why open.** A gated guide is not read by search engines or assistants, so it brings no one. It is not forwarded by the colleagues who would have forwarded it. It collects addresses from people who wanted the page, not the product. Principle 7 states the cost: each field costs completions, and an address given for a PDF is not a lead.

**What may be gated.** A report that took original research, a benchmark built from data the company holds, a template or a tool a person will use again, or a recording of a paid-for event. Test it by asking: would the visitor, knowing what it is, trade their address for it? Would a competitor pay for it?

When a form stands in front of an asset:

- **Say what it is first,** on an open page: what it contains, its length, who it is for, and a summary or an extract that is real. The visitor decides with what they see.
- **Ask what the next step needs (F5).** For a report, an email, and a name where they are used. A form of eight fields in front of a checklist is a toll.
- **Declare the fields (F6),** accept a personal address unless the form says why not (F7), and ask for consent to marketing apart from the request (F4).
- **Deliver at once,** on the thank-you page, with a link that works, and by email (F3). Offer something to do next.
- **Do not make the asset the only home of its facts.** A figure from the report that supports a claim is on an open page with its source (H2).

If a report is not worth a form, open it. The address list is shorter, and the reach is wider.

## 10. How education feeds the paths

*Checks: C3, C4, C8.*

Education is the "read" path in `paths-and-pages.md`. A reader reaches a decision by reading, and the site's job is to lead them there without hijacking them on the way.

- **Teach first.** The article answers the question it was found for. A reader who finds a sales pitch where the answer should be does not come back.
- **Lead where it fits.** The product appears where it helps with the point being made, and the step at the end suits the reader (section 3). A reader of an explainer is not ready for "Book a demo", and a reader of a migration guide is.
- **Do not interrupt.** No overlay on arrival (K6), no sticky banner that covers the text on a phone (N2), no chat that opens by itself.
- **Link into the decision pages** by name: the feature, the pricing, the story, the trial. A link that names where it goes (J4) is both a better step and a better signal to a search engine.
- **Answer the questions buyers ask an assistant (P8)** in plain sentences, on a page that can be indexed: what it is, who it is for, what it costs, how it compares, how data is handled. Teaching content is where many of those answers sit.

Measure education by what it leads to, not by visits alone: the reader who reached pricing, the trial that began on an article, the demo that mentions a guide (`measure.md`).

## 11. Ownership and review dates

*Checks: M7, I2.*

A site that teaches has more pages that can go stale than any other part. Each page, or each collection, needs an owner and a date by which it is read again.

- **Every collection has an owner:** the docs, the blog, the guides, the glossary, the changelog, the events. A name, not a team alias, with a deputy.
- **Each dated fact is stated on one page and linked from the others (M7).** A limit, a price, a version, a count. A page that copies it will be wrong the day it changes.
- **A review date for each page,** held in the content system, not shown to readers. The owner reads the page, fixes what moved, and moves the shown date only if something changed (section 4).
- **A trigger as well as a calendar.** A release, a price change, or a redesign sends the pages that mention it to their owners.
- **Pages with no owner and no traffic are retired,** with a redirect to the nearest page (B6). Pages with traffic and no owner are given one.

By fit, a small site has one owner for all of it, a product site has one for each section, and a platform has one for each collection, with review dates (`fit.md`).
