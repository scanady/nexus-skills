# Work and views

A guide to shaping the process an app carries, and the views it is seen through, so that every screen leads with where the work is heading and what the person does next.

The rules are in `checks.md`, group C, and are cited by ID here. This file explains them and offers ways to meet them. This file gives the model and the reasons.

## Contents

1. [Design the process first](#1-design-the-process-first)
2. [The outcome frame](#2-the-outcome-frame)
3. [A person's work](#3-a-persons-work)
4. [Who does each piece](#4-who-does-each-piece)
5. [One job per view](#5-one-job-per-view)
6. [Where everything else goes](#6-where-everything-else-goes)
7. [Say less](#7-say-less)
8. [Act where you look](#8-act-where-you-look)
9. [Try it before you keep it](#9-try-it-before-you-keep-it)
10. [The server says what is allowed](#10-the-server-says-what-is-allowed)
11. [Never stuck](#11-never-stuck)

## 1. Design the process first

A screen is the last answer to "how does this get done?". Ask the earlier questions first.

- **Design for how the work should be done,** not how it is done today. Start from the result and the path with no stops. Do not carry over a habit: typing again what another system holds, a form where checked data will do, an open-ended "pending" in place of a named wait.
- **Resolve in this order:** the customer does it themselves, the system resolves what it can, an AI helper prepares or completes a step within what it is allowed, and a person handles the exception and the judgement.
- **A staff screen is for the exception and the judgement.** A step the customer or the system could take is not a form for staff.
- **Every step that needs a person says why:** a rule, a risk, a value, or an uncertainty.
- **Every wait has a name:** what it waits for, who acts, and by when.
- **Organize around the person being served,** not the organization's records. Staff find a customer in one search, see everything that customer has and what each thing needs, and act in one place.

## 2. The outcome frame

*Checks: C5.*

A record in progress opens with the same frame, in this order. Each part is a field, not a sentence.

| Part | Shows | Example |
|---|---|---|
| **Outcome** | What the record is working toward. Once finished, what it came to. | "Decision and payment". Later: "Paid and closed". |
| **Stage** | Where it is on the way, with the days in this stage | Received › Reviewed › **Decided** › Paid |
| **Next step** | The one primary button, with who it waits on and when it is due | "Approve payment", due Friday |
| **Waiting on** | Each other open piece of work: its actor, since when, due when | "The customer: proof of address, due Mar 16" |
| **Blockers** | What stops the record, what clears it, and a link to where | "No bank details. Add them in Payment." |

- The frame sits above the tabs, on every tab. The record's data sits below and serves it.
- The next step is the header's only primary button. When it belongs to someone else, there is no primary button, and the frame says who has it.
- The server works out the stage, the next step, the actors, and the blockers.
- How the frame looks is open: a header band, a card, a stepper with a line of text. What it says is not.

## 3. A person's work

*Checks: C7, C11, C13, C18, C20.*

A person's list of work is a list of things to decide or do, in their words. It is not a list of records or of system tasks.

- **One row per record.** Fold every piece of work a person has on a record into one row. Three tasks on one case are one row, with the others shown as what blocks it.
- **The title is in the person's words:** "Approve or decline Elena Brennan's request".
- **The row carries what is needed to act:** why it is here, the due day, what it holds up, the outcomes on offer.
- **Ordered by due day,** with what needs the person now first.
- **What can wait is folded (C20)** behind its count: "6 more can wait", opening in place. When nothing is urgent, the folded list becomes the list, under a heading that says so ("When you have a moment").
- **Many of one kind fold into one row (C20):** "Reply to 4 inquiries", with who ("Ana Ruiz, Ben Cole and 2 more") and how long the oldest has waited, linking to their list.
- **The row names its action in the person's verb:** Reply, Confirm, Assign, Book. Never "Open". The whole row is one link. A second control on the row is a real button only where it acts in place, and its error shows under the row.
- **Work that moves without the person is one line:** "12 moving without you", with a link.
- **The work happens in the record,** through the record's own commands. A separate screen for each kind of task is rarely needed.
- **A judgement is asked as a question** with set answers, each opening the outcomes it allows. A recommendation sits below it and never pre-selects the answer.
- **Routine steps are settings.** A step that needs a person only out of habit runs by itself, and becomes work only when a named rule stops it. That rule is shown as the reason.
- **One count, defined once.** The navigation, the bell, and the list count the same rows. Show a count only when it is known. An area's count in the navigation is the sum of its pages' counts, and a person who works in two places sees the other place's count on the control that switches to it (B8). How counts look is in C18.
- **The next step has one ordered rule (C13).** Write the precedence as one list in one function, first match wins (a session today, then a payment owed, then a booking to make), so the home, the list, and the email agree, and the rule can be tested. The top item shows once, as the home's next-step band, and the list below leaves it out. With nothing waiting, the band says so: "You're all caught up".

## 4. Who does each piece

*Checks: C8, L3.*

Design one screen for every mix of people and automation. More automation changes who does a piece of work. It does not change the screen.

- Every open piece of work names its actor, with an icon and words: a named person, automation (which rule), the customer, an outside system, an AI helper.
- Work done without a person is visible on the record, with what acted and why.
- As automation takes more, the screen moves from doing to supervising: what was done, by what, and the exceptions left to decide.
- Without the automation the screen is complete. A feature the customer does not have leaves no gap and no advertisement in a work screen.

## 5. One job per view

*Checks: C1 to C4, C6, C10.*

Every view does one job and answers one question: "What needs me now?", "Where is this request?", "How did the team do this month?".

- **Write the question down.** It is the test for everything on the view.
- **Three sections at most** below the page header. A fourth section means a second job. A section is a region with its own purpose and heading: a list, a panel, a side rail, a group of charts. On a record, the outcome frame is part of the header.
- **The job is on the first screen.** A list may run on. A stack of sections may not.
- **Each record and each fact once.** A summary above a full list of the same records is one too many. A count links to the list it counts and does not repeat it.
- **A record's tab is a view too.** A tab with more than three sections becomes two tabs.
- **Tabs divide a record, not a home.** A home does not hide its job behind tabs or stack its neighbors' jobs under it.
- **One home per job.** Everything about one job lives in one place, and links about it lead there. Nothing opens a second door.
- **One call to action, offered once.** A prompt such as "Finish setting up" appears in one place on a page, not in the banner, the empty state, and the sidebar at once.

A view that stacks four or more sections and scrolls for pages is several views pretending to be one.

## 6. Where everything else goes

| Content | Goes to | Not |
|---|---|---|
| Notifications and recent activity | The bell and its page | A section on a home |
| What runs without a person | One line with the count, and a link | A section that lists it |
| Another job's content | Its own address | Another stacked section |
| One item's detail | Its page, a side panel, or a disclosure under its row | Opened for every item at once |
| Reference read now and then | A disclosure, or a tab on the record | Always open |
| The detail behind a number | A drill-down from the number | An item in the navigation |
| A consequence needed once | The dialog the action opens | Beside the button |
| Codes, ids, technical names | Behind "Technical details" | In the content |

## 7. Say less

*Checks: C9.*

Each explanatory sentence may be accurate. Together they bury the one that matters.

- **A sentence earns its place.** It changes what the person does next or prevents a likely mistake. Otherwise it goes, or moves behind a disclosure.
- **One sentence per element.** A second fact becomes a field, a list item, or a badge.
- **Lists are lists.** Payees with amounts, failed checks, the effects of an action. Never run together in a sentence.
- **Problems where they are.** A failed check shows at the field or row it concerns, with its action.
- **Quiet when fine.** One status line: "Checks pass", "Saved". Never a list of things that are fine.
- **Explanations on demand.** A concept needed once sits behind a "Why?" or an info button that opens by keyboard and touch (F7; how to build it is in `words.md`, section 3). A hover tooltip alone is not enough.
- **Say it once.** No subtitle that repeats its heading. No banner that repeats what a check already enforces.
- **Draw what can be drawn:** a range, a split, a sequence of steps. The number stays beside it, and the sentence becomes its accessible label.
- **A menu lists what the state allows.** A command the record's state rules out is not listed. One that a check blocks, or the person's role cannot run, stays, with its reason on demand.

**What stays:** words that change a decision. What an action will do. A reason someone gave. Why something was refused. Nothing is removed from reach, only from the first glance, and reasons and evidence remain one disclosure away.

## 8. Act where you look

- Every display of a result offers the control that changes it, or one click to that control.
- An action sits beside the fact that calls for it: a returned payment with "Check payment details". When no fact applies, nothing is shown. There is no standing list of suggested actions.
- A control for one item sits on that item: a visibility switch on each section, not a "Visibility settings" page.
- The record in front of the person is edited in place.

## 9. Try it before you keep it

For a decision whose effect is hard to predict: a plan, a price, a rule, a schedule.

- Changes go to a draft that only this person sees. Moving a control shows the effect at once, as "was" and "now".
- The current value is marked on the control, so the way back is visible.
- Keeping the draft is a named action: "Keep these changes", "Make this the plan". One control discards it.
- A rule that will run on real data is tried on real examples first.
- When many things could be changed, the few that move the result most are ranked, with what each does.
- A decision is recorded with its reason and with when to look at it again.

## 10. The server says what is allowed

*Checks: K4.*

The interface shows and does nothing the server cannot.

- Each record arrives with its actions: every command, whether this person may run it now, and if not, a plain reason and its kind (the state rules it out, a check blocks it, or the role cannot).
- The screen copies no rules. It does not decide who may do what, what stage a record is in, or what an action will cause. Copied rules drift, and then the screen offers what the server refuses.
- A preview comes from the code that will act.
- A sentence that explains, predicts, or recommends comes from the server, so every screen and channel says the same thing. The screen owns labels, counts, empty states, and formatting.

## 11. Never stuck

*Checks: C12 to C16.*

The product should steer the work so the person thinks about the work, not the mechanics. Nobody should stop to wonder where to go next, what to do next, or what it takes to reach the outcome they came for. Steering is not a wizard. The product leads, and the person can still go anywhere.

- **Draw each main outcome as a path** before any screen: where it starts, what each view hands over to, where it ends. A view that hands over to nothing is a dead end (C12).
- **One next step, worked out once (C13).** The home, the work list, and the end of each finished step name the same next step. Two surfaces that disagree are worse than one that is silent.
- **Finishing moves on (C14).** "Done · next: Update your balances" is one control. A separate "Next" or "Skip to" beside "Done" that leads to the same place makes the person wonder what the difference is. When the next step is chosen for them, the product says why.
- **Every step has an address (C15),** can be left and returned to, and keeps its progress. An order is enforced only where a step depends on an earlier one, and then the product says what is missing.
- **Selectors sit on their content (C16).** Tabs or a filter, then what they change. Anything placed between them reads as part of both.
- **The work has an end.** When the last step is done, say so, show what was settled, and say when to come back.
