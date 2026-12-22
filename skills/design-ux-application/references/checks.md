# Checks: the design validations

Every statement here can be verified on a screen, in the code, or by a tool. Use them three ways:

- **When designing,** as the floor and the defaults. Take them as given, and spend the design effort elsewhere.
- **When reviewing,** as the list to check. Report the ones that fail.
- **When improving,** as the order of work: fix failed Musts first.

## Levels

| Level | Meaning | When it is not met |
|---|---|---|
| **Must** | Holds in every app. Breaking it loses work, shuts people out, or misleads them. There are 31. | A finding of P0 or P1. No departure without the owner's decision. |
| **Default** | The right answer unless the product gives a reason. | Fine, if the spec records the departure and its reason. Otherwise a finding of P2. |

Anything not listed is **judgement**: layout, composition, which pattern serves a job, how the product expresses itself. That is the designer's contribution. The guides offer patterns for it. They do not decide it.

**A rule is stated here and nowhere else.** The guides explain why a check exists and how to meet it, and cite it by ID. When a guide and a check disagree, the check is right and the guide needs fixing.

A check applies only where its subject exists. An app with no figures skips group M.

**Verify** says how: `Probe` (a value from `scripts/page-probe.js`), `Use` (do it in the running app), `Look`, `Code`, or `Tool` (an automated checker).

## A. Identity and the browser tab

| ID | Check | Level | Verify |
|---|---|---|---|
| A1 | The tab title names the specific item first, then the section, then the product, and changes on every route | Default | Probe `identity.title`, on three routes |
| A2 | A favicon that reads at 16 px on light and dark tabs, with a touch icon and a manifest | Default | Probe `identity.icons` |
| A3 | `lang` is set, zoom is not blocked, `color-scheme` and `theme-color` are declared | Default | Probe `identity` |
| A4 | A non-production environment is visibly marked | Default | Look |
| A5 | A shared link to a logged-in page previews no record data | Must | Code |

## B. Navigation and addresses

| ID | Check | Level | Verify |
|---|---|---|---|
| B1 | Primary navigation is in one place, and the active item is marked | Default | Look |
| B2 | A core screen is within three levels of the top, with two levels of navigation at most | Default | Use |
| B3 | Every record, view, filter state, tab, and open panel has an address that reopens it | Default | Use: copy the address into a new tab |
| B4 | Back returns to the previous screen with its scroll position and filters | Default | Use |
| B5 | Navigation is a real link (opens in a new tab, can be copied). An action is a button. | Default | Probe `controls.mouseOnly`, Code |
| B6 | Each role lands on the view that matches its job | Default | Use, with two roles |
| B7 | Search is reachable by one key and finds every kind of record | Default | Use |
| B8 | A person who works in two places (two roles, two workspaces) switches with one visible control in the header, shown only to them. The place they are not in shows its waiting count on that control. | Default, where people hold two roles | Use, with a two-role account |

## C. Views and work

| ID | Check | Level | Verify |
|---|---|---|---|
| C1 | Each view answers one question, written in the spec | Must | Look |
| C2 | Three sections at most below the page header | Default | Look: count |
| C3 | The main content and its main action show without scrolling at 1440 by 900 | Default | Look |
| C4 | No record or fact appears twice on one view | Default | Look |
| C5 | A record in progress opens with its outcome, stage, next step, who it waits on, and blockers | Must, where records move toward a result | Look |
| C6 | A page has one primary action | Default | Look |
| C7 | A person's work is one list, one row per record, titled in their words, ordered by due day | Default | Look |
| C8 | Every open piece of work names who or what has it | Default | Look |
| C9 | No element carries more than one sentence, and no subtitle repeats its heading | Default | Look |
| C10 | An empty section is not shown. A view with nothing to do says so once. | Default | Use |
| C11 | A count of work is defined once: the navigation, the bell, and the list agree | Default | Use |
| C12 | From every view, the user can see the next step toward their main outcome and reach it in one action. No view is a dead end. | Must | Use: walk each main outcome from a cold start |
| C13 | The next step is worked out once: the home, the work list, and the end of each finished step show the same one | Default | Use |
| C14 | Finishing a step and moving on is one control that names what comes next ("Done · next: Update balances"). No two controls on a view lead to the same place. | Default | Use |
| C15 | Each step toward an outcome has an address and can be skipped or returned to. An order is enforced only where a step depends on an earlier one, and the product says why. | Default | Use |
| C16 | Nothing sits between a selector (tabs, a segmented control, a filter) and the content it changes | Default | Look |
| C17 | A view that holds several kinds of thing shows where each kind starts: a group opens with a heading at section size, the kind's mark, and one line saying what the kind is. A group heading is never smaller or greyer than the items under it. | Default | Look |
| C18 | A count shows only when it is above zero and known. A count of work waiting on this person is in the attention color; any other count is neutral. A count is never red, caps at "99+", and has a text name ("3 waiting"). An area's count is the sum of its pages' counts. | Default | Look, Code |
| C19 | A status badge appears only where the state needs attention or differs from the usual. Rows in the usual state carry none. | Default | Look |
| C20 | A person's work list puts what needs them now first and folds what can wait behind its count. Many items of one kind fold into one row that says how many and opens their list. | Default | Look |

## D. Scrolling and containers

| ID | Check | Level | Verify |
|---|---|---|---|
| D1 | Only the page scrolls. The one exception is a docked panel beside a list. No region ever scrolls inside another that scrolls the same way. | Default | Probe `scrolling.nestedVerticalScroll` |
| D2 | The page never scrolls sideways. Wide content scrolls in its own named frame. | Default | Probe `scrolling.pageScrollsSideways`, at each width |
| D3 | The page header, table header, and any bulk action bar stay in view | Default | Use |
| D4 | One dialog at a time. Esc closes the topmost layer only. Focus goes in and comes back. | Default | Use |
| D5 | A dialog holds a short task or a decision. Anything longer is a page. | Default | Look |
| D6 | New content arriving above does not move what the user is reading | Default | Use |

## E. Lists and records

| ID | Check | Level | Verify |
|---|---|---|---|
| E1 | A list with many records can be filtered and sorted, and the active filters are visible and removable | Default | Use |
| E2 | A record opens without losing the list: beside it, under its row, or with next and previous | Default | Use |
| E3 | Values that change often are edited where they are shown | Default | Use |
| E4 | "Select all" means all that match, and says how many | Must, where bulk actions exist | Use |
| E5 | Row actions are in the same place on every row, and a label never looks like an action | Default | Look |
| E6 | The name column keeps a smallest width. Other columns give way first. | Default | Look, at 1024 px |
| E7 | One status vocabulary and one date format on a surface | Default | Look |

## F. Forms and saving

| ID | Check | Level | Verify |
|---|---|---|---|
| F1 | Every field has a visible label. A placeholder is never the only label. | Must | Probe `controls.placeholderAsOnlyLabel` |
| F2 | A failed submit keeps everything typed, and says under each field how to fix it | Must | Use |
| F3 | Only what the system cannot work without is required | Default | Look |
| F4 | One saving model per form: saves by itself, or has a button. Never both. | Default | Use |
| F5 | Leaving with unsaved input keeps a draft or asks | Must | Use |
| F6 | The flow never asks again for something already given | Default | Use |
| F7 | A field, section, or term that some users will not understand has help beside its label, opened from a visible control by click, tap, and keyboard. What everyone needs to fill it in (format, limits, consequences) is on the page, not in the help. Self-explanatory labels have none. | Default | Use, by touch and keyboard |

## G. Speed, feedback, and states

| ID | Check | Level | Verify |
|---|---|---|---|
| G1 | A direct action reaches the next frame within 100 ms | Default | Probe `latency` |
| G2 | The frame of the page appears at once on load. Content arrives without moving what is there. | Default | Use: reload a deep page |
| G3 | An outcome the server decides (a payment, a decision, a send) is never shown before the server confirms it | Must | Code, Use on a slowed network |
| G4 | Work longer than a few seconds runs in the background, says what it is doing, and reports when done | Default | Use |
| G5 | Each core screen has a designed state for: first use, loading, no results, error, no access, too much, finished | Default | Use: force each |
| G6 | An error says what happened and what to do, sits beside what failed, and is not only a toast | Must | Use: block a request |
| G7 | A disabled or locked control says why, and who can | Default | Use |
| G8 | The first run is useful before any setup | Default | Use: a new account |
| G9 | Setup that only the person can do is one guide. Each task's completion is read from the data, each task links to the screen that does it, required tasks are apart from optional ones, and progress is counted once. It is reached from one docked place until it is finished, never floats over the work, and hiding it says how to bring it back. | Default, where the product needs setup | Use: a new account, then do one task elsewhere and return |
| G10 | A checklist before a commitment (publish, launch, submit) puts what blocks it apart from what is only worth improving, and says of each group whether it stops the action | Default | Use |

## H. Account and settings

| ID | Check | Level | Verify |
|---|---|---|---|
| H1 | The signed-in person and workspace are always visible | Default | Look |
| H2 | One account menu holds profile, preferences, theme, help, and sign out | Default | Look |
| H3 | Personal preferences are apart from settings that affect everyone, and each is labeled | Default | Look |
| H4 | Settings open on an overview: one card for each area, named for what is decided, with its current state and a link to the area's page. Never a second sidebar. | Default | Look |
| H5 | A setting that affects others says so, and says when it takes effect | Default | Look |
| H6 | A session that ends asks for sign-in in place, and loses nothing typed | Must | Use, Code |
| H7 | "Not found" and "no access" are one screen that shows which account is signed in | Default | Use |

## I. Theme and system

| ID | Check | Level | Verify |
|---|---|---|---|
| I1 | Light, dark, and system are offered, and system is the default | Default | Use |
| I2 | The stored theme applies before the first paint | Default | Use: reload in dark. Code. |
| I3 | Every screen and state is correct in both themes | Default | Look, in both |
| I4 | Every color, space, radius, and layer comes from a token named for its meaning | Default | Code, Tool |
| I5 | A screen uses about five text sizes and three radii, not more | Default | Probe `system` |
| I6 | The accent color is used only for the primary action, selection, and focus | Default | Look |
| I7 | Nothing changes size or position on hover, selection, or loading | Default | Use |
| I8 | Each kind people scan or choose by (a record type, a plan, a channel) has a category color, an icon, and a name, taken from one shared definition wherever the kind appears: cards, tags, filters, table cells, and the control that chooses it. Category hues stay clear of the accent and the status colors. | Default | Look, Code |
| I9 | No decoration that carries no meaning: no colored stripe on a card's edge, no icon in a tinted box beside every item, no emoji as icons, no cards inside cards, no gradient, glow, or glass on work surfaces, no status dot without a state. Each one present has a written reason. | Default | Look |
| I10 | Each color role has one job: the frame, the primary action, the attention color for what waits on the person, status colors for exceptions, category colors for kinds. No role borrows another's color. | Default | Look |

## J. Words

| ID | Check | Level | Verify |
|---|---|---|---|
| J1 | One capitalization rule across the product, written in the spec | Default | Probe `words` |
| J2 | Navigation labels (the names of places) in Title Case. Everything else in sentence case. | Default | Probe `words` |
| J3 | Each thing has one name, in the navigation, title, tab, address, and messages | Default | Look |
| J4 | A button names its action. No "OK", "Yes", or "Submit". | Default | Look |
| J5 | No heading, label, button, or one-line message ends in a full stop | Default | Probe `words.endInFullStop` |
| J6 | No all-numeric date in text. One date format in a column. | Must | Look |
| J7 | No system name, code, id, or field name appears as content, in a screen or a server message | Default | Look, Code |
| J8 | Numbers in a table are right-aligned in tabular figures. Missing is a dash, not a zero. | Default | Look |
| J9 | A headline or lead sentence describes all of what is below it, not one part, and carries no parenthetical qualifiers | Default | Look |

## K. Risk and history

| ID | Check | Level | Verify |
|---|---|---|---|
| K1 | A reversible action has undo and no confirmation dialog | Default | Use |
| K2 | A commitment shows exactly what will happen before it happens, and its button names the action | Must | Use |
| K3 | Anything deleted can be restored for a stated period, or the product says beforehand that it cannot | Must | Use |
| K4 | The server decides what each person may do. A refused action says why, and who can. | Must | Use, with the lowest role. Code. |
| K5 | A record shows who or what changed it, and when | Default | Look |
| K6 | When two people change one record, the second is told and keeps what they typed | Must, where records are shared | Use, in two windows |
| K7 | Every piece of state is decided as personal or shared, and shared changes are deliberate | Default | Use |

## L. Automation and AI

| ID | Check | Level | Verify |
|---|---|---|---|
| L1 | Help appears on the item it concerns, not only in a separate place | Default | Look |
| L2 | Every suggestion has a reason one step away, citing the user's own data or rules | Default | Use |
| L3 | A machine-made value is marked as such, in words or an icon, until a person accepts it | Must | Look |
| L4 | Nothing is written, sent, or paid beyond the autonomy the customer chose | Must | Use, Code |
| L5 | "Not sure" is shown as a normal outcome, not as an error | Default | Use |

## M. Figures

| ID | Check | Level | Verify |
|---|---|---|---|
| M1 | Each figure answers a question someone acts on | Default | Look |
| M2 | Each figure has a comparison with a named baseline, or says the history is too short | Default | Look |
| M3 | Each figure's definition is one step away | Default | Use |
| M4 | A number that is a link opens exactly what it counts | Must | Use: compare the totals |
| M5 | No grid of equal cards with nothing first. No chart and table of the same data both open. | Default | Look |
| M6 | An estimate is not shown with more precision than it has. A stale figure is not shown as current. | Must | Look |
| M7 | Every chart, stepper, and status dot has a text equivalent | Must | Use, by keyboard |
| M8 | A chance is shown as a percentage, labeled so it cannot be read as a share or as coverage. A chance and a share are never one figure. | Must, where figures show a likelihood | Look |

## N. Small screens

| ID | Check | Level | Verify |
|---|---|---|---|
| N1 | Each view has a size tier, and holds up at that tier's widths. A desk view's table keeps its columns and scrolls sideways in its frame. A phone-first list is designed as rows. | Default | Look, at each width |
| N2 | Every page can at least be read at 390 px with no sideways scroll | Default | Probe `scrolling`, at 390 px |
| N3 | Touch targets are 44 px or more on views meant for a phone | Default | Probe `controls.smallerThan44px`, at 390 px |
| N4 | A link from a notification opens the exact item, ready to act on | Default | Use |
| N5 | No action depends on hover or on a gesture with no visible alternative | Must | Use |

## O. Access

| ID | Check | Level | Verify |
|---|---|---|---|
| O1 | Text contrast is 4.5 to 1, and control edges and large text 3 to 1, in both themes | Must | Tool |
| O2 | Everything can be reached and used with the keyboard, in an order that follows the layout | Must | Use, Probe `controls.mouseOnly` |
| O3 | Focus is always visible and never hidden under a sticky header or a toast | Must | Use |
| O4 | Every control has a name. An icon button's name is its tooltip. | Must | Probe `controls.withoutAName` |
| O5 | Color is never the only signal | Must | Look |
| O6 | The layout holds at 200 percent zoom | Must | Use |
| O7 | One page heading, headings in order, landmarks for the regions | Default | Probe `structure` |
| O8 | A message that appears without a page change is announced | Default | Tool, screen reader |
| O9 | Motion stops when the device asks for less. Single-key shortcuts can be turned off. | Default | Use |
| O10 | Pointer targets are 24 px or more. A drag has a click or key alternative. | Default | Probe `controls.smallerThan24px` |

## P. Search engines and agents

| ID | Check | Level | Verify |
|---|---|---|---|
| P1 | Every page behind sign-in, and every page reached by a personal link, is kept out of search: `noindex` by header or meta, and absent from `robots.txt` and any sitemap | Must | Probe `machines.keptOutOfSearch`, Code |
| P2 | The spec lists the pages that open without signing in, and says for each whether search may index it | Default | Look |
| P3 | A public page that may be indexed has its own title and description, a canonical address, a preview, and its main text in the first response | Default, where such a page exists | Probe `machines` |
| P4 | A control's name contains its visible words, and its state (selected, expanded, busy, current page) is in the page as text or ARIA | Default | Probe `machines.nameLeavesOutVisibleLabel`, Use |
| P5 | Every field declares what it holds: its `type`, an `autocomplete` token on personal data, and `inputmode` where the keyboard should change | Default | Probe `machines.personalFieldsWithoutAutocomplete` |
| P6 | A commitment keeps its review step whoever or whatever is acting. No link, parameter, or automation path skips it. | Must | Code, Use |
| P7 | The result of an action stays in the page as text long enough to be read, not only in a message that disappears | Default | Use |

## Checks a project should automate

A check that runs by itself is kept. A check that needs eyes is skipped under pressure. Move as many as possible into the build.

| Automate | Catches | Checks |
|---|---|---|
| An accessibility scanner on every page and state, at the WCAG 2.2 AA level | Missing names, contrast, roles, focus order | O1, O4, O7, O8 |
| A token lint: contrast of every text and surface pair in both themes, and no raw color or size outside the token files | A color that passes in light and fails in dark. Screens that leave the system. | I3, I4, O1 |
| A lint for theme aliases: a token defined as a reference to another only once keeps its light value in dark | Light colors shipped in dark mode | I3 |
| A formatter lint: fail when code formats a date, a number, or money outside the shared formatter | Two date formats on one screen. Precision that drifts. | E7, J6, M6 |
| A lint that fails when a kind's name, color, or icon is defined outside its one shared definition (a second map from type to color in a component) | Three maps for one type that disagree, one of them without a dark value | I3, I4, I8 |
| A test that pages through each linked list and compares the total with the figure | A number that disagrees with its own list | M4 |
| A test of permissions: what the server says a role may do, against what each endpoint enforces | A button the server will refuse | K4 |
| The page probe on each core route, at each width and theme, with limits on its values | Nested scroll, sideways scroll, small targets, unnamed controls, mixed capitalization | A, D, J, N, O |
| A speed check on the common interactions | A change that makes the product slower | G1 |
| Screenshots of each core screen in each theme and state, compared with the last accepted set | A state nobody opened. A dark screen nobody looked at. | G5, I3 |
| A test that each setup task follows the data: create the thing on its own screen, and the task turns done | A task the data contradicts, ticked by hand or never updated | G9 |
| A test that requests each private route signed out and signed in, and fails unless the response carries `noindex` | A private page a crawler can index | P1 |

Where a project already has a design system, its own lint and checklist come first. Run them before anything here.

## Screen review

Run this for every new or changed screen, in the running product, before handing it over.

1. Seen at each width of its size tier, in light and in dark.
2. Every state exercised: hover, selected, keyboard focus, expanded, loading, error, empty, no results.
3. Seen as the least privileged role, and on the smallest plan.
4. Tables measured: the name column's width, clipped titles, sideways overflow.
5. The probe run, and the accessibility scanner run, on each state.
6. Used at 200 percent zoom.
7. Used with the keyboard alone.
8. For a redesign: a parity table that lists every function and piece of content of the old screen, and says whether the new one keeps it or removes it. A removal is a decision someone made, never a side effect.
9. Every screenshot looked at closely, region by region, with each screen getting the same attention as the first: hover and focus readable on every control, space between every pair of neighbors, rows aligned on shared columns, nothing tone on tone (a grey badge on a grey card), and every word read as the user would read it.
10. Seen from a step back, at a glance: does the eye find where each group starts and which item is which kind, or is it one grey wall of identical cards, tags, and outline buttons? Neutral is not calm when everything is the same. And the opposite: does it carry the stock marks of a generated interface (I9)?

## The failures that actually happen

Keep a short ranked list, for each product, of the faults that have really shipped, and check those first. A team's own list beats any general one. It usually starts like this:

1. Dark mode never opened.
2. A row of equal KPI cards with nothing first.
3. The empty, error, and no-access states never designed.
4. A second "just this once" date or number format.
5. Title case on one screen and sentence case on the next.
6. A control reachable by mouse only.
7. A removal nobody decided, found after the redesign shipped.
8. Kinds of record shown in one grey, so a list of different things reads as a wall of the same card (C17, I8).
9. A status or category color typed as a palette value on one screen, with no dark value (I4).
10. The marks of a generated interface: colored card stripes, icons in tinted boxes, cards in cards, gradients and glows (I9).
11. A count in red, or a status badge on every row in the usual state (C18, C19).
12. A setup checklist floating over the work, or offered in a banner, a card, a button, and a menu at once (G9).
