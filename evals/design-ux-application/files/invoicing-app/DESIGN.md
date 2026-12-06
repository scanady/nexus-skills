# Design

## Principles

Plain and neutral. A system font, a sidebar on the left, content on the right. The interface should stay out of the way of the invoice itself.

## Tokens

Tokens live in `css/tokens.css`. Colours, spacing and radii should come from tokens, not from literal values in `css/app.css`.

- Colour: surface, text, muted, border, primary, danger, success, plus one colour per invoice status.
- Spacing: a 4 px base scale, `--space-1` to `--space-6`.
- Radius: `--radius-sm` (4 px) and `--radius-md` (8 px).
- Type: system font stack, four sizes (`--font-size-sm` to `--font-size-xl`).

## Layout

Fixed 220 px sidebar with the main navigation and the account area. Content fills the rest. Below 720 px the sidebar becomes a top bar.

## Decisions

- Light theme only until v2 (decided 2026-02-10). Most of our users print or PDF their invoices and we want the screen to match the paper. Dark theme is scheduled with the v2 template redesign.
- Settings is a single page (decided 2026-03-03). Tally has six settings. An overview with sub-pages would add a click to every one of them.
