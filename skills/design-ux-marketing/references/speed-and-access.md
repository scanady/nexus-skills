# Speed, small screens, access, and the shared parts

A guide to making a marketing site arrive fast, read without script, hold together on a phone, work for everyone, and stay built from the same parts.

The rules are in `checks.md`, groups L, M, N, and O, and are cited by ID here. This file explains them and offers ways to meet them. It is about mechanics, not style: the look comes from the project's visual system.

## Contents

1. [A speed budget](#1-a-speed-budget)
2. [Text without script](#2-text-without-script)
3. [Third parties](#3-third-parties)
4. [Images and video](#4-images-and-video)
5. [The shared parts and tokens](#5-the-shared-parts-and-tokens)
6. [Small screens](#6-small-screens)
7. [Access](#7-access)
8. [Traps that marketing sites fall into](#8-traps-that-marketing-sites-fall-into)

## 1. A speed budget

*Checks: L1, L5.*

A visitor from a search result or an ad leaves a slow page before it paints. Most of them are on a phone, on a connection that is not the office's. Speed is part of the first impression, and it is cheaper to hold than to win back.

- **Set the budget in L1 and fail the build on it.** A budget that is only reported is not kept.
- **Measure in the field, not only on a laptop.** Lab tools show what to fix. Field data shows what visitors got. Run the probe's `vitals` as a first reading, and the project's real-user data for the verdict.
- **Test the page type, not the home.** Pricing, a long product page, and an article each break differently. A heavy home hides a light pricing page and the reverse.
- **Test with a mid-range phone and a throttled connection.** A fast desktop is the one device nobody needs a budget for.
- **Know what moves each number.** Largest paint is the hero image or headline: serve it first and small. Layout shift is images without dimensions, late banners, and fonts that swap. Interaction delay is script: the consent banner, the chat widget, the tag manager.
- **Put the budget in the release:** a page that goes over it is a bug, not a note.

## 2. Text without script

*Checks: L2, P3, E1.*

The words, prices, and calls to action are in the first response and work with script off. Script then adds to the page. It does not hold it up.

- **Server-render or pre-render the text.** Headlines, body, plan names, prices, and limits come in the HTML.
- **A control that needs script says so and has a fallback.** A price toggle reads as a list of both prices without script. A form posts without script, or says plainly that it needs it.
- **Progressive enhancement:** build the working page first. Add the tabs, the calculator, and the animation on top.
- **Prices and plans are never drawn into a canvas, an image, or a widget** that loads after the page. A buyer, a crawler, and an assistant read the same text.
- **Test:** disable script and load pricing, a product page, and the demo form. Read the plans and prices. Press the main button.

## 3. Third parties

*Checks: L3, L5.*

Each analytics, chat, tag, testing, and advertising script is a risk to speed, to privacy, and to the main path.

- **Give each script an owner, a reason, and a line in a written budget (L5).** A script with no owner is deleted. Each release re-checks the list.
- **The main path survives their failure (L3).** Block each third party in turn and use the site. The demo form, the trial button, and the pricing page still work. A form that waits for an analytics callback before it submits is the usual fault.
- **Load them after the first screen,** and after consent where consent is needed (K1).
- **A tag manager is a doorway.** Whoever can publish there can add a script to every page. Limit who can, and review what it holds.
- **Chat and scheduling widgets load on demand** where they can: when the visitor opens them, or when the page is idle. A widget that loads at once costs every visitor, whether they chat or not.
- **Fonts and embeds are third parties too.** Self-host where you can. Give an embedded video a still image that loads it on click.

## 4. Images and video

*Checks: L4, D1, D3, O4.*

- **Every image has its width and height,** so the page does not jump when it loads.
- **Serve the size shown,** in a modern format, with a size set for each width of screen.
- **The first-screen image loads first.** It is not lazy. Everything below it loads when needed.
- **The product screens are readable at the size shown.** A screenshot reduced to a thumbnail proves nothing (D1). Crop to the part that matters.
- **Video:** a still image first, the length stated, no sound by itself (D3), captions (O7), and a text summary beside it. Do not load the player until it is wanted.
- **No text in images.** Text in an image cannot be read by a screen reader, resized, translated, or indexed (P3).

## 5. The shared parts and tokens

*Checks: M1 to M7.*

A marketing site grows by many hands and across tools: the pages, the docs, the blog, the help center, the status page. Without shared parts it fragments, and a visitor feels it as a different company on every click.

- **One header, one footer, one navigation (M1)** across the marketing pages, docs, blog, and help center, even where the tools differ. If the tools cannot share the markup, share the design and the links, and check each section's header against the others.
- **One of each part (M2):** a call to action, a card, a form, and one way to show a price. A pricing card on the pricing page and another in an email's landing page are one component.
- **Every value is a token named for its meaning (M3):** `action`, `surface-raised`, `text-muted`, not `blue-500`. A component holds no raw color or size.
- **Few sizes (M4).** If the probe's `system` shows more type sizes or radii than the system lists, one was added by hand.
- **The accent is kept for the action (M5).** A page where everything is accent has no primary action.
- **One complete theme (M6).** A dark theme is designed as a theme, with every page and every image checked in it. The page declares `color-scheme`.
- **Dated facts live on one page and are linked (M7).** A price, a limit, a version, a customer count, or a certification is stated once, with an owner. Other pages link to it. See `measure.md`.
- **A campaign page may depart for a reason,** and keeps the header, the footer, and the honest defaults.

## 6. Small screens

*Checks: N1 to N6.*

Most first visits are on a phone, and a link shared in chat opens on one. Design the phone page as the page, not as a shrunk desktop.

- **Build at 390 px first,** then widen. Test the layout at the widths in the screen review.
- **No sideways scroll (N1).** The probe's `scrolling.cause` names the element that causes it. A wide table, an image, or a fixed-width embed are the usual causes.
- **The primary action is in the first screen and again at the end (N2).** A bar that stays on screen is fine while it covers nothing. Check it over the form, the cookie banner, and the chat button.
- **A plan comparison needs a phone layout (N3).** Stack the plans, or let the visitor pick a plan to compare against, and keep the plan names in view as the page scrolls. A seven-column table that scrolls sideways hides the plan names.
- **Targets are sized for a thumb (N4),** with space between. Footer links and a cookie banner's choices are the usual misses.
- **Nothing depends on hover (N5).** A mega menu, a tooltip on a price, or a card that reveals its button on hover has a touch and keyboard route.
- **The phone menu holds all of it (N6):** the full navigation, sign-in, and the primary action. A phone menu that drops the pricing link, or sign-in, is a fault.
- **Fields ask for the right keyboard** and carry autofill hints (F6). Text in fields is large enough that the phone does not zoom in.
- **A phone can book too.** If the visitor can book a demo on a desktop, they can book it on a phone.

## 7. Access

*Checks: O1 to O10.*

A buyer who cannot use the form with a keyboard, or read the text over the video, never becomes a customer. Access is also the same work as machine readability: names, structure, and states serve both (see `machines.md`).

| Area | What to do | Checks |
|---|---|---|
| Contrast | Test each text and background pair, in each theme, and over images | O1 |
| Keyboard | Tab through the whole page. The order follows the layout. Menus, tabs, accordions, and dialogs work with keys. | O2, B5 |
| Focus | A visible ring on every control, and never under a sticky element | O3 |
| Names | Every button, link, and field has a name. A meaningful image has a text alternative. A decorative one has an empty one. | O4 |
| Color | Never the only signal | O5 |
| Zoom | Layout holds at 200 percent | O6 |
| Media | Captions, transcripts, and a pause control | O7, O8 |
| Structure | One page heading, headings in order, landmarks, a skip link | O9 |
| Forms | Errors and results announced | O10, F2 |

The probe's `structure`, `controls`, and `media` read much of this. An automated scanner finds some of the rest. Keyboard and screen reader use, and the look at 200 percent, are done by a person.

## 8. Traps that marketing sites fall into

*Checks: O1, O3, O5, O7, O8, N5.*

Marketing pages use patterns that product pages do not. Each is a common source of a Must failing.

- **Text over an image or video (O1).** The contrast is measured against the worst part of the picture, not the average. Put the text on a solid or a scrim, or keep it out of the image. Check at every width: the picture crops, and the text moves onto a different part of it.
- **Autoplay and carousels (O8).** A hero video that plays by itself, a logo marquee, or a rotating testimonial moves without being asked. It needs a pause control, and it stops when the device asks for less motion. The simplest answer is a still hero and a list of logos. Visitors rarely see past the first slide of a carousel anyway.
- **Captions and transcripts (O7).** A product video with speech has captions that are checked, not only auto-generated. A podcast has a transcript. A silent demo video needs a text summary beside it (D3).
- **Focus under what sticks (O3).** A sticky header, a chat button, or a cookie banner covers the element the keyboard has reached. The page then looks stuck. Tab through each page with every sticky element on screen, and check the focused control stays in view.
- **Color-only plan signals (O5).** A "recommended" plan marked only by a color, a green tick against a red cross in a comparison table, or a status shown only as a dot. Pair each with a word or a shape: "Recommended", "Included" and "Not included".
- **Hover menus and tooltips (N5, B5).** A mega menu that opens on hover and has no click or key route shuts out touch and keyboard.
- **Icon-only buttons.** A chat bubble, a menu icon, and a social icon with no name (O4). The probe reads them from `controls.withoutAName`.
- **Pop-ups (K6).** A newsletter pop-up that traps focus and has no visible close is both an access fault and an honesty fault.
- **Cookie banners.** The banner is the first thing a keyboard and screen reader meet. It is in the tab order, its choices are named, and it does not cover the page (K1, O3).
- **A form that clears on error (F2).** Errors beside each field, named and announced (O10), with the typed text kept.
