# Words

A guide to naming, capitalization, messages, and formats. Settle these once, write them in the spec, and apply them to every screen and every server message.

The rules are in `checks.md`, group J, and are cited by ID here. This file explains them and offers ways to meet them.

## Contents

1. [Naming](#1-naming)
2. [Capitalization and punctuation](#2-capitalization-and-punctuation)
3. [Titles, buttons, and labels](#3-titles-buttons-and-labels)
4. [Messages](#4-messages)
5. [Dates and times](#5-dates-and-times)
6. [Numbers and money](#6-numbers-and-money)
7. [Long text](#7-long-text)
8. [Tone](#8-tone)
9. [Ready for other languages](#9-ready-for-other-languages)
10. [The glossary](#10-the-glossary)

## 1. Naming

*Checks: J3.*

- **Plain nouns for things.** If the user already has a word, use it: "payment every month", not the internal term.
- **One word for each concept, and one concept for each word,** in the navigation, settings, emails, and errors.
- **Plural in navigation, singular for one.** The section is "Projects". The button is "Create project".
- **Lowercase in running text:** "This project has 3 open issues."
- **Verbs for what the user achieves:** "Mark done" if done is what they mean. Accept the other word in search.
- **Feature names are plain descriptions** where possible. A coined name has to be taught.
- **Let customers rename** the objects they think of differently, and then use their word everywhere.
- **A default name describes the thing:** "Open issues, by assignee", not "Untitled view".

**A shared vocabulary.** Some concepts appear in every app. Pick the word once, across all of a company's products.

| Concept | Use | Not |
|---|---|---|
| Ending and starting a session | Sign out, Sign in | Log out, Login |
| The person's own work | One name everywhere | Home, Dashboard, and Inbox for one thing |
| Finding records of a kind | Find a {record} | Different words in different products |
| Creating a record | New {record}, or the field's own verb | Create, Add, and New mixed |
| What happened to a record | History | Timeline and Activity for the same thing |
| The people who use the product | People | Users, Access |
| An AI helper, and a human with a similar title | Two different words | One word for both |

## 2. Capitalization and punctuation

*Checks: J1, J2, J5.*

Two cases, each with one job (J1, J2).

- **Navigation labels are in Title Case:** sidebar items and navigation groups, the names of places. "Open Requests", "Find a Request". Small words (a, an, the, of, for, to) stay lower case. A place then reads as a name.
- **Everything else is in sentence case:** page titles, headings, tabs, buttons, menu items, column headers, labels, messages. A button reads "Send invoice", "Sign up", "Try again", never "Send Invoice". "Find a request" is the heading of the page that the item "Find a Request" opens. Sentence case reads faster, needs no rule about small words, and lets real names stand out.
- **Hold it.** A mix with no rule is the commonest sign of an app nobody edited. A product that already uses one case everywhere, consistently, keeps it and records that as its rule.
- All capitals only for a very short label above a group, if the design system has that style.
- Text the user typed is shown as typed.

**Punctuation.** No full stop on a title, heading, label, button, or one-line message. A question mark on a dialog title that asks. No exclamation marks. An ellipsis (`…`) on a command that needs more input before it acts. Quotation marks around a name the user gave. A minus sign, not a hyphen, for a negative number.

## 3. Titles, buttons, and labels

*Checks: J4, F1, F7.*

- **One title per page,** the same word as the navigation item and the tab.
- **A heading describes what is below,** in one to four words, and may name state and action together: "Ready to approve".
- **A headline covers all of what is below it (J9),** not one part: no headline about one income source above a list of several. No parenthetical qualifiers in a headline or lead sentence: "(middle assumptions)", "(1 in 10)". Say the qualifier once where it is introduced, or leave it out.
- **A dialog title names the task or asks the question.** Never "Confirm" or "Are you sure?".
- **A button is verb plus noun,** says how many ("Delete 3 records"), and repeats the dialog's verb. Cancel is always "Cancel", except where the action itself is a cancellation: then the other button says what is kept ("Keep appointment").
- **The same action has the same name** in the button, the menu, the command list, and the documentation.
- **A label is a noun,** visible, above its field. A placeholder is an example and never the label.
- **Help text** is one sentence under the field, saying what the user cannot guess. What only some users need goes behind an info button (below).
- **Mark the minority:** optional fields if most are required, required ones if most are optional.
- **A tooltip names the control and its shortcut.** It never holds something the user must know.

**Where help goes (F7).** First try a clearer label. If help is still needed, choose by who needs it:

| The user needs | Put it |
|---|---|
| Something most people need to answer: a format, a limit, a consequence | One line under the field, always visible |
| Something some people need: what a term means, why it is asked, where to find the value, what a section covers | An info button beside the label or heading |
| The name or shortcut of an icon button | A tooltip on the button |
| More than a few sentences | A "Learn more" link in the help, to a page in a new tab |
| What went wrong | An error under the field (F2), never in a tip |

**The info button:**

- **A visible icon, one style everywhere,** right after the label or section heading. Hovering may open it too, but hover on a bare label is never the only way: nobody can see that help is there, and touch has no hover (N5).
- **A real button with its own name,** "About tax ID", outside the `<label>` so a click does not also focus the field. It says whether it is open (`aria-expanded`), and meets the target sizes (O10, N3).
- **A small popover beside the field,** not a dialog or a new page, and not covering the field. Esc or a click outside closes it. Opened by hover, it stays while the pointer is over it.
- **One to three short sentences that add something.** "Enter your city of birth" beside "City of birth" is noise. "The 9-digit number on your IRS letter. We use it to file your 1099." is help.
- **Few of them.** An icon on every field hides the ones that matter, and shows that the labels need work. A product used all day needs fewer than a form filled in once a year.

## 4. Messages

*Checks: J7, G6.*

**Errors** say what happened and what to do next: "This file is larger than 20 MB. Choose a smaller file." They do not blame, apologize at length, or show a code alone.

**Confirmations** ask the question and name the thing in the title, state the consequence in one sentence, and name the action on the button.

**Success** is a short past participle with an undo or a link: "Invoice sent".

**Empty states** say in one sentence what belongs here, with one button to add it.

**Limits** are stated plainly: "This cannot be undone", "This takes a few minutes".

**Messages written by the server.** A screen often shows the server's message as it is, so these rules bind server messages, notices, and emails as much as the screens.

- **No system speak.** Never name a module, service, database, queue, or provider. Say what is true for the reader: "Your document will be ready shortly".
- **No field names, codes, or ids in a sentence.** Use the name and the number a person knows.
- **No engine or AI jargon** for customers. Say what was decided and why.
- **Know the reader.** Wording for customers explains a necessary term the first time. Wording for staff may use the field's terms, never the system's.
- **Logs are different.** They may name systems and codes, and are not shown as content.

## 5. Dates and times

*Checks: J6, E7.*

- **Recent times are relative** ("5 min ago", "Yesterday at 14:10"), with the exact time on hover. After about a week, the date.
- **Never an all-numeric date in text.** 03/04/25 is two different days to two readers.
- **Two styles, by place.** In a sentence, the month in full: "November 16, 2026". In a field, the short month: "Nov 16, 2026".
- **One format in a column.**
- **Times in the user's zone,** with the zone named where people in different zones read the same thing. Until the zone is known, hold the time's place; never show it in the server's zone first.
- **A date without a time** (a due date) never shifts by a day across zones.
- **Typing a date** accepts "tomorrow", "next Fri", and "3d".
- **One formatter for the whole product.** No screen formats a date or number its own way, and none relies on the browser's default locale.

## 6. Numbers and money

*Checks: J8.*

- Digits grouped by locale. In tables, right-aligned in tabular figures, with the same decimals down a column.
- Money has its currency, and the code wherever more than one can appear.
- Negative amounts have a minus sign, and do not rely on red.
- Counts agree with their noun: "1 record", "3 records", "No records".
- Zero and missing differ: `0` for zero, a dash for no value.
- A number is never truncated.
- Precision, shortened figures, and the wording of changes are in `figures.md`.

## 7. Long text

- In a list, one line with an ellipsis at the end, and the full value on hover and to screen readers. A name may wrap to two lines before it is cut.
- Cut in the middle where the end matters: file names, ids.
- On the record's own page, nothing is cut.
- Design for the longest real value and the shortest.
- Buttons and tabs do not truncate. Shorten the label.

## 8. Tone

- Speak to the user as "you". The product does not call itself "I".
- Plain words, present tense, active voice.
- Calm. The interface states facts. It does not cheer, scold, or joke about a mistake.
- Brief. See `work-and-views.md` section 7.
- Honest about limits and about what the product did by itself.

## 9. Ready for other languages

Every string comes from one place and none is assembled from fragments. Leave room for text a third longer. Format with the platform's locale tools. Use layout that follows the reading direction. No text in images.

## 10. The glossary

Keep a short table with the spec: each term, what it means, and what it must not be called. Include the verbs: what "archive", "delete", "remove", and "close" each mean here. Add a row before the first screen that uses a new concept. Reviews check screens against it.
