# HTML Chart Builds

Load whenever the delivery surface is a self-contained HTML report or dashboard, including HTML later converted to PDF, a doc, or slides. Does not apply to host chart widgets or explicit Python/static-image requests.

## Build Contract

One `.html` file you author directly. No bundled runtime, no shell template, no build step.

- Narrative, KPI cards, tables, caveats, and sources are plain HTML.
- Every chart is inline `<svg>` (or a semantic `<table>` when a faithful SVG would be risky: leaderboards, heatmaps, dense matrices) drawn from the same rows as the text. It renders with scripts disabled, in print, and in HTML-to-PDF converters.
- JavaScript is optional and only for small interaction (tooltip, toggle). The report must read correctly without it.
- No CDN, remote scripts or stylesheets, `fetch`, `/api/*` calls, or storage. No sibling image files. No dependency installs.
- Compute coordinates from the data with a short throwaway script (Python or Node, stdlib only) and paste the SVG into the file; do not eyeball positions.

## Chart Card Shape

```html
<figure class="chart-card">
  <figcaption>Weekly signups, Apr–Jun 2026</figcaption>
  <svg viewBox="0 0 640 360" width="100%" role="img" aria-label="Weekly signups rose from 1,080 to 1,640 between April and June">
    <!-- axes, gridlines, marks, direct labels, takeaway annotation -->
  </svg>
  <p class="chart-note">Units, denominator, date range, source.</p>
</figure>
```

## Layout Rules

| Constraint | Value |
|---|---|
| Chart height | 280px minimum, 320px default; more for dense labels or many horizontal bars |
| Viewbox width | About 640 wide. Text set at 12 units in a 960-wide viewBox renders near 5px on a 390px phone |
| Narrow layouts | Compact symmetric padding, or a second compact SVG under a media query. Never a fixed min-width with sideways scroll; never hide the annotation that carries the takeaway |
| Labels | Inside the viewBox with edge padding |
| Signed horizontal bars | Negative value labels inside the bar or on its zero side, never in the category-label lane |
| Tables | Wrap in a scroll container so narrow tables fill their card and wide tables scroll inside it |
| Grid | 8 columns default for a chart, 6 minimum, 10-12 for complex charts; stack vertically on mobile |

Delta-focused charts (waterfall, bridge, variance) may use a focused value-axis domain when zero would compress the movement; carry exact start, end, and change labels and a visible scale cue.

## Section Map

For a stakeholder report: title, summary, key findings, data and metric definitions, caveats, next steps. For a technical report, use: title, technical summary, key findings, scope and metric definitions, methodology, limitations and robustness checks, recommended next steps, further questions. Resolve audience placeholders before handoff.

## Build And QA

1. Write the HTML: narrative, metric cards, semantic tables, then one SVG chart per chart slot, all from the same reviewed rows.
2. Check numbers: every value in an SVG label, table, and prose agrees. A disagreement is a blocker.
3. Render if a renderer exists (see workflow step 7): laptop and 390px widths. Confirm labels fit, nothing clips, the document never scrolls horizontally, and bar value labels do not hit category labels.
4. Confirm it still reads with scripts disabled (if any script was added).
5. Fix clipping, overflow, long labels, inconsistent scales before handoff. If no renderer is available, say you could not inspect it.
