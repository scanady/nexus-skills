# Structure: the frame of the app

A guide to the parts every screen sits inside: the browser tab, the shell, navigation, addresses, scrolling, containers, the command menu and keyboard, the account menu, settings, and the edges of a session.

The rules are in `checks.md`, group A, B, D, and H, and are cited by ID here. This file explains them and offers ways to meet them. This file gives the patterns and the reasons. Choose among them for the product in front of you.

## Contents

1. [The browser tab](#1-the-browser-tab)
2. [The shell](#2-the-shell)
3. [Navigation and depth](#3-navigation-and-depth)
4. [Addresses and back](#4-addresses-and-back)
5. [The page header](#5-the-page-header)
6. [Scrolling](#6-scrolling)
7. [Containers](#7-containers)
8. [Command menu and search](#8-command-menu-and-search)
9. [The keyboard](#9-the-keyboard)
10. [The account menu and profile](#10-the-account-menu-and-profile)
11. [Settings](#11-settings)
12. [Members and roles](#12-members-and-roles)
13. [Sign-in, sessions, and error pages](#13-sign-in-sessions-and-error-pages)

## 1. The browser tab

*Checks: A1 to A5.*

People keep an app open among thirty tabs. The tab is its smallest screen.

- **Title.** `Specific item · Section · Product`. The most specific part goes first, because a tab cuts from the right. Set it from the route, in one place. Add a count only for things that need the user: `(3) Inbox · Product`.
- **Favicon.** An SVG mark that reads at 16 px, with a 32 px fallback, a 180 px touch icon, and manifest icons at 192 and 512 px. Use the mark, not the wordmark. Check it on a light tab and a dark one.
- **Environments.** Give development and staging a different icon color and a visible marker, so nobody edits production by mistake.
- **Metadata.** `lang`, a viewport that allows zoom, `color-scheme`, a `theme-color` for each theme, and a manifest.
- **Shared links.** A logged-in page unfurls in chat with the product name only.

## 2. The shell

*Checks: B1, B6, B8, C18.*

Use the same regions on every screen. People find things by position before they read.

| Region | Holds |
|---|---|
| Sidebar | Where the user can go. The only place for primary navigation. |
| Page header | Where the user is, and what can be done here |
| Content | The work. It gets the remaining space. |
| Side panel | Detail of the selected item. Docked, resizable, closable. |

- Keep global tools in fixed spots: the workspace name top left, search near the top, help and the account menu together.
- Dock panels. A floating panel covers the work, and the teams that tried it for dense work reversed it.
- Remember what the user arranged: sidebar collapsed, panel width.
- In a product where the work is a document or a canvas, offer one command that hides the chrome.
- **The frame sits apart from the work.** The sidebar and header share one surface, a different level or color from the content, so the work is the brightest thing on screen. The active item is marked with a fill across the whole item, not a stripe at its edge.

**The sidebar.** Order it by the user's jobs, not by the company's product names: the person's own work first, then the shared objects, then pinned items. Seven items in a group is about the limit before a "More" is kinder. Past about ten items, group pages into areas: each area is one item, its pages become tabs at the top of the area (section 3), and its count is the sum of theirs. Show only what this role can use. In a product with many records, let people pin any record or view.

**Counts in the sidebar (C18)** sit at the item's right edge in tabular figures. Collapsed to icons, the count sits on the icon's corner. Hold its space while it loads, so the items do not shift (I7).

**Two places, one person (B8).** A person who works in two places (their own work and the team's, two workspaces) switches with a segmented control in the header, not in the account menu, shown only to people who have both. The place they are not in shows its waiting count on its segment, so work in one never hides work in the other. On a phone the control takes its own row under the header.

**Home.** The first screen answers: where am I, what needs me, what do I do next. Different roles need different first screens, so decide the landing by role, and let daily users choose their own. See `work-and-views.md` for what a home holds and what it sends elsewhere.

## 3. Navigation and depth

*Checks: B2.*

- **Three levels:** section, list, record. Detail below a record opens as a tab or a panel on that record, not as a fourth page.
- **Two levels of navigation:** the sidebar, and one row of tabs in a page. A third bar is a sign that the structure should change.
- **Tabs** are for sibling views of one thing. They keep their order and do not change with the data. An area with one page has no tab row. A count on a tab is neutral: the attention color belongs to the sidebar's count for the same work.
- **Breadcrumbs** show position, not history. They earn their place when records nest or the path has three levels. In a product two levels deep, a top-level page has none and a detail page has one link back to its parent ("← Clients").
- **A wizard** suits steps that truly depend on each other. Show the steps and allow going back. Elsewhere, steer without locking: a hub that marks the next step, where every step has an address and can be skipped and returned to (C15).
- **A test for depth:** describe how to reach the screen in one sentence. More than three "then"s is too deep.
- **Draw the page map** before detailing any screen: every page as a tree, with its address, who sees it, and whether it opens as a page, a panel, or a dialog. Group by the user's jobs. A page nobody can name a job for is not needed. The template is in `assets/design-spec.md`.

## 4. Addresses and back

*Checks: B3 to B5.*

- Everything worth returning to has an address: a record, a saved view, a filter just built, a tab, an open panel, a settings page.
- Addresses are readable and stable. When a record moves or is renamed, the old address still leads to it.
- Navigation is a real link, so that it opens in a new tab and can be copied. An action is a button.
- Back is one step of sense: opening and closing a panel is one entry in the history, not five.
- An address can open a composer with fields filled (`/new?title=…`). Templates, bookmarks, and integrations come free.
- After signing in, the user lands on the address they asked for.

## 5. The page header

*Checks: C6.*

One order, on every page: the title (in the navigation's word), any parent as context, the views or tabs, then the actions, with one primary action. Controls that change what the content shows (filter, sort, display) sit on their own row above the content.

Under the title, at most one line of context: a count, a period, the parent, the state. Never a sentence describing the page (C9). The primary action sits on the title's row.

An action sits beside what it affects: page actions in the header, row actions on the row, field actions on the field.

## 6. Scrolling

*Checks: D1 to D3, D6.*

- **Only the page scrolls (D1).** The user never has to guess which part will move, and the wheel never gets trapped. The one exception is a docked panel beside a list, for working through many records. Detail that would need its own scroll inside a panel or a card belongs under its row or on its own page.
- **Keep the frame in view:** the page header, a table's header row and first column, group headings, a bulk action bar.
- **Restore position** on Back, on closing a panel, and after a refresh.
- **Long lists.** Render only what is visible once a list passes a few hundred rows. Load more as the user nears the end, and show the total. Use page numbers where people cite a position: logs, statements.
- **Keyboard movement** brings the focused row into view by the smallest move.
- **New content above** waits behind a "3 new" control.
- **In a dialog,** the body scrolls and the title and buttons stay. The page behind does not move or jump.
- **Leave scrolling alone:** no changed speed, no snapping, no animation tied to scroll.

## 7. Containers

*Checks: D4, D5.*

| The user needs to | Use |
|---|---|
| Go somewhere they may return to | A page |
| Read or edit one record and keep the list | A side panel, or a disclosure under the row |
| Create or edit something short, or make a decision | A dialog |
| Choose a value for one control | A popover or menu, anchored to it |
| Learn that an action finished, and undo it | A toast |
| Know about a condition on this page | A banner, until it is resolved |
| Fix one field | A message under the field |

- A second step replaces the content of a dialog. A dialog does not open a dialog.
- A click outside closes a menu. It does not close a dialog that holds typed input.
- A dialog's title names the task and its buttons name the action.
- Fix the stacking order once, as tokens.

## 8. Command menu and search

*Checks: B7.*

One searchable menu that reaches everything. How far to take it depends on fit: for occasional users it is a search field that also does things.

- One shortcut opens it from anywhere (Mod+K is the convention), and closing it returns focus.
- It acts on the current selection, and says what it will act on.
- Every action is in it, with its shortcut beside it. So are settings, navigation, theme, and help.
- It forgives typing, and accepts words people bring from other products, showing the product's own word beside them.
- Commands for the current screen rank first. An exact command name outranks a record of the same name.
- A typed request ("invite Maya", "send 5,000 to Jason Green") can open the right flow with the details filled in.
- An AI assistant, if there is one, is one more command.

**Search** has its own key (`/`), covers every kind of record, matches the fields people remember (name, id, email), and shows recent items before anything is typed. Results that arrive late join below the ones already shown. A filter for the current list is a different tool.

## 9. The keyboard

*Checks: O2, O3, O9.*

**In every app:** Tab reaches everything in layout order. Enter activates, Esc closes, arrows move within lists, menus, tabs, and grids. Mod+Enter submits. Mod+Z undoes. Focus is visible, and after an item is removed it lands on the next one. A widget made of parts (a toolbar, a chart, a row of tabs) is one Tab stop with arrows between its parts.

**For apps used all day,** single keys and two-key sequences are worth adding. A convention shared by the best-known keyboard-driven products, so habits carry over:

| Key | Action | Key | Action |
|---|---|---|---|
| Mod+K | Command menu | X | Select |
| `/` | Search | Shift+arrows | Extend selection |
| `?` | List of shortcuts | C | Create |
| J, K, or arrows | Next, previous | F | Filter |
| Enter | Open | G then a letter | Go to a place |
| Space | Preview | 1, 2, 3 | Verdicts in a queue |
| Esc | Close or back | H | Postpone |

- A single key never fires while a text field has focus, and single keys can be turned off.
- Keys typed faster than the screen updates are applied in order.
- Teach in passing: the shortcut is in the tooltip, the menu, and the command list. Teaching the two keys that complete the core job beats listing forty.

## 10. The account menu and profile

*Checks: H1, H2.*

One menu for everything about the signed-in person, opened from their avatar in a fixed corner. A workable order: who is signed in, profile, preferences, theme, shortcuts, help and what changed, switch account, sign out last.

- The workspace menu is a different menu, opened from the workspace name.
- Theme and display are preferences. They belong here, not in the organization's settings.
- **Profile:** one field for the name, a photo with an initials fallback on a color derived from the user's id, email with a confirmed change, time zone detected and editable, language.
- Avatars need a form for a person who has left and for a non-human actor: an integration, a rule, an agent.

## 11. Settings

*Checks: H3 to H5.*

Settings are where the customer decides how the product behaves.

- **Organize by what is being decided, in the customer's words:** "How requests are decided", "Deadlines", "Who can do what". Not by the system's parts.
- **Settings open on an overview (H4):** one card for each area, with its current state in a line ("Reviewers decide requests up to $50,000 alone") and a link. An area's page has a breadcrumb back and one column. The app's sidebar stays the only vertical navigation, so the user never loses the way out, and the overview shows how the product is set up without opening anything.
- **Personal apart from shared.** A setting that affects everyone says so. A person without permission sees the page read-only, with who can change it.
- **Connections sit apart:** integrations, webhooks, API clients, with identifiers behind "Technical details".
- **Each setting says** what it decides, for whom, when a change takes effect, its value against the default, and who last changed it and why.
- **Link to a setting from the screen it controls.**
- **Saving.** A switch or a choice applies at once. Text has a Save button on its own section. A change with consequences for others gets a review step. Do not mix the first two in one form.
- **Before adding a setting, try a default.** Every setting is a decision handed to each customer and a combination to test forever. A routine step that some customers want a person to take is a two-option setting with the automatic choice as the default.
- **Dangerous settings** go last, set apart, with a typed confirmation.

A starting set of pages. Leave out what the product has nothing for.

| Personal | Shared |
|---|---|
| Profile | General: name, logo, address |
| Preferences: theme, density, first screen, language, dates | People, invitations, roles |
| Notifications: event types against channels | Plan and billing |
| Security: sign-in methods, active sessions | Connections |
| Connected accounts | Data: fields, import, export |
| Shortcuts | Security and audit |

**Notification preferences** are a grid of event types against channels, grouped by what the user cares about. Mentions and assignments notify by default. General activity does not.

## 12. Members and roles

- Invite by email with the role chosen at the time. The invited person lands on the thing they were invited to.
- A few roles, named for what they can do, each shown as a readable table.
- Removing someone says what happens to their work, and can be reversed for a time. The last owner cannot leave without handing over.
- A person who meets a locked page can ask for access, and the request reaches someone who can grant it.

## 13. Sign-in, sessions, and error pages

*Checks: H6, H7, G6, G7.*

- **Sign-in** shows the product, the methods on offer, and nothing else. Prefer single sign-on, passkeys, or an emailed code to a password. Allow pasting everywhere. Errors do not reveal whether an account exists.
- **Sign out** is one click and also signs out the other open tabs.
- **When a session ends,** sign in again over the current screen. What was typed is still there.
- **A sensitive action** asks for a fresh sign-in.
- **Not found or no access** is one screen: which account is signed in, a way to switch, a way to ask.
- **A failed load** sits in place of the content it could not show, says what failed, and has a "Try again" button. The shell keeps working. Never a raw status code or a stack trace.
- **A refusal says who can:** "Your role can't see notes. They are open to managers and auditors."
- **Help** is one entry in a fixed place: documentation, shortcuts, a way to reach a person, and what changed. News of a release is a quiet mark there, never a dialog over the work.
