# Parcelwise: design

## Tokens

Every value comes from `css/tokens.css`: colour, space, radius, shadow, type size, layer, control and row sizes. No raw colour or spacing values in `css/app.css` or in scripts. Each token is named for its meaning (`--color-text`, `--color-danger`, `--space-3`, `--radius-control`), with a light set and a dark set. Theme is Light, Dark or System (default), stored in `localStorage['parcelwise.theme']` and applied before first paint.

## Components

### `.btn`
The default button. Names its action ("Mark as shipped", "Clear filters"). `.btn-icon` is a square variant for a single glyph and must still have an accessible name.

### `.btn-primary`
The one main action of a view. At most one per region.

### `.btn-danger`
For an action that cannot be undone. It appears on the control that starts the action and on the confirm button of the review panel.

### `.badge`
Status as text, never colour alone: Paid, Shipped, Refunded, Cancelled. Create with `ui.badge(status)`.

### `ui.toast(message, { undo })`
A short confirmation in a polite live region. Pass `undo` when the action can be reversed; the toast then shows an Undo button.

### `ui.openReview({ title, effects, note, reason, confirmLabel, onConfirm })`
A focus-trapped dialog that lists exactly what will happen. While `onConfirm` is pending the button shows progress and is disabled. If it rejects, the server's message appears in the panel and nothing the person typed is lost. On success the panel closes and a receipt toast shows the string that `onConfirm` resolved with. Esc closes it and focus returns to the opener.

**Anything that cannot be undone goes through `ui.openReview`, with effects that state exactly what will happen and a confirm label that names the action and the amount. Anything that can be undone acts at once and offers Undo in a toast. We do not use `confirm()`.**

## Formatting

Money goes through `fmt.money`. Dates go through `fmt.date` (and `fmt.dateTime` for timestamps). Copy is sentence case.

## Lists

Filters, search and page live in the address so Back restores them. Rows are 32 px. The table header is sticky and only the page scrolls; on narrow screens the table scrolls sideways inside its own labelled frame. Loading shows skeleton rows, an empty result says what happened and offers "Clear filters", and a load error is shown inline with "Try again".

## Decisions

1. Sentence case everywhere, including navigation labels (decided 2026-05-12). We localise into German and French, where title case does not exist, and one rule is easier to keep.
2. Compact rows, 32 px (decided 2026-06-02). Agents work a list of 150+ orders all day and asked for more rows per screen.
