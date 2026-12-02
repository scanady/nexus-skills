# Speed, feedback, and states

A guide to how fast the app answers, how it shows waiting, how it reports what happened, and what a screen shows when things are not normal.

The rules are in `checks.md`, group G, and are cited by ID here. This file explains them and offers ways to meet them.

## Contents

1. [The response budget](#1-the-response-budget)
2. [Showing the change first](#2-showing-the-change-first)
3. [Loading and slow work](#3-loading-and-slow-work)
4. [Messages](#4-messages)
5. [The states of a screen](#5-the-states-of-a-screen)
6. [First run](#6-first-run)
7. [The finish](#7-the-finish)
8. [Other people, live](#8-other-people-live)

## 1. The response budget

*Checks: G1.*

| Interaction | Budget | How |
|---|---|---|
| A key, a click, a selection, opening a menu, the next item | Under 100 ms. Aim for 50. | Change the screen from what the browser already holds |
| Hover and focus | Short, and the same everywhere | One token, from the visual system |
| A view that needs the server | The frame at once, content within a second | Show what is known and fill in the rest |
| Work over a second | Progress, with what is happening | A status line |
| Work over ten seconds | In the background | Let the user leave, and tell them when it is done |

- Measure the share of interactions under budget, not the average. An average hides the slow tail people remember.
- Any action that freezes the interface for over 100 ms is a defect.
- Load time should follow what the user sees, not the size of the data behind it.
- A change that makes a common interaction slower is a regression like any other.

## 2. Showing the change first

*Checks: G3, K6.*

- A reversible change (take, assign, mark, edit) shows at once and is sent after. If the server refuses, the old value returns with the reason beside it.
- Failed sends are queued and retried. A small count shows only when the queue grows.
- **Never for a commitment.** A payment, a decision, a send, or a change of access shows progress and then the server's answer. The screen does not claim an outcome the server has not recorded.
- State the rule for two people editing one value. Most-recent-wins suits a status. For text and amounts, merge or warn.
- If the app does not truly work offline, say so, and do not accept edits it may lose.

## 3. Loading and slow work

*Checks: G2, G4.*

- The shell appears first, on every load. Never a blank page or a lone spinner.
- Placeholders take the shape and place of the content, so nothing jumps.
- A wait under about 300 ms shows nothing.
- When refreshing or filtering, what is there stays, dimmed, until the new content arrives.
- Slow work says what it is doing in words that change, can be cancelled, shows partial results when they are useful, and keeps what was done if it fails partway.
- Text that streams in arrives at a steady pace and never shows half-formed markup.
- Figures that take longer than the rest are covered in `figures.md` section 8.

## 4. Messages

*Checks: G6.*

| Message | For | Notes |
|---|---|---|
| **Inline** | A problem with one field or item | Beside it, until fixed |
| **Toast** | An action that finished | One line, with Undo or a link. Leaves after a few seconds, and stays while hovered or focused. |
| **Banner** | A condition on the page or the app | Stays until resolved |
| **Dialog** | A decision needed now | Never for news |

- An error is never only a toast. It sits beside what failed.
- A toast never covers a control the user is about to use: it sits clear of any sticky bar and of the primary action. A toast that carries the only Undo stays long enough to be noticed and reached by keyboard, and the same undo is on Mod+Z.
- Success is quiet. When the result is already visible, no message is needed.
- Several results of one action are one message: "3 sent, 1 failed".
- Nothing interrupts typing.

## 5. The states of a screen

*Checks: G5, G7.*

Design each for every screen with data.

| State | Shows |
|---|---|
| **First use** | What belongs here and one action to add it, or content that teaches |
| **Loading** | The frame, and placeholders shaped like the content |
| **Loaded** | The normal case, tested with the longest and shortest real content |
| **Partial** | What arrived, what did not, and a way to retry that part |
| **No results** | Which filter is active, and a way to clear it |
| **Error** | What failed, why if known, and "Try again". The rest of the app still works. |
| **No access** | That permission is missing, who can grant it, and a way to ask |
| **Read-only** | Why, and who can change it |
| **Too much** | Thousands of rows, a name of two hundred characters: still usable |
| **Stale** | When the data was last updated |
| **Finished** | That the work is done, and what could come next |

- **Hide or disable?** Hide what this role can never use. Disable, with a reason, what is unavailable only now.
- **"Not sure" is a state.** When automation cannot decide, it says so with a reason and hands over to a person.
- **A missing value stays blank.** No guess, and no zero.
- **Sample data says it is sample data,** in words, until real data replaces it.

## 6. First run

*Checks: G8.*

- **Value before setup.** In order of strength: fill the app from a source the user already has; open the real product with a few starter items; offer a live demo with believable data and no gate.
- **No tour.** One team that tested checklists, tooltips, and timed nudges measured no effect from any of them.
- **Ask only what the first screen needs.**
- **Teach the two actions that produce the core result,** somewhere safe to try them. One team that cut its lesson to two keys raised activation from 40 to 50 percent.
- **If setup matters, make it a real screen** with good defaults already chosen. A checklist in a corner is not finished: one team moved completion from 30 percent to over 98 by making it a required step.
- **Invited people skip all of it** and land on what they were invited to.

## 7. The finish

A queue at zero, a setup completed, a long task ended: say so, and offer the likely next thing. One moment of delight is allowed here, because it is rare and earned. Points and badges weaken the satisfaction of the work itself. Match the audience: what suits a consumer tool is wrong beside a failed payment.

## 8. Other people, live

Only where several people work on the same thing.

- Updates arrive without a refresh.
- Show who is here: avatars on the record, a named highlight on a table cell, a cursor in a document.
- Following someone's view replaces screen sharing.
- People with view access can still follow, comment, and react.
- Past a stated number of people, the app degrades in a defined way and says which.
- Where people rarely meet on one record, presence is noise.
