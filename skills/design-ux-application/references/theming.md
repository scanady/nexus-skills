# Theme and system

A guide to how the app's appearance is built so that it stays consistent, switches between light and dark without faults, and can be used by everyone.

This is about mechanics, not style. The brand, the palette, the typeface, and every value come from the project's visual system. See "Working With a Visual Design Skill" in `SKILL.md` for who owns what. The rules are in `checks.md`, group I and O, and are cited by ID here. This file explains them and offers ways to meet them.

## Contents

1. [Tokens](#1-tokens)
2. [Light, dark, and system](#2-light-dark-and-system)
3. [Color with jobs](#3-color-with-jobs)
4. [Type, space, and density](#4-type-space-and-density)
5. [Icons and labels](#5-icons-and-labels)
6. [Motion](#6-motion)
7. [Access](#7-access)

## 1. Tokens

*Checks: I4, I5.*

Every value that repeats is a token. A component holds no raw color, size, or layer number.

- **Two layers.** Primitives are the scales. Semantic tokens name a purpose and point at a primitive. Components use only semantic tokens.
- **Name for meaning:** `danger`, not `red`. `surface-raised`, not `gray-100`.
- **A starting set:** surfaces (base, raised, sunken, overlay), text (default, muted, disabled, on accent), lines (border, strong, focus ring), action (accent, hover, subtle), status (success, warning, danger, info), selection and hover, a spacing scale on a 4 px base, two or three radii, named layers, two or three durations, named breakpoints.
- **Keep it small,** in one source that design files and code both read, and documented well enough for a coding agent to follow.
- **A trap:** a token defined once as a reference to another token keeps its light value in dark mode. Restate such aliases for each theme, and lint for it.

## 2. Light, dark, and system

*Checks: I1 to I3.*

- **Three choices,** with System as the default. The control is in the account menu and is a command.
- **No flash.** Read the stored choice in a small script in the document head, before the first paint.
- **Stored with the account or the device,** never inside shared data the app happens to be editing.
- **Declared to the browser:** `color-scheme`, and a `theme-color` for each theme.
- **Instant.** No reload, and transitions off during the switch. On System, follow the device live.
- **Not themed:** emails, exports, printed pages.

**Dark is designed, not inverted.**
- A raised surface is lighter than what is under it. Shadows barely show, so use lightness and a hairline.
- Very dark gray and off-white, not pure black and white.
- Accents and status colors need calmer values of their own.
- Logos, illustrations, and charts need a variant or a neutral backing.
- Contrast is checked again for every pair. Passing in light says nothing about dark.

**Generated themes.** Where the app offers custom themes, generate the palette from a base color, an accent, and a contrast level, in a color space where equal steps look equal (OKLCH). The contrast level then doubles as a high-contrast setting.

## 3. Color with jobs

*Checks: I6, O5.*

Give each meaning one color, and use it nowhere else.

- **The accent** is for the primary action, the selected item, and focus. Navigation and toolbars are neutral.
- **Each category keeps its color everywhere:** bars, keys, tags, and the control that chooses it.
- **Red has one meaning,** the worst one. A count, a due date, or an invitation to act is not red.
- **Every status maps to one of a few badge kinds:** good, pending, failed, closed. No new color for a new status, or for AI.
- **Color never carries meaning alone.** Pair it with a word, an icon, or a sign.
- **A delta is colored by whether it is good,** not by its arithmetic sign. A shrinking queue is good at −8 percent.

## 4. Type, space, and density

*Checks: I5, I7.*

The values (sizes, weights, row heights, radii) belong to the visual system. What this skill asks of them:

- **A small set.** About five text sizes and two or three radii on a screen. More reads as noise, and usually means values were typed by hand.
- **Tabular figures** wherever numbers stack.
- **Labels quieter than values.**
- **Every gap is a step on one scale,** with more space between groups than inside them.
- **One default density,** with a compact choice only for data-heavy products used all day, as a personal preference.
- **Nothing shifts.** No change of size on hover, selection, or loading. A button keeps its width when its label changes.
- **Inputs look like inputs** at rest. Disabled is visibly different from read-only.
- **Shared edges.** Labels, icons, and text in the sidebar, header, and content line up. People feel it within minutes.

## 5. Icons and labels

- One icon set, one weight, one icon for each concept across the product.
- An icon alone suits actions known everywhere, or a toolbar used all day, always with a tooltip and a name.
- An icon that carries state shows that state visibly. State hidden in a tooltip is hidden.
- The visible label, the tooltip, and the name read by a screen reader are the same words.
- In a tool with many icon buttons, a setting that shows labels serves new users and experts alike.

## 6. Motion

- Motion explains: where something came from, where it went, that it responded. Otherwise remove it.
- Short, and the same everywhere: one duration for hover and focus, one for a panel, as tokens. The values belong to the visual system. Nothing in a work screen is slow enough to wait for.
- None on the fast path: moving through a list, opening a record, a keyboard command.
- A flourish belongs to an event (first paint, a change the user caused, a finish), never to hover or to something that loops.
- Off, or a fade, when the device asks for less motion. The interface accepts input while anything animates.

## 7. Access

*Checks: O1 to O10.*

Part of the work on every screen, not a pass at the end. `checks.md` group O lists what must hold. In addition:

- A custom control (a combobox, a grid, a tree, a date picker) follows the established keyboard pattern for its kind. Prefer a tested library.
- Content drawn on a canvas has no built-in accessibility. Budget for a parallel structure that assistive technology can read.
- Every chart, stepper, and status dot has a text equivalent. See `figures.md`.
- Sign-in has no puzzle or memory test, and works with password managers.
- Nothing expires without a warning and a way to extend.
- Test with the keyboard alone, with a screen reader, at 200 percent zoom, and with the device set to more contrast and less motion.
