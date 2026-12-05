# Risk, permissions, and automation

A guide to actions that matter, who may do what, what the app remembers, and how automation and AI fit in without taking control from people.

The rules are in `checks.md`, group K and L, and are cited by ID here. This file explains them and offers ways to meet them.

## Contents

1. [The risk ladder](#1-the-risk-ladder)
2. [The review step](#2-the-review-step)
3. [Undo and deleting](#3-undo-and-deleting)
4. [Approvals](#4-approvals)
5. [Permissions](#5-permissions)
6. [History](#6-history)
7. [Personal or shared](#7-personal-or-shared)
8. [Rule builders](#8-rule-builders)
9. [Where AI goes](#9-where-ai-goes)
10. [Suggestions, approval, and autonomy](#10-suggestions-approval-and-autonomy)
11. [Agents](#11-agents)
12. [Privacy](#12-privacy)

## 1. The risk ladder

*Checks: K1, K2.*

List every action that changes something, and put each on a rung.

| Rung | Examples | Pattern |
|---|---|---|
| **1. Mine, reversible** | Edit my draft, change a filter | Happens at once. Undo. |
| **2. Shared, reversible** | Change a status, reassign, archive | Happens at once. Recorded. Undo. |
| **3. Hard to take back** | Send, publish, a bulk change | A short window to cancel, or a review step |
| **4. Cannot be taken back, or costs money** | Decide, pay, delete others' data, change access | A review step, a named action, and approval where required |
| **5. Destroys a great deal** | Delete a workspace, remove a field and its values | Rung 4, plus typing the name, a waiting period, and a notice to administrators |

**A commitment** is an action another person, system, or outside party relies on, or that cannot be undone in place: deciding, paying or stopping a payment, sending or publishing, merging or deleting, erasing personal data, placing or releasing a hold, changing a setting or a role. Commitments sit on rungs 3 to 5. Everything else acts in place.

- Most actions are on rungs 1 and 2. They must not be slowed by the care owed to rung 4.
- When something cannot be undone, say so before the action.
- When an event cannot wait for approval (a card payment at a counter), set its limits beforehand and review it afterward.

## 2. The review step

*Checks: K2.*

- **Show the effect, not the form:** "Send $5,000.00 from Operating to Jason Green, arriving Mar 6".
- **As a list from the server,** worked out by the code that will act: the status afterward, the amounts, what is sent and to whom, who is told, what starts next.
- **Show what differs from usual:** a new recipient, an amount far above the norm.
- **One button names the action:** "Send $5,000.00". Never "Confirm".
- **Take a reason** where someone may later ask why.
- **Stay editable.** The user can go back without starting again.
- **A refused outcome stays visible,** with the server's reason. If the record changed meanwhile, say what changed and keep what was typed.
- **A retry is the same request.** It must not act twice, and a payment whose answer was lost is shown as not confirmed.
- **A receipt follows.**

## 3. Undo and deleting

*Checks: K1, K3.*

- Undo is the first safety net: Mod+Z and a toast reverse a delete, a move, and a bulk change. In shared work, undo reverses only this person's actions.
- Sending has a short window in which it can be cancelled.
- Deleting moves the item somewhere it can be restored from, for a stated period.
- Offer archive as well as delete when what people want is "out of my way", and let automatic tidying keep lists current.
- Deleting says what goes with it: how many items inside, how many records lose a value.
- When a record moves or is renamed, old links still lead to it.

## 4. Approvals

- Rules are built from conditions the customer understands: amount, kind, department, who is asking. They stack.
- Separation of duties is a switch, with a fallback approver.
- Approving happens in the queue, with everything needed to decide in view, and safe items can be approved together.
- The route is fixed when the request is made. The requester sees where it is and who it waits on.
- A person who only wants to know gets a notice, not a place in the chain.
- Changing the rules themselves needs a second administrator.

## 5. Permissions

*Checks: K4.*

- A few roles, each shown as a readable table. Access is additive, and a person can find out why they can or cannot see something.
- The server says what each person may do. The screen does not keep its own copy of the rules. See `work-and-views.md` section 10.
- A locked thing explains itself and offers a way to ask. Sharing a link does not grant access.
- Sensitive data has its own levels, chosen at the moment of connecting.
- Guests and outside people are marked wherever they appear.
- Test as the least privileged role. Most permission faults are invisible to the administrators who build the product.

## 6. History

*Checks: K5.*

- Each record shows what changed, from what to what, when, and by whom or what: a person, an integration, a rule, an agent, and the person an agent acted for.
- Data from elsewhere shows its source: entered by staff, supplied by the customer, from another system.
- A link the system worked out is marked as worked out, with its basis, apart from one a person recorded.
- A decision keeps its reasons: the recommendation, the rule cited, who overrode it.
- A workspace audit log lists sign-ins and changes to people, roles, settings, and rules. It says what it does not record.
- A test run says so on the record: "Test payment. No money moved." The label stays with the record.
- Think hard before putting history, reasons, or the audit log behind a higher plan.

## 7. Personal or shared

*Checks: K7.*

Decide it for every piece of state, and make the answer visible.

| State | Usual answer |
|---|---|
| Theme, density, sidebar order, pinned items | Personal |
| Display options, and unsaved changes to a shared view | Personal, until someone chooses otherwise |
| A saved view | Chosen on saving, and shown |
| A draft, a conversation with an assistant | Personal |
| Records, comments, manual order | Shared. Say so. |

## 8. Rule builders

For workflows, policies, and automations: anything that runs later with nobody watching.

- **Legible.** A rule reads as "when this, if that, then do this". Someone who did not write it can follow it.
- **Few options,** and one builder for every kind of rule.
- **Draft and publish,** with what changed. Faults are marked on the step while building.
- **Try it first** on real examples, and keep a history of runs.
- **Safe by default.** A new rule cannot write or act until an administrator allows it, and hard limits sit above every rule.

## 9. Where AI goes

*Checks: L1.*

AI works on the structure the product already has. It is not a separate place.

| Help | Appears |
|---|---|
| A suggested value | In the field, as a choice to accept |
| A draft | In the composer |
| A summary | At the top of the record, with when it was made |
| A verdict | A label on the row, a column, a group in the queue |
| A filter from plain words | In the filter bar, as ordinary filters |
| A question about the data | The command menu, or a panel beside the screen in question |
| A change to many things | A list of proposed changes to approve |

- AI actions are commands, with shortcuts like any other.
- Context comes from the screen the user is on, and the user can see what is being used.
- Chat is for open questions. It is the weakest form for routine work.

## 10. Suggestions, approval, and autonomy

*Checks: L2 to L5.*

- **An action, not a score:** "Approval recommended", "Needs review", "Rejection recommended". A confidence percentage tells nobody what to do.
- **"Not sure" is normal,** comes with a reason, and goes to a person.
- **Always a reason,** one click away, citing the user's own data or rules, with links to the sources.
- **Mark what a machine made,** with an icon and a word, until a person accepts it. Tell what was heard from what was inferred.
- **Suggest, do not fill.** Fill only where history supports it, mark it, and never replace what the user typed. Blank is better than wrong.
- **A recommendation reads in one order:** the urgency and the action first ("Act now: raise saving"), then what was found, in the user's own figures, then why it matters, then the suggestion with how sure it is, then the choices with the suggested one marked, and last, folded, what would change it. The reason is never a small note under a heading.
- **Let the user fix the source.** When the AI follows a policy, the user can read and edit it.
- **A change is proposed, then approved.** Nothing is sent to another person without approval. A payment is prepared and stops at the review step.
- **The customer chooses the level:** suggest, act on a defined subset, act alone. Offer more after suggestions are accepted unchanged, and less when they keep being corrected. The level changes only when the customer agrees.
- **Hard limits always apply.** Automated does not mean approved.
- **Show the cost before a large run,** when usage is metered.

## 11. Agents

When software acts as a participant:

- It says it is an agent, with a mark nobody can mistake for a person.
- It works through the product's own objects, and appears in the history.
- It answers at once, shows what it is doing, and stops when asked.
- A named person stays responsible. It has that person's permissions and no more.
- One page lists every connected agent, its owner, what it may do, and what it has done.

## 12. Privacy

- Say what is sent to a model and what is kept, at the moment the feature is turned on.
- Send references, not secrets.
- Customer data is not used to train models, and the product says so.
- AI features are opt-in, and each can be turned off.
- Never observe people outside the product by default.
- Small groups of people are never named in a figure. See `figures.md`.
