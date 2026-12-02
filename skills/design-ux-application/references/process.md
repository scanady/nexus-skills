# How the work is done

The practices of teams whose applications hold their quality over years, and how to apply them in one design or review session.

## 1. Quality is a habit

The polish people notice is a thousand small fixes nobody asked for, and a product decays with every addition unless someone fights it.

- **No bug backlog.** A bug is fixed when found, or within days.
- **A weekly polish habit.** Each person finds one small flaw, fixes it in under an hour, and shows it. One team reached a thousand such fixes in two years, and the habit trains everyone to see flaws.
- **Guardrails beside goals:** satisfaction, support requests per user, and how many customers were confused. When confusion rises, new features wait.
- **Every feature earns its place.** Building it is cheap. Carrying it is permanent.
- **Design debt is paid in a sweep,** across every screen at once, every few years.
- **Quality is not perfection.** Rough versions go to insiders early. Only the general release has to be right.

## 2. Who, and in what order

- **Small teams** of three to eight, given a goal, with a designer in from the first day to the release. There is no handoff.
- **Everyone uses the product** for their own work, and everyone hears customers.

1. Check the problem. Customers describe solutions. The job is the need behind them.
2. Write it short: why, what, how. The spec is the least the result may be.
3. Explore widely and cheaply, then choose.
4. Build it for real early, with real data, behind a switch.
5. Use it inside the team until it stops being annoying.
6. Open it to volunteers who can turn it off.
7. Try every state, then release, and write it in a changelog.

## 3. Deciding

- Taste and customers first, then data. Use numbers to answer a question, not to design the product. Where an experiment is cheap and the audience large, as in onboarding, run it.
- A reversible decision is made quickly by the person closest to it. An irreversible one gets care.
- Work in the open, and ask for objections, not approval.
- Reverse in public when a shipped decision proves wrong.

## 4. Critique

- The presenter says what feedback they want, and what they do not want yet.
- Look at the real thing, in every state, not a slide of the best case.
- Stage it: the idea, then the built screen, then the polish.
- It should leave people wanting to go back to work.

## 5. The system as a floor

- A shared set of components, tokens, words, and rules makes anything built with it at least acceptable. It limits on purpose: one way to do each thing.
- A few components used everywhere beat many used nowhere.
- Coding agents use it too. Its documentation is written so a model can follow it, and automated checks hold changes to it. See `checks.md`, "Checks a project should automate".

## 6. Changing something people know

- Every change needs a reason stronger than neatness. Experts reach for controls by habit.
- Test against habit, release to volunteers first with a way back, and tell a first reaction from a lasting problem.
- Leave navigation alone during a visual refresh.
- **Keep a parity table.** List every function and piece of content of the old version, and whether the new one keeps it. A removal is a decision, never a side effect.

## 7. In a single session

| Team practice | In this session |
|---|---|
| Check the problem first | Find out who uses the app, how often, and for which jobs, before proposing a screen |
| Explore widely | Offer two or three structures for the main screen, with the trade-off of each |
| Name the job before adding | Before adding to a screen, name its one question. A new job is a new view. |
| Build it for real | A working screen with realistic data, including the longest and the emptiest cases |
| Use it yourself | Open the result. Do the top job with the keyboard. Resize the window. |
| The spec is a floor | Take the defaults in `checks.md` as given. Spend the effort on the design. |
| Decide and move on | Record each choice and its reason in a line. Raise only what changes the product. |
| Review before release | Run the checks and the screen review on your own work |
| No bug backlog | Fix what the review found, or list it as open. Never leave it unmentioned. |
