# Search engines and agents

A guide to the two readers of an app that are not people at a screen: a search engine that crawls whatever it can reach, and an agent that operates the app for a signed-in user.

The rules are in `checks.md`, group P, and are cited by ID here. This file explains them and offers ways to meet them.

An app is not a website. Most of it must stay out of search, and the few public pages at its edge need only the basics. Getting a public site found (content, structured data, sitemaps, local search) is other work: name the specialist skill for it and stop there.

## 1. Draw the line first

List every page that opens without signing in. Everything else is private. Write both lists in the spec, and for each public page decide whether search may index it.

| Page | Usual answer |
|---|---|
| Any page behind sign-in | Private. Kept out of search. |
| Sign-in, sign-up, password reset | Public. Not indexed, or indexed as one plain page. |
| A page reached by a personal link: an invoice to pay, a booking to change, an invitation | Public by link, never indexed. The link is a credential. |
| A page meant to be found: a public booking page, a public profile, a status page, published help | Public and indexed |
| Not found, no access, signed out | Never indexed |

## 2. Keep private pages out of search

*Checks: P1, A5.*

- Send `X-Robots-Tag: noindex` on every route behind sign-in, or put `<meta name="robots" content="noindex">` in the app shell. A header covers responses that are not pages.
- A sign-in wall is not enough. A page that renders its shell before the session check can be crawled and its title indexed.
- `robots.txt` asks crawlers not to fetch. It does not remove a page from results, and it publishes the paths it lists. Use `noindex`, and never list private paths in `robots.txt` or a sitemap.
- A personal link gets `noindex`, a token that cannot be guessed, an end date, and a preview that names the product only. Say in the spec what the holder of the link can see and do.
- No record data in a title, description, or preview of a page a crawler or a chat app can fetch without signing in.

## 3. The public edge

*Checks: P2, P3.*

For each public page that may be indexed:

- Its own title and a one-sentence description, in the words a person would search for.
- A canonical address, so filters and tracking parameters do not make copies.
- A preview for chat and social apps: the product name, a title, an image.
- Real text in the first response for what the page is about. A crawler and an assistant read the page without running much script.
- One `h1`, headings in order, and links that are links.

That is the floor. For rankings, rich results, structured data, sitemaps, and being cited by AI answers, hand over to an SEO skill by name. Two newer conventions are options, not checks, because few readers honour them yet: a plain-text `llms.txt` at the root that points assistants at the public pages worth reading, and declaring the app's actions as tools an in-browser agent can call.

## 4. An app an agent can operate

*Checks: P4, P5, P6, and O2, O4, B3, B5, N5.*

An agent working for a signed-in user reads what a screen reader reads: roles, names, values, states, and addresses. An app that is properly accessible is most of the way there. What remains:

- **Native controls first.** A `button`, an `a` with an address, an `input`, a `select`. A custom control carries its role, name, value, and state. Nothing essential is drawn on a canvas.
- **The name matches the words on screen.** A button that reads "Send invoice" is named "Send invoice", not "submit-btn-2". Voice control and agents find a control by its visible words.
- **Fields say what they hold.** The right `type` (`email`, `tel`, `url`, `number`, `date`), an `autocomplete` token on anything personal (`name`, `email`, `tel`, `street-address`, `postal-code`, `country`, `current-password`, `one-time-code`), and `inputmode` where the keyboard should change. Browsers, password managers, and agents all fill from these.
- **State is in the page as text.** Selected, expanded, busy, disabled, current page (`aria-current`), sort order. Not only a color or a position.
- **The result of an action is text in the page.** "Invoice sent to dana@example.com" stays readable long enough to be read, and is announced. A toast that vanishes in two seconds leaves an agent, and a person who looked away, not knowing whether it worked.
- **Every state has an address** (B3), so an agent can be sent straight to the record and can report where it ended.
- **No traps.** Nothing needed sits behind hover, drag, a timed message, or an image of text. A date can be typed as well as picked.

## 5. An agent meets the same safeguards

*Checks: P6, K2, K4, L4.*

- An agent acts within the permissions of the person it works for, decided by the server.
- A commitment keeps its review step whoever is clicking. There is no faster path for automation, and no way to pre-approve a payment, a send, or a delete from a link or a parameter.
- The review step states the effect in text, so an agent can read it back to its user before going on.
- What an agent did is in the history under its own mark and the name of the person it acted for. See `trust.md`, section 11.
- Text that came from outside (a customer's note, an imported record, an email body) is shown as content and marked as such. It is never placed where it reads as an instruction from the product.
