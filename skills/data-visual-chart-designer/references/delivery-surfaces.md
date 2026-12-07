# Delivery Surfaces

Load at workflow step 2 to pick a renderer once the surface is known. This file does not choose the surface, and it never downgrades a selected report, dashboard, or HTML artifact into a chat answer. The surface the user or parent workflow selected stays selected; renderer choice happens inside it.

## Capability Ladder

Work out what the host can do, then take the first rung that fits the chart family. Host-specific syntax belongs to the host's own documentation; this ladder only names capabilities.

| Rung | Capability | Fits |
|---|---|---|
| 1 | Host draws a chart from a structured spec you provide | Simple bar, line, pie, scatter in chat or a BI/notebook tool |
| 2 | Host displays an HTML or SVG fragment you author | Heatmap, waterfall, funnel, histogram, box plot, bubble (area-encoded third measure), KPI cards, coordinated views |
| 3 | Document, slide, or notebook surface with its own chart primitives | Reports, decks, notebooks; this skill supplies selection, data plan, and QA |
| 4 | Local plotting to an image or vector file you can open and inspect | Anything, no interaction |
| 5 | Text only | Compact table or prose with exact values |

Find the host's rungs by checking which tools it exposes. A tool that returns `ok` is not proof the reader saw a chart; confirm the reader's surface painted something before saying it did.

## Routing

Stop at the first match.

1. **User named an output** (Python, notebook, image or file, BI tool, slides, docs, HTML, or "no chart"): honor it. Contribute selection, data plan, encoding, and QA only.
2. **Parent workflow selected a report, dashboard, or HTML artifact:** use that surface's chart primitives. HTML: `html-chart-builds.md`.
3. **Chat-visible answer, one simple chart:** rung 1 if available and the family is supported.
4. **Chat-visible answer, richer composition or a family rung 1 cannot draw:** rung 2 if available. Do not drop to a static image just because rung 1 cannot draw it.
5. **Rungs 1 or 2 rejected or not painted:** rung 4 from the same reviewed rows; open the image, then deliver.
6. **No visual renderer, or the answer is table-shaped:** rung 5, exact values preserved. Do not claim a visual exists.

A static visual beats a table; a table is the last rung.

## Rung 1 notes

- Typical limits: a small family set (bar, line, pie, scatter). A scatter positions by x and y only, so a bubble chart is not a rung 1 scatter. Heatmap, waterfall, funnel, histogram, box plot, cohort matrix, shared filters, and multi-chart layouts need rung 2.
- Pass the spec exactly in the form the host's tool expects, not pasted into the reply as text. A spec shown as text is not a chart.
- Percentages follow the host's format convention (percentage points vs fractions); check one value in the rendered output.
- Six or more categories, or long labels: horizontal layout.
- Let the host own card, axes, colors, tooltip, and dark mode; do not wrap it in your own card.

## Rung 2 notes

- One self-contained fragment: markup, optional scoped style, optional single script. No CDN, remote fetch, framework, iframe, or storage API.
- Inline SVG for marks, axes, labels. HTML/CSS for cards, legends, tables. Embed all reviewed data; no render-time fetch.
- Keep interaction to one filter, metric switch, or highlight. Controls need visible labels; dynamic results use `aria-live`.
- Bubble: radius by the square root of the third measure (area proportional), with a size legend.
- No decorative card or border around the whole fragment.

## Mermaid

Not a quantitative chart renderer. Never a substitute for any rung above.

## Honesty On Any Surface

- Only reviewed values. Grain, time window, units, denominator, and filters match the surrounding analysis.
- Simplest family that answers the question; honest axes; restrained color; direct labels or a clear legend.
- Sources and material caveats live in visible text, never hover-only.
- Do not say a chart rendered unless the selected surface actually rendered it.
