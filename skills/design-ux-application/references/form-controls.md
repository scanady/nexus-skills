# Choosing a form control

A guide to picking the input for a field from the data it collects. The wrong control is one of the commonest causes of slow, error-prone forms.

The rules for forms are in `checks.md`, group F, and are cited by ID here. Layout, validation, and saving are in `records.md`.

## 1. Ask about the data first

1. What is the value: one of a set, several of a set, a number, text, a date, a file?
2. Is the set known and fixed, or can the user add to it?
3. **How many options are there?** This decides more than anything else.
4. Does the user need to compare the options, or do they already know the answer?
5. How often is the field filled: once at sign-up, or all day?
6. Does the choice apply at once, or only when the form is submitted?

## 2. Choosing among options

| Options | One answer | Several answers |
|---|---|---|
| 2 | A switch if it applies at once. Two radio buttons if it waits for submit. | A checkbox |
| 3 to 5 | Radio buttons, or a segmented control for a view switch | Checkboxes |
| 6 to 20 | A select | A menu of checkboxes with "Select all" and a count |
| Over 20 | A select with search | A menu of checkboxes with search |
| Over 50 | Search that asks the server as the user types | A tag field with search, or two lists side by side (available and chosen) |
| A hierarchy | A tree, or stepped columns | A tree with checkboxes |
| The user may add new ones | A tag field with suggestions | A tag field with suggestions |

- **Five** is where radio buttons and checkboxes get hard to scan. **Twenty** is where a plain select gets painful to scroll, so add search.
- **Radio buttons beat a select** when there are few options, because every option is visible and comparison is possible. A select with three options hides them behind a click.
- **A switch means "now".** Use it only when the change applies at once. In a form with a submit button, use a radio or a checkbox, so the user understands the value is staged (F4).
- **Cards as radio buttons** suit a choice that needs a description: a plan, a method. Five at most.
- **A menu of checkboxes** shows what is chosen on its face: up to three as chips, then "4 selected". A closed control that hides how many are chosen is a fault.
- **Search in a list** matches as the user types, highlights the match, shows recent choices when empty, and says "No matches" with a way forward.
- **A tag field** makes a tag on comma, Enter, or Tab. Backspace on an empty field removes the last one. A bad tag is marked with the reason.
- **Two lists side by side** suit a long list where seeing what is chosen matters: permissions, columns. Not for fewer than twenty, and not on a phone.

## 3. Numbers

| Control | For |
|---|---|
| A number field | An exact value: quantity, price, age. Typing is always allowed. |
| Plus and minus buttons | Small whole-number changes, beside a field that can be typed in |
| A slider | A rough value in a range, where the feedback is visual: volume, zoom |
| A slider with two handles | A range between two limits |
| A rating | A judgement on a fixed scale, with the number shown beside the stars |

- A slider always shows its current value as a number, has its limits labeled, and has a field beside it when the exact value matters. Never use a slider for a value that must be exact.
- A number field does not change when the page is scrolled over it.
- Money shows its currency beside the field, not inside the value.

## 4. Text

| Control | For |
|---|---|
| One line | A short free value: a name, a title |
| Several lines | Anything over a sentence. It grows as it fills, to a limit. |
| A formatted field | A known pattern: a phone number, a card number. Accept any spacing and tidy it on leaving. |
| A password field | With a control to show it |
| A search field | With a clear button once it holds text |
| A rich editor | Only where formatting is truly needed. Plain text is faster and more predictable. |
| A field with mentions | Text that refers to people or records, with a list that opens on `@` |

- Pasting is always allowed, including into passwords and codes.
- Each field carries its type and autofill hint, so phones show the right keyboard and browsers fill what they know.
- A length limit shows a count, and warns before the limit, not at it.
- A known set is never free text. A country typed by hand is misspelled in a hundred ways.

## 5. Dates and times

| Control | For |
|---|---|
| A date field that takes typing, with a calendar | Most single dates |
| Typed parts (day, month, year) | A date the user knows by heart: a birthday, an expiry |
| A range on a two-month calendar | A start and an end |
| Named ranges | "Last 7 days", "This month", "Quarter to date", on any view of figures |
| Plain words | "next Friday", "in 2 weeks", for people who use the product all day |
| Separate date and time | Easier than one combined control, above all on a phone |

- Show the expected format, and show dates in the product's one format once entered (J6). A browser's built-in date field shows the browser's own format: acceptable where the date is only entered, and a fault where it is also read back.
- Dates that cannot be right are unavailable: the past for a future event.
- Default to the likeliest value, not an empty field.

## 6. Files

- Say the limits first: kinds of file, largest size, how many.
- A drop area always has a "browse" button as well. Dragging is not discoverable, and does not exist on a phone.
- Show progress for each file, and let each be cancelled.
- Show a preview for an image, and offer cropping where a shape is required.
- On a phone, offer the camera for a receipt or a document.
- Accept a paste of a screenshot where screenshots are the usual input.

## 7. Particular cases

| Field | Use |
|---|---|
| An address | One field that suggests whole addresses, filling the parts |
| A phone number | A country chosen from the user's region, formatted as typed |
| A one-time code | One field that takes a paste and the phone's autofill |
| A color | The product's own colors first, a custom picker second |
| Roles and permissions | A grid of capabilities against roles |
| A signature | Type, draw, or upload |

## 8. When a form has many fields

Past about ten fields, structure matters more than the controls.

- Show only the fields the current decision needs. Reveal a field when an earlier answer makes it relevant.
- Group fields under headings, about seven to a group.
- Put what one user in ten needs behind "Advanced".
- Give every field that can have one a default (F3).
- Split into steps only when the stages are truly distinct, and never ask again for what an earlier step was given (F6).
- End a high-stakes form with a read-only summary before the button. See `trust.md`, the review step.

## 9. On a phone

- Prefer the system's own pickers for a select and a date. They are faster and familiar.
- A long list of radio buttons or checkboxes becomes a picker.
- Two columns of fields become one.
- Controls are 44 px or more, and nothing depends on hover (N3, N5).

## 10. Common mistakes

| Mistake | Use |
|---|---|
| Fifteen radio buttons | A select, with search past twenty |
| A select with three options | Radio buttons |
| Checkboxes for a choice of one | Radio buttons |
| A select of fifty with no search | A select with search |
| A slider for an exact number | A number field |
| Free text for a known set | A select with search |
| Separate boxes for the parts of an address | One field that suggests addresses |
| A switch in a form that needs submitting | A checkbox or radio buttons |
| A select that submits when changed | A button, or saving with undo |
| A placeholder as the label | A label above the field (F1) |
| Format or limits hidden in a tooltip | A line under the field (F7) |
| Help that opens only on hover over the label | An info button beside the label (F7) |
| Pasting blocked on a password | Allow it |
