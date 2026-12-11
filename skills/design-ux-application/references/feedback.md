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
7. [A setup guide](#7-a-setup-guide)
8. [The finish](#8-the-finish)
9. [Other people, live](#9-other-people-live)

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
- **No tour.** One team that tested checklists of features to try, tooltips, and timed nudges measured no effect from any of them. A setup guide is a different thing: it lists work the product cannot run without (section 7).
- **Ask only what the first screen needs.**
- **Teach the two actions that produce the core result,** somewhere safe to try them. One team that cut its lesson to two keys raised activation from 40 to 50 percent.
- **If setup matters, make it real work with good defaults already chosen,** and make the tasks the product depends on required for the commitment they serve. A checklist in a corner that nothing depends on stays unfinished: one team moved completion from 30 percent to over 98 by making it a required step. Section 7 shows the guide.
- **Invited people skip all of it** and land on what they were invited to.

## 7. A setup guide

*Checks: G7, G9, G10, C13, C18.*

Some setup only the person can do: connect a payment account, invite the team, set their hours, publish. A setup guide lists that work and leads to it. It teaches nothing about the interface: every task in it changes what the product can do.

**The tasks**

- **Done is read from the data.** A task turns done when the thing exists (the hours are set, the account can take payments), not when a box is ticked. Read the guide again whenever the person moves to another screen, because other screens change it. Only a task the data cannot show (reviewing a page, accepting terms) takes the person's word, and it says so.
- **Each task links to the screen that does it,** with a verb ("Set your hours") and one sentence: what it is, and what is true once it is done ("Nobody can book you outside them"). The guide holds no copy of the form.
- **Required apart from optional.** A required task cannot be skipped. An optional task's skip button says what skipping means for this person ("I won't take clients myself", "Clients pay me another way"), never only "Skip". A skipped task counts as finished.
- **A task that cannot start yet says what opens it** (G7), in words for the person who reads it. A person who approves their own work is never told to wait for an approver.
- **Grouped by outcome:** a few groups of two or three tasks ("Your team", "Getting paid", "Go live"), ending with the commitment the setup exists for. About a dozen tasks in all.
- **Finished tasks fold** to their title, so what is left stands out.
- **An outside service is a task too.** Connecting a payment or calendar provider shows the provider's real state: what it still asks for, by when, and the button that resolves it. What customers see changes only through a confirmed action ("Start taking card payments"), never as a side effect of connecting.

**Where it lives.** One guide and one count, shown at three sizes from one source:

| Size | Where | Shows |
|---|---|---|
| The entry | Docked at the foot of the sidebar. On a phone, in the "More" menu. | "Setup guide", "4 of 11 done", and a thin bar. With the sidebar collapsed to icons, a progress ring named "Setup guide, 4 of 11". |
| The panel | A side panel opened from the entry | Every task with its action, the progress, "Hide setup guide", and "Open full guide". Following a task's link closes it. |
| The page | Its own address | The whole guide, for working through it, and the way back after hiding it |

- **The home carries one card: the next task,** its button, and the progress. The card shrinks as the work does: what is left, then one row with the last task, then nothing. It never repeats the guide.
- **The person's stage decides where the card sits.** For a new account, the next task is the home's next step. For a person already doing the work, it sits below the day's work: an optional task never pushes a waiting customer down.
- **It never floats over the work,** and it is never offered in a banner, a card, a floating button, and a menu at once (`work-and-views.md` section 5). One docked entry and one card on the home are the most.
- **Hiding is reversible, and says how:** "Setup guide hidden. Show it again from the setup card on your home page." Finishing removes the entry, the panel, and the card. The page keeps its address.
- **One person, one guide.** A person who holds two roles (the owner who also does the work) gets one guide with one count, and a task both roles share appears once.

**Before a commitment (G10).** A checklist that stands before publish, launch, or submit sorts what it finds by effect, and names each group for it:

| Group | Says |
|---|---|
| Fix before publishing | "Publishing is blocked until these are fixed." Each item links to its fix. |
| Worth improving | "These do not stop you publishing, but visitors will notice them." A long group shows four and "Show all 12". |
| Nothing to fix | The next step: "Publish it, then launch." |

- The number that blocks shows beside the commitment's button, so the person sees it before pressing.
- Where two commitments look alike (publish a version, launch the site), say in one line what each changes and what it leaves alone.
- The server refuses what the checklist blocks. The checklist explains the refusal; it does not replace it.

## 8. The finish

A queue at zero, a setup completed, a long task ended: say so, and offer the likely next thing. One moment of delight is allowed here, because it is rare and earned. Points and badges weaken the satisfaction of the work itself. Match the audience: what suits a consumer tool is wrong beside a failed payment.

## 9. Other people, live

Only where several people work on the same thing.

- Updates arrive without a refresh.
- Show who is here: avatars on the record, a named highlight on a table cell, a cursor in a document.
- Following someone's view replaces screen sharing.
- People with view access can still follow, comment, and react.
- Past a stated number of people, the app degrades in a defined way and says which.
- Where people rarely meet on one record, presence is noise.
