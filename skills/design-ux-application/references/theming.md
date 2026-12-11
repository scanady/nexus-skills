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

*Checks: C17, C18, C19, I6, I8, I10, O1, O5.*

Give each meaning one color, and use it nowhere else.

- **The accent** is for the primary action, the selected item, and focus. Navigation and toolbars carry no accent: they are neutral, or the frame's color.
- **The attention color** is for what waits on this person: the count on a navigation item, the bell's count, the band with the next step (C18). It may be a second brand color. Nothing else uses it, so a glance at the sidebar says where the work is.
- **Give a kind a color when people scan or pick by it (I8).** Types of record, plans, channels: if a list mixes them, or a person chooses one, each kind gets a category color, an icon, and its name. The color lives in the kind's tag, in a bare icon beside its name, in the selected state of the control that chooses it, and in a chart's key, and stays the same everywhere. It never becomes a stripe on the card's edge or a tinted box around the icon (I9).
- **One definition per kind.** A single module or token set holds each kind's name, plural, one-line description, icon, and color classes. Screens take it from there. A second map from type to color in a component is how one type ends up purple on one screen, blue on the next, and unreadable in dark.
- **Category hues stay clear of the accent and the status hues,** so a type never reads as "done", "at risk", or "click me". Each category has a soft (the tag's fill), an ink (text and icons, 6 to 1 or more on the soft and on the page), a line (the tag's edge), and a solid (the border of a chosen option, 3 to 1 on the page), each with its own dark value.
- **A screen in one grey is flat, not calm (C17).** When every tag is grey and every button an outline, nothing shows where a group starts or which item is which kind. Spend the color roles the product has on the jobs they exist for, and make each group heading outrank the items it heads: section size, the kind's icon and name, and one line saying what the kind is. The cure is hierarchy and meaning, not more decoration: one colored tag per item does more than a colored card.
- **Red has one meaning,** the worst one. A count, a due date, or an invitation to act is not red.
- **Status colors are for exceptions (C19).** Every status maps to one of a few badge kinds: good, pending, at risk, failed, closed, and, where people have work queues, waiting on someone (the attention color). No new color for a new status, or for AI.
- **Each status and category color is a set, not one value:** a solid for fills, its foreground, an ink for text and icons, and a soft for a badge's fill, each with its own dark value. A badge is ink on soft, at 6 to 1 or more in both themes. A light fill with bright text of the same hue is the usual failure.
- **Secondary text reads as copy,** not as a hint. Aim for 7 to 1 on its surface, and never below the 4.5 to 1 floor (O1). Pale grey text is the commonest contrast failure, and it hides the lines that explain.
- **Neutrals belong to the frame.** Beside a colored frame, stock grey surfaces and lines read as unfinished. Ask the visual system for neutrals tinted from the frame's hue.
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

## 7. Decoration that says nothing

*Checks: I9.*

Generated interfaces share a look, because they repeat what was common in the examples they learned from, not what this product needs. People now read that look as "nobody decided this", and it costs trust in a product they rely on. Each pattern below is a default reached for without a reason. Use one only when the product gives the reason, and write it down.

| Pattern | Why it fails | Instead |
|---|---|---|
| A colored stripe on a card's left or top edge, often a different color per card | Locally it looks styled; across the page the colors cancel out and mean nothing. With a corner radius it bends into a hook. | No stripe. The item's kind goes in its tag; a group gets a heading. |
| An icon in a small tinted rounded square, in every card, list row, or feature | Carries no information, and is the commonest mark of a template | A bare icon beside the words it belongs to, or no icon. Icons earn their place on actions. |
| Emoji as icons, bullets, or navigation | Not a system: no weight, size, or meaning shared across the product | One icon set (section 5). Emoji belong in people's own messages. |
| Cards for every block, and cards inside cards | Equal containers flatten hierarchy; nothing reads as more important | Group with space, alignment, and headings. A card is for something that can be acted on by itself. |
| Many saturated hues on one screen, neon on dark, gradients on text, buttons, or backgrounds | Everything shouts at the same volume | Mostly neutral, a little of the category and status colors where they mean something, the accent only on the primary action (I6). |
| One hue mushed across icon, box, card, and border (a cyan icon in a pale blue box on a blue-tinted card) | No contrast, so no hierarchy | Neutral surfaces; color only where it marks a meaning. |
| Glows, blooms, frosted glass with a light 1px border, shadows behind buttons | Decoration that competes with content and hurts readability, especially in dark | Depth from surface levels and type. A button is a fill and a label. |
| Status dots on headings, navigation, or labels that have no state | Looks like data, means nothing | A dot only for a defined state, with its word beside it (O5). |
| A display serif used for every heading of a work tool because it reads as "elegant" | A trend, not a decision; it ages fast | The product's type system. A serif where the brand chose one. |
| A small uppercase label above every heading, or a sentence under every page title describing the page | Says the heading twice; the page reads as a template | The heading alone, and at most one line of context under a page title (C9) |
| Hover lifts, scaling images, and staggered fade-ins on lists | Slow, distracting, and broken when content loads outside the viewport | Motion that explains a change (section 6), or none. |
| A floating chat or AI button in a corner | Covers content, and promises a conversation the product rarely needs | The help or assistant reached from the account menu or the command menu. |

When reviewing, look for these on the screenshots at a glance before reading anything: they are found faster by eye than by any check. When building, keep them out of what you add; where the project's own components already use one, do not copy it into new screens, and report it as a finding.

## 8. Access

*Checks: O1 to O10.*

Part of the work on every screen, not a pass at the end. `checks.md` group O lists what must hold. In addition:

- A custom control (a combobox, a grid, a tree, a date picker) follows the established keyboard pattern for its kind. Prefer a tested library.
- Content drawn on a canvas has no built-in accessibility. Budget for a parallel structure that assistive technology can read.
- Every chart, stepper, and status dot has a text equivalent. See `figures.md`.
- Sign-in has no puzzle or memory test, and works with password managers.
- Nothing expires without a warning and a way to extend.
- Test with the keyboard alone, with a screen reader, at 200 percent zoom, and with the device set to more contrast and less motion.
