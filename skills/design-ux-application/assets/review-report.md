# App review: [product]

## 1. What was reviewed

| | |
|---|---|
| Date | [date] |
| Evidence | [the running app used by hand / screenshots / code / spec] |
| Environment | [address, build or commit, browser] |
| Roles used | [roles] |
| Screens | [home, main list, main record, create flow, settings, riskiest action] |
| Data | [realistic volume / thin sample data] |
| How | [used by hand: ten seconds, top jobs, a mistake, a second visit. Checks run: groups, with probe, use, tool, or code] |
| Not checked | [what, and why] |

## 2. Fit, and the promise

- **Users and frequency:** [who, how often]
- **Top jobs:** [three]
- **Shape of the work:** [queue / records / document / operation / configuration]
- **Cost of a mistake:** [low / shared / high], and who else is involved
- **The promise:** [one sentence, in the product's own terms: what it promises the person using it]

## 3. Verdict

**Does it keep the promise?** [Yes / Partly / No, and in two or three sentences why.]

[What standard the product reaches, the weakest groups that matter most here, and how many P0 and P1 findings there are.]

**[Ready / Ready after the P0 and P1 fixes / Needs rework in: areas]**

## 4. The critique

Written before the checks were run.

- **The first run:** [how long until the product showed something true and useful, and what it asked for first]
- **Doing the work it exists for:** [what happened, step by step, in a few lines: where it led, where it left the user to work things out]
- **Where the user gets stuck:** [each screen, on each top outcome, where "where do I go next", "what do I do next", or "what does it take to reach the outcome" had no visible answer; and each place it is more rigid than the work needs]
- **Each main view against the promise:**

| View | The question it answers | Serves the promise? | What it could lose |
|---|---|---|---|
| | | | |

- **What holds it back:** [the two or three things, most important first]
- **What is missing:** [what the user would expect and cannot do, and where the work leaves the product]
- **The one idea:** [the change that would most improve the product, even if it is not a fault]

## 5. The five fixes that matter most

Chosen from the critique and the checks together, in the order the user would thank you for.

| # | Fix | Severity | From | Why it matters here | Effort |
|---|---|---|---|---|---|
| 1 | | | critique / check ID | | S / M / L |

## 6. What works and must be kept

- [A strength, with where it is]

## 7. Findings

### P0

**[Title].** [Where.] [What was seen, with evidence.] Breaks [check ID or principle]. [Why it matters to this user.] Fix: [specific change, or the options and their trade-off].

### P1

### P2

### P3

Five at most. Then one line: "Also noted: …".

## 8. Scores and failed checks

By group of checks. 0 missing or broken, 1 works against the user, 2 works with friction, 3 meets the standard, 4 a reference. "n/a" where the product has nothing for the group.

| Group | Score | Evidence |
|---|---|---|
| A. Identity and the browser tab | | |
| B. Navigation and addresses | | |
| C. Views and work | | |
| D. Scrolling and containers | | |
| E. Lists and records | | |
| F. Forms and saving | | |
| G. Speed, feedback, and states | | |
| H. Account and settings | | |
| I. Theme and system | | |
| J. Words | | |
| K. Risk and history | | |
| L. Automation and AI | | |
| M. Figures | | |
| N. Small screens | | |
| O. Access | | |
| P. Search engines and agents | | |

### Coverage

| Group | Run or skipped | How | Screens, widths, themes |
|---|---|---|---|
| A | run / skipped: [reason] | probe / use / tool / code | |

Musts that apply and were not checked: [IDs, and why]

### Checks that failed

| ID | Level | Screen | What the app does | Finding |
|---|---|---|---|---|
| | Must / Default | | | |

Defaults the team departed from on purpose, with their reason, are listed here as "by decision" and are not findings.

**Worth automating:** [which of these checks the project could run in its build]

## 9. Probe results

| Screen | Width | Theme | Notable values |
|---|---|---|---|
| | | | |

Latency: [share of interactions under 100 ms, the slowest, and the conditions of the test].

## 10. Not checked, and open questions

- [Item]
