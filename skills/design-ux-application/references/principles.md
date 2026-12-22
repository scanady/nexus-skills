# The principles

Twelve principles for a web application that people choose to work in. They come from the published practice of product teams known for the quality of their applications, and from rules proven in production consoles.

The principles say what a good result has in common. They do not say what it looks like. How a principle is met in a given product is a design decision, and it is yours to make.

Each principle has a rule, the reason, what it tends to look like, a check, and a limit. `fit.md` sets how strongly each applies to a product. `checks.md` turns them into statements that can be verified.

## 1. Lead with the outcome and the next step

**Rule.** Nobody is ever left wondering where to go next, what to do next, or what it takes to reach the outcome they came for. From every view, the next step toward that outcome is visible and one action away. A record that is in progress opens with what it is heading toward, where it is on the way, the one next step, and who or what each open piece of work waits on. A person's work is a list of things to decide, in their words. The product steers without locking: it leads, and the person can still go anywhere.

**Why.** Someone opening a record or a view wants to know what to do about it. A page that opens with forty fields, or ends with no way on, makes them work that out every time, and the mechanics take attention from the work.

**Looks like.**
- The process is designed before the screens: the result, the path with no stops, and a reason for each step that needs a person.
- Each main outcome is a path through the views, drawn before any screen: where it starts, what each view hands over to, and where it ends.
- The next step is worked out once, and the home, the work list, and the end of every finished step show that same one.
- Finishing a step and moving on is one control that names what comes next.
- Every step has an address. A step can be skipped and returned to unless it truly depends on an earlier one.
- The user does it themselves, then the system, then a helper. Staff handle the exception and the judgement.
- One primary button in a record's header: the next step.
- Every open piece of work names its actor: a person, automation, the customer, an outside system.

**Check.** Start cold and walk each main outcome. On every view, can you answer, without hunting: where do I go next, what do I do next, and what does it take to reach the outcome? Open a record that is in progress. Without scrolling, can you say where it is heading, what happens next, and who has it?

**Limit.** A record that is only stored and looked up (a contact, a file) has no outcome to lead with. Do not invent one. Steering is not a wizard: lock an order only where the steps depend on each other.

## 2. One job per view, and nothing competing with it

**Rule.** A view answers one question, in three sections at most, with its job on the first screen. The user's content gets the space and the contrast. Each record and each fact appears once. A sentence stays only if it changes what the person does next.

**Why.** Every related panel stacked on one page, each explaining itself, buries the one thing the person came for.

**Looks like.**
- The question a view answers is written down, and anything that does not serve it has its own place.
- Chrome is quiet. The accent color is kept for the primary action, selection, and focus.
- Problems show where they are. When all is well, one quiet line says so.
- Explanations are one click away, on the thing they explain: an info button beside a label or section heading where some users need it (F7). Consequences appear in the dialog the action opens.

**Check.** Squint at the home screen: is the first thing you see the work? Count its sections. Count the sentences that would change nothing if removed.

**Limit.** Words that change a decision stay. Hiding a control that people use weekly, to look clean, moves its cost to discovery.

## 3. The product does the work, and the person decides

**Rule.** Ship one good way to do each job, with defaults that bring a non-expert to an expert result. The user reviews what the product prepared. They do not type what it could have known, or decide what it could have decided.

**Why.** Every setting is a decision moved from the designer to every user, forever. Entering data is the chore, and checking it takes a second.

**Looks like.**
- Few required fields. Everything the product can work out is filled in, marked as filled, and kept up to date.
- A value the user types always wins, and there is a way back to automatic.
- Unfinished work is kept as a draft without being asked.
- Input is accepted the way people give it: "next Friday", a pasted address, a forwarded email.
- A routine step runs by itself, and becomes work for a person only when a rule stops it.

**Check.** Do the most frequent task. Count the fields typed and the decisions made. Which could the product have handled?

**Limit.** A wrong guess costs more trust than an empty field. An opinion with no way out breaks when customers grow: give unusual cases a rule builder, kept off the default path.

## 4. Call things what they are

**Rule.** Use the words the user already uses, one word for each thing, everywhere.

**Why.** An invented term must be learned before the product can be used. Two names for one thing make people look for a difference.

**Looks like.**
- Plain nouns for things, verb plus noun for actions, state and action together in a heading: "Ready to approve".
- The same word in the navigation, the page title, the tab, the address, and the error message.
- Messages written by the server follow the same rules as the screens: no system names, codes, or field names.

**Check.** Read the labels on the main screen to someone outside the team. Then look for one thing called by two names.

**Limit.** None.

## 5. Act in place, and keep your place

**Rule.** People work where the information is. They change a value where it is shown, act on many rows at once, and open a record without losing the list they came from.

**Why.** A trip to another page and back, once per item, is the largest hidden cost in a working day.

**Looks like.**
- Every display of a result offers the control that changes it, or one click to that control.
- A list can be filtered, saved as a view, edited in place, and acted on in bulk.
- A record opens beside its list or under its row, with next and previous. Back restores the scroll position and the filters.
- The row, the hover card, the panel, and the page show the same record the same way.

**Check.** Open the third item in a list, change one value, and get to the fourth. How many steps, and did you lose your place?

**Limit.** Long focused work deserves a full page. Views and bulk actions pay off with many records: a list of eight needs none of it.

## 6. Respond at once

**Rule.** A direct action shows its result within a tenth of a second. Speed outranks a design idea that slows people down.

**Why.** Past a tenth of a second, the product stops feeling like a tool in the hand.

**Looks like.**
- A reversible change shows on screen first and is sent to the server after.
- What the user will look at loads first. The frame of the page appears at once.
- Slow work runs in the background, says what it is doing, and reports when it is done.
- A figure that is out of date is shown as out of date, in place, until the new one arrives.

**Check.** Press a key or click a row: does the screen change before you notice a wait? Time it with the page probe.

**Limit.** Never show an outcome the server has not confirmed for a payment, a decision, or a send. Holding all data in the browser is a large investment: optimistic updates on common edits are enough for most products.

## 7. Every action has a visible control, a command, and a key

**Rule.** Each action can be found by looking, by searching one menu, and, for people who use the product all day, by pressing a key. The visible control comes first.

**Why.** A searchable menu removes the need to remember where anything is, and teaches the shortcut each time. Speed compounds for someone who repeats an action hundreds of times a day.

**Looks like.**
- One command menu, opened by one shortcut from anywhere, that acts on the current selection.
- Shortcuts shown in tooltips, menus, and the command list.
- One visible focus that moves with the arrow keys and is never lost.

**Check.** Do the top job with the mouse unplugged. Then hover a button: does it show its key?

**Limit.** An action that exists only in a menu or behind a key is hidden. For people who visit weekly, labeled controls come first and single-key shortcuts may be left out.

## 8. Every state is designed

**Rule.** Empty, loading, partial, error, no access, offline, too much, and finished are screens. Each says what is happening and what to do next.

**Why.** People meet these states when they are least sure. An undesigned one reads as a broken product.

**Looks like.**
- The first run is useful before any setup.
- An error names the cause and carries the next action.
- A locked thing says who can open it.
- "Not sure" from automation is a normal outcome with a reason.
- The product states its own limits plainly.

**Check.** For the main screen, find or force each state. Which leave you with nothing to do?

**Limit.** Celebration belongs to a real finish, where the product's tone allows it.

## 9. Friction matches risk

**Rule.** A reversible action happens at once and can be undone. A commitment (deciding, paying, sending, deleting, changing a rule) is previewed, confirmed with a named action, and recorded.

**Why.** "Are you sure?" on everything trains people to agree without reading. On nothing, it loses their money or their data.

**Looks like.**
- Undo in place of confirmation, and deleted things kept for a stated period.
- Before a commitment: exactly what will happen, as a list, from the code that will do it.
- Approvals, roles, and history on the same screens as the work.
- The server says what each person may do and why not. The screen copies no rules.

**Check.** Delete something and get it back. Then trace what stands between a slip and the consequence on the riskiest action.

**Limit.** The depth of control that suits a payment is hostile in a notes tool.

## 10. Automation proposes, and people can see what it did

**Rule.** Automation and AI work on the objects, queues, and commands that already exist. They show their reasons, stay within the autonomy the customer chose, and leave a visible mark on what they made or did.

**Why.** A structured product gives automation something to act on and the user something to check. An empty chat box gives neither.

**Looks like.**
- A suggestion on the item it concerns, with accept and decline.
- A recommended action and its reason, never a confidence score in its place.
- Machine-made values marked until a person accepts them.
- One screen for every mix of people and automation: more automation changes who does a step, not the screen.

**Check.** Find one automated result. Can you see why, change it, and tell later that a machine made it?

**Limit.** Chat is the weakest form for routine work.

## 11. The same parts everywhere

**Rule.** Build a small set of parts and reuse them: one record layout, one table, one editor, one filter builder, one menu, one formatter for dates and numbers.

**Why.** A user learns a part once. A team makes the next feature by recombining what exists, and the product stays consistent without effort.

**Looks like.**
- Tokens named for meaning, used for every color, space, and layer.
- A component library that limits the ways to do one thing, and is the floor for anything built by people or by coding agents.
- Automated checks that fail when a screen leaves the system.

**Check.** Find two places that do the same job. Are they the same part?

**Limit.** A part forced onto a job it does not fit is worse than a new one. Add a part when a second real use appears.

## 12. Built for the size the job is done at

**Rule.** Each view is designed for the screen its job happens on. A phone gets the jobs that suit it, done completely, and the product says plainly which jobs stay on a desk.

**Why.** A cramped copy of the desktop fails at everything. A phone is where people review, approve, capture, reply, and look things up.

**Looks like.**
- Each view has a size tier: phone first, glance and decide, or desk.
- A link from a notification opens the exact item, ready to act on.
- Everything important on a phone is one tap away, with no hidden gesture as the only route.

**Check.** At phone width, do the jobs most likely to arrive by notification, with one thumb.

**Limit.** Deep configuration, wide tables, and long editing can stay on the desk. Say so in the product.
