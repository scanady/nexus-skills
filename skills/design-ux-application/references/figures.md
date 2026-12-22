# Figures and dashboards

A guide to showing numbers so that each one leads to a decision: on a home screen, a dashboard, an analytics view, or beside a record.

The rules are in `checks.md`, group M, and are cited by ID here. This file explains them and offers ways to meet them.

## Contents

1. [Insight over inventory](#1-insight-over-inventory)
2. [The shape of a figure](#2-the-shape-of-a-figure)
3. [The shape of the view](#3-the-shape-of-the-view)
4. [Definitions](#4-definitions)
5. [When a number is a link](#5-when-a-number-is-a-link)
6. [Choosing a chart](#6-choosing-a-chart)
7. [Honest numbers](#7-honest-numbers)
8. [Fast first, then thorough](#8-fast-first-then-thorough)
9. [Wording](#9-wording)

## 1. Insight over inventory

*Checks: M1.*

- Each figure answers a question someone acts on: a queue to work, a gap to close, a share to watch. A plain total changes nothing anyone does.
- A view of figures has one question, like any view.
- Figures about a team's work sort into a few standing questions. A set that works: how work moved and where it waited, whether outcomes were right, how fast and at what effort, and how much ran without a person.
- A view about the business itself (a book of customers, the health of a catalog) is a different job, with its own place.
- A figure has one home. It never appears in two places.

## 2. The shape of a figure

*Checks: M2.*

Headline, picture, comparison.

- The **headline** is the number, its unit, and a plain label.
- The **picture** is one small chart, chosen by the shape of the data.
- The **comparison** is against a named baseline: "up 3 points since May". When the history is too short, there is none, and none is invented.
- Say which direction is good.

## 3. The shape of the view

*Checks: M5.*

- Lead with one group: a main figure and up to three beside it. Then one card for each remaining figure. Never a grid of equal cards with nothing first.
- A quiet figure (a zero, an empty series, a count too small to show) gets one line at the end, not a card. "All clear" is for a true zero.
- The table sits behind "Details", closed. It is the chart's accessible equivalent, and the two are never open together.
- Check the rendered screen with real data, at each width, and in the empty state.

## 4. Definitions

*Checks: M3.*

- Each figure has a written definition: what is counted, out of what, over which period.
- The definition is one step away, behind the same info button that fields use (F7).
- A calculated number can explain itself: the person can open the assumptions behind it, see how much each matters, and change them.
- Nothing on screen says which system counted it.

## 5. When a number is a link

*Checks: M4.*

A link is a promise that following it leads somewhere a person acts. Most counts carry none.

- **A count links only to work or evidence:** a queue waiting on a decision, records that each need a change, or the records a reviewer reads to check what the figure measures.
- **Composition and volume carry no link:** totals, shares, counts created or closed in a period.
- **A link lists exactly what the figure counts,** from the same query. Test it by paging through the list.

## 6. Choosing a chart

*Checks: M7.*

| Data | Chart |
|---|---|
| Parts of one whole | One stacked bar, labeled. No pie or donut. |
| Categories that overlap | Ranked bars, never stacked |
| A long list of categories | The top five, with the rest under "Details" |
| A share over time | The percentage, then a small trend line |
| Counts per period | Bars. Compare the last complete period. |
| A queue | The count, then a bar of how long items have waited |
| A comparison | An arrow with words |
| A result with uncertainty | A range drawn against zero |
| Steps toward an outcome | A stepper |

- Each category keeps one color everywhere, and color is never the only difference between series.
- A series that is zero throughout is not drawn.
- **A chart earns its place by changing a decision (M1).** Say what the person would do differently after reading it. If nothing, cut it or draw something else. A chart people cannot read is usually showing the wrong thing, not drawn the wrong way.

**Text for every picture.** A stepper, a trend line, a range bar, or a status dot is one Tab stop with a short text equivalent, shown on hover and on focus. One phrase is a tooltip. More is a small structured card of short rows, never the whole series. A picture with no data says so in words.

## 7. Honest numbers

*Checks: M6.*

- **Say when the figures were taken.** Compare complete periods. Name the baseline.
- **Precision follows where the number came from.** A number the person typed or can check is exact: `$1,234,567.89`. A number the system worked out has the precision a guess deserves: `$2,580`, `$1.2M`. Two formats for the whole product, and no third.
- **Say what the number cannot see.** A projection names what it leaves out.
- **Small groups of people are never named.** A count below the smallest allowed group is left out, with one line saying so, and no total or "Other" row that would reveal it.
- **Missing is not zero.**
- **A chance is not a share (M8).** People read likelihood as a percentage: "needs last in 85% of market runs". A bare "85 of 100" or "85% safe" reads as 85 percent of the needs covered. Coverage (how much is funded) and chance (how likely) are two figures, each with its own label, never merged into one.

## 8. Fast first, then thorough

*Checks: M6.*

When some figures are quick and others take real work:

- Answer at once with the quick part. Dragging a control updates the main result as it moves.
- The slower figures follow from work done in the background.
- Until they arrive, the last ones stay in place, dimmed. Nothing moves, and a stale figure never reads as current.
- A count that depends on slow work appears only when all of it has answered.

## 9. Wording

| Case | Write |
|---|---|
| A change in a share | "up 3 points since May". Not "up 3%". |
| A change in a count | "12 more than the 11-month average" |
| A figure below the smallest group | "Too few to show" |
| Figures at zero, at the end of a section | "All clear: …" |
| When the figures were taken | "Figures as of Nov 11, 17:36" |
