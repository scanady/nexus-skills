# Small screens

A guide to making a web application work on a phone and a tablet. The same decisions apply to a native companion app.

The rules are in `checks.md`, group N, and are cited by ID here. This file explains them and offers ways to meet them.

## 1. Decide the jobs

*Checks: N2.*

Do not shrink the desktop. Decide what a person with a phone in hand needs, and do that completely.

- **Jobs that suit a phone:** know (an alert, a status), decide (approve, reply), capture (a photo, a note), look up one record, follow along.
- **Jobs that usually stay on a desk:** building rules, workspace settings, wide tables, long editing.
- A job offered on the phone can be finished there.
- A screen that is desk only says so and offers to send a link. It does not show a broken layout.
- Every page can at least be read at phone width, because links arrive on phones.

## 2. Size tiers

*Checks: N1.*

A screen is built for the size its job is done at. Give every view one tier, and name it in the spec.

| Tier | Covers | Built for | Must hold up at |
|---|---|---|---|
| **Phone first** | Anything a customer or a person in the field uses | 390 px first, then up | 360 px to desktop |
| **Glance and decide** | Reading where things stand or taking one decision: a dashboard, notifications, the person's work, one approval | Desktop, and 390 px | 390 px: readable, the decision on the first screen |
| **Desk** | Everything else | 1280 to 1440 px | 1024 px fully usable. Below that nothing breaks, but no phone layout is designed. |

Review each view at its own tier's sizes. A narrow window on a desktop, half a screen beside another app, is a common case for every tier.

## 3. How the parts adapt

| Part | On a phone |
|---|---|
| Sidebar | A bottom bar with three to five destinations and "More" |
| Page header | The title and one primary action. The rest in an overflow menu. |
| Table | By tier (N1). A desk view keeps its columns and scrolls sideways in a named frame, because nobody designed or tested a second layout. A phone-first view is a list of rows, designed as rows from the start. |
| Filters | A sheet from the bottom, with a count of results |
| Side panel | A full-screen page with next and previous, and back to the same place in the list |
| Dialog, menu | A full-screen sheet, a sheet from the bottom |
| Command menu | Search, from a visible control |
| Hover, tooltip | Do not exist. Whatever they showed has another way to appear. |
| Bulk actions | Long-press to start selecting, with a bar at the bottom |

The primary action sits within reach of the thumb, and everything important is one tap away.

## 4. Touch, gestures, and typing

*Checks: N3, N5.*

- Targets are 44 px or more, with space between. The whole row responds.
- Destructive actions are not next to frequent ones.
- **A gesture is a shortcut, never the only way.** Use the ones people know (swipe a row, pull to refresh). Teams that built fast hidden gestures found that nobody discovered them, and rebuilt with visible controls.
- Each field asks for the right keyboard and carries autofill hints. Text in fields is at least 16 px, or some phones zoom in.
- The field and the primary button stay visible above the keyboard.
- Prefer choosing, scanning, or dictating to typing. Keep a draft, because interruption is normal on a phone.

## 5. Arriving from a notification

*Checks: N4.*

Most visits on a phone begin with a tap on a notification.

- The link opens the exact item, with the action it asked for on screen.
- Signing in returns to that item.
- Afterward the user sees that it worked and what is next.
- Back goes to the list the item belongs to.

**Channels in place of screens.** Some jobs are best done without opening the app: approve from the notification or from chat, reply to an email to add a note, forward an email to create a record, share a photo from the phone. Offer a channel when the job is frequent, short, and arrives as an interruption.

## 6. Technical notes

- Size full-height layouts to the visible viewport, and keep clear of the notch and the home indicator.
- Give anything that sticks to the bottom the height of the bottom bar, as a token.
- Keep data between visits, so the last screen appears at once.
- Uploads continue in the background and resume after a lost connection.
