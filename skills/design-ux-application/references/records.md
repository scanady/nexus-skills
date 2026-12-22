# Lists, records, and editing

A guide to the parts most work passes through: the list, the view, the record, the form, the queue, and the inbox.

The rules are in `checks.md`, group E and F, and are cited by ID here. This file explains them and offers ways to meet them. How much of this a product needs depends on fit: saved views and bulk actions pay off with many records and frequent use.

## Contents

1. [The list](#1-the-list)
2. [Views and filters](#2-views-and-filters)
3. [Acting on many](#3-acting-on-many)
4. [Editing in place](#4-editing-in-place)
5. [The record](#5-the-record)
6. [Opening a record](#6-opening-a-record)
7. [Creating](#7-creating)
8. [Forms](#8-forms)
9. [Saving and drafts](#9-saving-and-drafts)
10. [Queues](#10-queues)
11. [The inbox and notifications](#11-the-inbox-and-notifications)

## 1. The list

*Checks: E5 to E7.*

- **Choose the layout by the question.** A table to compare values across rows. A simple list when each item is a title and a few facts. A board when work moves through stages. A calendar or timeline when time is the question.
- **Columns.** The name first, with a smallest width that other columns give way to. Text left, numbers right, one format for each column.
- **Row anatomy.**
  - Actions hold the right edge, in the same place on every row.
  - Labels sit with what they describe: under the title in a list row, in their own column in a table.
  - A label never looks like an action. A state is a badge, a kind is a tag, an action is a button.
  - **Quiet normal, loud exceptions (C19).** A badge marks a state that needs attention or differs from the usual. A list of active clients carries no "Active" badge on each row; the one that is paused does. A table where every row has a badge has a column, not a signal.
  - A badge that summarizes several signals ("At risk") names them one step away: on focus or tap, with its accessible name giving the count ("At risk: 3 active signals").
- **Stable rows.** A row does not change height on hover, selection, or load. Hover and selection keep the row's own surface: an outline, not a fill in the page's color.
- **Groups** have headings that stick, collapse, and carry a count or total.
- **Order by what is active.** Sorted by status, the items nearest to done come first and finished ones last.
- **A summary above the list,** recomputed with every filter, answers the question the list was opened for. See `figures.md`.

## 2. Views and filters

*Checks: E1.*

A view is a saved combination of filters, sort, grouping, columns, and layout.

- **Built-in views** answer the common questions, by role: "Needs review", "Assigned to me". Saved views sit beside them in the same row of tabs.
- **Unsaved changes stay personal.** Someone who adjusts a shared view sees it for their session, and chooses: save for everyone, save as new, or discard.
- **A "current user" filter** lets one shared view ("My open requests") serve a whole team.
- **Views or lists?** If membership can be written as a rule, it is a view. If someone must pick the members by hand, it is a list.
- **A filter reads as a sentence** ("Assignee is Maya"), with each part clickable. Active filters are visible and removable, and "no results" offers to clear them.
- **Plain language** ("due next week and unassigned") can build filters, shown as ordinary filters the user can edit.
- **Display options** (layout, grouping, order, density) are personal until someone sets them as the default for everyone.

## 3. Acting on many

*Checks: E4.*

- Select by checkbox, by key, by range, and "all that match", with the number said aloud: "All 1,240 selected".
- An action bar appears with the count, and stays in view.
- The same actions are in the command menu and the right-click menu.
- Dragging a selection onto a group sets that value on all of it.
- A partial failure says which rows failed and why, and leaves them selected.

## 4. Editing in place

*Checks: E3.*

- A value is edited where it is shown, with an editor that fits its type.
- In a table: arrows move, Enter edits and saves, Esc cancels, and copy and paste work with a spreadsheet.
- **Prevent, do not reject.** A place an item cannot be dropped shows as unavailable during the drag.
- A field can be added without leaving the list.

## 5. The record

One layout for every kind of record, so each new kind is already familiar.

1. **Header.** The name, the facts that identify it, and for a record in progress, the outcome frame (`work-and-views.md`).
2. **Properties.** Fields edited in place. Show the few that matter, with the rest one click away.
3. **Body.** Tabs or sections, three at most on each: the main content, related records, history.
4. **History.** What happened, by whom or what, with comments. Automated events are collapsed by default.

- The name and description are edited by clicking them. There is no separate edit mode.
- Related records are real tables: filtered, sorted, edited in place.
- Comments have threads, mentions, a resolved state, and a link to each.

## 6. Opening a record

*Checks: E2.*

Three ways to keep the list (E2). Choose by how long people stay in the record. The panel is the one case where a second region scrolls (D1).

| Way | Suits |
|---|---|
| **A panel beside the list** | Working through many records. The row stays highlighted. The panel shows its position ("12 of 500"), steps to next and previous, expands to the full page, and has its own address. |
| **A disclosure under the row** | A short detail, an occasional user. No second scrolling region. |
| **A full page with next and previous** | Long work in one record |

The row, a hover card, the panel, and the page are built from the same parts over the same fields.

## 7. Creating

- One key or one button from anywhere opens the composer for the main kind of thing.
- A dialog for something short. A page for something long.
- Defaults come from context: the filters of the list the user was in, a template, the last choice.
- Typing does the work: `@` for a person, plain words for a date, a pasted list that offers to become many items.
- The composer does not resize as it is typed in.
- Other ways in: a forwarded email, a message in chat, an import with a mapping step and a preview.
- Afterward the user stays where they were, with a link to the new item.
- Each list adds from its own last row ("Add an account"), so the new item lands where it was asked for. Never a button above the list or in another panel.
- After a removal, focus moves to the next item in the same list, or to its add row. Never to the top of the page.

## 8. Forms

*Checks: F1 to F3, F6, F7.*

- One column, a label above each field, related fields grouped in the order the user thinks.
- **Controls:** a switch for on or off applied at once, radio buttons for one of a few, a select with search for one of many, checkboxes for several, a date field that accepts typing. The full guide to choosing a control by the data is in `form-controls.md`.
- **Help the input:** field types and autofill hints, pasting allowed everywhere, formats accepted loosely and tidied on leaving.
- **Explain where needed:** what everyone needs is a line under the field, and what some need is behind an info button beside the label. See `words.md`, section 3.
- **Validate when the user leaves a field** and on submit, not while they first type. Clear the error once it is fixed.
- **The submit button names the action,** shows progress, and cannot be pressed twice. Leave it enabled and say what is missing, in place of disabling it without a reason.
- **An upload says its limits first:** kinds of file, largest size, how many.
- **A long form** has sections and a save bar that stays in view.

## 9. Saving and drafts

*Checks: F4, F5.*

| Surface | Model |
|---|---|
| Editing in place, documents, notes | Saves by itself, with a quiet "Saved" |
| A form with consequences | A button that names the action |
| Rules that run on live data | A draft, then Publish, showing what changed |

- Drafts are kept without asking, wherever something is composed, and have a home where unfinished items are listed.
- Long text has a history that can be restored.
- Undo, deleting, and review steps are in `trust.md`.

## 10. Queues

For work that arrives as a stream to be cleared. What each row says is in `work-and-views.md` section 3.

- A verdict on one key, and the next item appears at once.
- Postponing takes plain language ("tomorrow", "until I get a reply"), and the item returns marked as returned.
- A few named queues, split by rule. Each is another place to check, so seven is a sensible limit.
- In a queue that can be emptied, count what remains, and treat zero as a finish.
- Where rules or AI can pre-judge, sort the stream: "Ready to approve", "Needs review", "Ready to reject". The safe group is cleared together.
- A queue has an owner.

## 11. The inbox and notifications

- One inbox inside the app. Email and push are copies of it.
- Each item says what happened and offers the next step in place.
- Keep things to know apart from requests that wait for an answer.
- People are subscribed to what they created, what is assigned to them, and where they are mentioned. Nothing else, and never their own actions.
- Email is delayed and batched, and skipped when the item was already read. A digest arrives only when it has something in it.
- Reminders escalate on a schedule and then stop.
- Records made by an integration do not notify by default.
- Each notification links to the exact record, not to a task.
- **The bell** shows the unread count (C18), the five newest, "Mark all read", and "See all" to a page that lists every notification. Its name carries the count: "Notifications, 3 unread".
- **A notification is a real link** (it opens in a new tab and can be copied), and opening it marks it read. One with nowhere to go says what happened in full, and says that there is nothing to open.
