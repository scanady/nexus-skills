# Fit: which patterns this app needs

Each pattern in the guides was learned by a team with particular users. One that makes one app excellent makes another hostile. Answer four questions before choosing any pattern, and record the answers in the spec or the review.

The Musts in `checks.md` do not depend on fit. Everything else does.

## The four questions

### 1. How often do people use it?

| Profile | Who | What it changes |
|---|---|---|
| **All day** | Operators whose job runs through the app: support, sales, engineering, finance operations | Speed and keyboard pay back many times over. Density is welcome. Learning is acceptable if the product teaches. |
| **Regular** | A few times a week: managers, approvers, most team members | The common jobs must be obvious without learning. Shortcuts help a minority. |
| **Occasional** | Monthly or less, or one job and then leave: an employee filing an expense, an admin changing a setting | Nothing may need to be remembered. Labels stay visible. The flow guides every step. |

Most apps have more than one profile. Name each, and design the shared screens for the less frequent one while giving the frequent one accelerators.

### 2. What shape is the work?

| Shape | The job | Patterns that matter most |
|---|---|---|
| **Queue** | Clear a stream of items: messages, requests, approvals, triage | One item at a time, a verdict on a single key, the next item shown at once, snooze, a count that can reach zero, a finish state |
| **Records** | Find, read, compare, and update many things: customers, issues, transactions | Lists with saved views, editing in place, acting on many rows, a preview panel, one record layout everywhere |
| **Document or canvas** | Make one thing over a long session: a design, a document, a diagram | The work fills the screen, panels dock and collapse, direct manipulation, modes for different roles, presence |
| **Operation** | Do one consequential thing correctly: send money, publish, invite, delete | A short guided flow, a review step, an explicit named action, a clear receipt |
| **Configuration** | Build rules that run later: workflows, policies, permissions, automations | Legible structure, few options, draft and publish, checks while building, a test run, history |

An app usually has one dominant shape and one or two secondary ones. Design the dominant shape first.

Whatever the shape, if records move toward a result (a request to a decision, an order to delivery), design the process and the outcome frame first. See `work-and-views.md`.

### 3. What does a mistake cost?

| Level | Examples | Response |
|---|---|---|
| **Low** | The user's own data, easily redone | Act at once. Offer undo. |
| **Shared** | Teammates see or depend on it | Act at once. Record it in the activity history. Offer undo. |
| **High** | Money, legal effect, a message to someone outside, other people's data | Stage it, show exactly what will happen, require an explicit action, record who did it. Add approval where the customer needs it. |

See `trust.md` for the full ladder.

### 4. Who else is there?

- **One person.** No presence, no permissions screens, no approvals. Do not build them.
- **A team with roles.** Decide what is personal and what is shared for every piece of state: filters, column layout, drafts, notes.
- **Approvers and auditors.** They need queues, reasons, and history, and they visit rarely.
- **Automated agents.** They need the same permissions model as people, a visible identity, and a person who answers for them.

## Strength by frequency

| Pattern | All day | Regular | Occasional |
|---|---|---|---|
| Single-key shortcuts | Core | Optional, off by default is fine | Skip. Keep the standard keys (Tab, Enter, Esc). |
| Command menu | Core | Core, presented as search that also does things | Search that also does things |
| Labels on icon buttons | Optional, user can hide them | On | Always on |
| Density | High, with a comfortable option | Medium | Comfortable |
| Saved views | Core | Built-in views plus a few saved | Built-in views only |
| Preview panel | Core | Useful | A full page is fine |
| Personal layout options | Core | A few | None |
| Client-held data with background sync | Worth the investment | Optimistic updates on common edits | Standard requests with clear progress |
| First run | Teach the two actions that matter, in a safe sandbox | First value before any setup | No learning at all: a guided flow |

## Strength by shape

| Pattern | Queue | Records | Document | Operation | Configuration |
|---|---|---|---|---|---|
| Show the next item when one is done | Core | In the preview panel | No | No | No |
| Counts that can reach zero | Core | No | No | No | No |
| Saved views and filters | As named queues, seven at most | Core | For the file list | No | For rule lists |
| Edit in place | Verdicts only | Core | Core | No: review first | In the builder |
| Review step before acting | No | For bulk changes | No | Core | On publish |
| Undo | Core | Core | Core, per person | Rarely possible: say so | Version history |
| Presence of other people | No | In shared tables | Core | No | Optional |

## Do not borrow these without the conditions

Each of these works for the team that made it famous, and fails elsewhere.

- **Keyboard-only speed, with no way to learn it.** It worked where every new user was taught in person. Without teaching, it is a cliff.
- **Hidden gestures on a phone.** Fast once known, invisible until then. The teams that shipped them later rebuilt for findability.
- **Hiding unread counts, or showing only totals.** It motivates only when the queue can actually be emptied.
- **Celebration and play.** A reward on a finish state works when the finish is real and the product's tone allows it. In a regulated or grave context it reads as flippant.
- **Client-held data and offline editing.** It is a large investment with conflict rules to design. One team documents that its own offline mode can overwrite a teammate's edits.
- **Floating panels over dense work.** Tried, measured, and reversed: they cramped the work and slowed experts.
- **Icon-only controls that carry state.** A control whose state is visible only in a tooltip slows everyone and fails assistive technology.
- **Deep configurability.** Objects, fields, views, rules, and builders suit customers who want to build. Everyone else needs it hidden behind good defaults.
- **A fixed opinion with no way out.** One team's first approval model had to be rebuilt as a general rule engine when customers outgrew it.
- **Most-recent-edit-wins for text and numbers.** Acceptable for a color or a position. It destroys work in prose and amounts.
- **Tracking people outside the product by default.** One team shipped it, met a public backlash, and reversed it within days.
- **Drawing the interface on a canvas where ordinary page elements would do.** It buys rendering speed and loses the browser's built-in accessibility, which then has to be rebuilt by hand.
