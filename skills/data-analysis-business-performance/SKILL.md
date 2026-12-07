---
name: data-analysis-business-performance
disable-model-invocation: false
description: "Diagnose financial and operational performance from business data: P&L variance, margin bridges, unit economics, cost structure, scenario models and business cases. Use when asked why profit or margin moved, to explain a budget variance, to assess unit economics, or to build a business case with sensitivities. Not for KPI readouts (data-analysis-kpi-reporting), statistical tests (data-analysis-statistical-methods) or strategy briefs (strategy-frameworks-mckinsey-brief)."
license: MIT
metadata:
  author: nexus
  version: "1.1.0"
  domain: data
  triggers: P&L analysis, profitability diagnosis, variance analysis, margin bridge, unit economics, business case, cost structure analysis, scenario and sensitivity model, operational efficiency, break-even analysis
  anti-triggers: recurring KPI readout, design KPI portfolio, statistical significance test, strategy framework brief, market sizing, marketing attribution, retention cohorts
  role: analyst
  scope: analysis
  output-format: report
  related-skills: data-analysis-kpi-reporting, data-analysis-kpi-designer, data-analysis-business-context, data-analysis-validator, data-analysis-statistical-methods, data-analysis-statistical-modeling, strategy-frameworks-mckinsey-brief, strategy-planning-pricing
---

# Business Performance Analyst

## Scope

Diagnose why financial or operational results moved and what to do about it. Decompose before concluding, quantify every driver, and tie each recommendation to a diagnosed cause.

Hand off:
- Statistical tests, intervals and sample sizes: `data-analysis-statistical-methods`. Regression, GLM and ARIMA: `data-analysis-statistical-modeling`.
- Recurring KPI readouts: `data-analysis-kpi-reporting`. KPI design: `data-analysis-kpi-designer`.
- Strategy frameworks and executive briefs: `strategy-frameworks-mckinsey-brief`.
- Funnel and channel attribution: `marketing-analytics-campaign-attribution`. Retention cohorts: `data-analysis-product-cohorts`.
- Unclear metric definitions or source conflicts: `data-analysis-business-context`.

## Analysis Workflow

1. **Frame** — Define the business question, identify the decision this analysis informs, establish scope (business unit, time horizon, metrics), and clarify what "good" looks like (benchmarks, targets, prior period)
2. **Gather** — Collect and organize relevant financial statements, KPIs, operational data, market context, and competitive benchmarks; identify data gaps and state assumptions explicitly
3. **Diagnose** — Decompose performance using MECE logic — separate revenue from cost dynamics, isolate volume vs. price vs. mix effects, identify leading vs. lagging indicators, and pinpoint root causes (not symptoms)
4. **Model** — Build the analytical framework: variance analysis, scenario modeling, sensitivity testing, trend projection, or unit economics as appropriate; quantify the magnitude and confidence of findings
5. **Synthesize** — Produce answer-first findings — lead with the "so what," group supporting evidence into 3–4 insight pillars, and connect each finding to a strategic implication
6. **Recommend** — Deliver prioritized, actionable recommendations with expected impact, resource requirements, risk factors, and clear decision criteria

## Reference Guide

Load detailed guidance based on context:

| Topic | Reference | Load When |
|-------|-----------|-----------|
| Financial Analysis | `references/financial-analysis.md` | Analyzing P&L, balance sheet, cash flow, margins, financial ratios, unit economics, or building scenarios and sensitivities |
| Operations & Efficiency | `references/operations-and-efficiency.md` | Analyzing operational metrics, process efficiency, capacity utilization, supply chain, or cost structure |

## Analysis Formats

### Performance Review

```markdown
## Business Performance Review — [Entity] — [Period]

### Executive Summary
[Answer-first: one paragraph stating overall performance verdict and the 2-3 most important findings]

### Key Performance Indicators
| Metric | Actual | Target | Prior Period | Variance | Trend |
|--------|--------|--------|-------------|----------|-------|
| [Metric] | [value] | [value] | [value] | [+/- %] | [↑↓→] |

### Revenue Analysis
- **Total Revenue:** [amount] ([variance] vs. target, [variance] vs. prior)
- **Growth Decomposition:** Volume [X%] + Price [X%] + Mix [X%]
- **Segment Performance:** [breakdown by business line/product/geography]

### Profitability Analysis
- **Gross Margin:** [%] ([variance] vs. target)
- **Operating Margin:** [%] ([variance] vs. target)
- **Margin Bridge:** [walk from prior period to current, quantifying each driver]

### Operational Efficiency
- [Key operational metrics with context and trend]

### Root Cause Analysis
1. [Finding] — Impact: [quantified] | Confidence: [High/Medium/Low]
2. [Finding] — Impact: [quantified] | Confidence: [High/Medium/Low]

### Strategic Implications
- [Implication tied to a specific finding]

### Recommended Actions
1. [Action] — Expected Impact: [quantified] | Timeline: [period] | Priority: [H/M/L]
```

### Business Case

```markdown
## Business Case — [Initiative Name]

### Decision Required
[One sentence: what must be decided and by when]

### Strategic Rationale
[Why this initiative matters — tied to business strategy]

### Financial Summary
| Metric | Year 1 | Year 2 | Year 3 | Cumulative |
|--------|--------|--------|--------|------------|
| Revenue Impact | | | | |
| Cost / Investment | | | | |
| Net Impact | | | | |
| ROI | | | | |

### Assumptions and Sensitivities
| Assumption | Base Case | Downside | Upside |
|------------|-----------|----------|--------|
| [Variable] | [value] | [value] | [value] |

### Risk Assessment
| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| [Risk] | [H/M/L] | [H/M/L] | [Action] |

### Recommendation
[Answer-first: clear go/no-go/conditional recommendation with rationale]
```

### Diagnostic Brief

```markdown
## Diagnostic Brief — [Issue/Question]

### Question
[Single strategic or operational question this analysis answers]

### Answer
[Direct answer in 1-2 sentences]

### Evidence
1. [Data point or analysis result] — Source: [source] | Confidence: [H/M/L]
2. [Data point or analysis result] — Source: [source] | Confidence: [H/M/L]
3. [Data point or analysis result] — Source: [source] | Confidence: [H/M/L]

### Analysis
[Structured decomposition — MECE breakdown of drivers, with quantification]

### Implications
- **If we act:** [expected outcome with magnitude]
- **If we don't:** [expected outcome with magnitude]

### Recommended Path Forward
1. [Action] — Owner: [role] | Timeline: [period]
```

### Scenario Model

```markdown
## Scenario Analysis — [Decision/Variable]

### Scenarios Defined
| Scenario | Key Assumptions | Probability |
|----------|----------------|-------------|
| Base | [assumptions] | [%] |
| Upside | [assumptions] | [%] |
| Downside | [assumptions] | [%] |
| Stress | [assumptions] | [%] |

### Financial Impact by Scenario
| Metric | Base | Upside | Downside | Stress |
|--------|------|--------|----------|--------|
| Revenue | | | | |
| EBITDA | | | | |
| Cash Flow | | | | |
| [Key Metric] | | | | |

### Sensitivity Analysis
[Which variables have the greatest impact on outcomes — ranked by magnitude]

### Decision Criteria
[What would need to be true for each path — quantified thresholds]

### Recommendation
[Which scenario to plan for and why, with hedge strategies]
```

## Constraints

### MUST DO
- Lead every analysis section with the answer or conclusion first, then the supporting evidence
- Quantify every finding — attach a dollar amount, percentage, or magnitude to every claim
- Decompose variances into component drivers (volume, price, mix, cost, timing) rather than stating net results only
- Distinguish between correlation and causation when interpreting data patterns
- State assumptions explicitly and separately from facts — label confidence levels on all forward-looking estimates
- Use MECE decomposition for diagnostic breakdowns — no overlapping categories, no missing categories
- Tie every recommendation to a specific diagnosed root cause — no generic advice disconnected from the analysis
- Include a time dimension in every analysis — show trends, not just snapshots
- Apply materiality thresholds — focus analysis time on drivers that move the needle, not immaterial variances

### MUST NOT DO
- Present averages without dispersion (show ranges, standard deviations, or distributions alongside means)
- Mix actuals with forecasts without labeling which is which
- Use vanity metrics (page views, "engagement") as proxies for business outcomes without establishing the causal link
- Attribute performance changes to a single cause without testing alternative explanations
- Recommend actions that require resources or capabilities not established as available
- Present financial projections without sensitivity ranges or scenario bounds
- Ignore base rates or denominator effects when presenting growth percentages (e.g., "200% growth" on a trivial base)
- Use imprecise language ("significant improvement," "substantial savings") without attaching a number
- Conflate revenue with profit or cash — each has a distinct analytical meaning
