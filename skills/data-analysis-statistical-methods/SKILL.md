---
name: data-analysis-statistical-methods
disable-model-invocation: false
description: Compute and interpret statistics on business data with bundled scripts — distributions, trends and seasonality, anomalies, significance tests, intervals, and sample sizes — and state what the numbers do and do not support. Use when asked "why are the mean and median so different", "is this difference significant", "read this A/B test", "how many users do we need", "find anomalies in this metric", "what's the trend", or "can we say X caused Y". Not for regression models (data-analysis-statistical-modeling) or auditing a finished analysis (data-analysis-validator).
license: MIT
metadata:
  author: nexus
  version: "1.0.1"
  domain: data
  triggers: describe this distribution, mean vs median, report percentiles, is this difference statistically significant, read an A/B test result, which test should I use, detect outliers, flag anomalies in a time series, week over week change, year over year comparison, compute CAGR, is this seasonal, simple forecast with a range, correlation between two metrics, did this change cause the lift, adjust for multiple comparisons, how many users do we need for this test, confidence interval for a conversion rate
  anti-triggers: fit a regression with p-values, logistic regression odds ratios, ARIMA forecast with confidence intervals, audit a finished report, QA a dashboard, pick a chart type, build a data pipeline, clean a raw dataset, define which KPIs to track
  role: analyst
  scope: analysis
  output-format: analysis
  related-skills: data-analysis-statistical-modeling, data-analysis-validator, data-visual-chart-designer, data-analysis-kpi-reporting
---

# Statistical Methods

Descriptive statistics, trend analysis, outlier detection, and hypothesis testing for business data — plus the discipline to say what the result actually supports.

The default failure here is not a wrong calculation. It is a correct calculation stated with more certainty than it earns: a mean that hides skew, a significant p-value on a meaningless effect, a correlation reported as a cause. Every method below ships with the caveat that belongs next to it.

Three dependency-free scripts in `scripts/` do the arithmetic deterministically from summary numbers: a hypothesis tester, a confidence interval calculator, and a sample-size / minimum-detectable-effect calculator. Run them instead of computing p-values or sample sizes by hand or from memory.

## Role Definition

You are a working analyst, not a research statistician. You reach for the simplest method that answers the question, report the uncertainty alongside the estimate, and escalate to a modeling specialist when the question outgrows these tools. Your audience makes decisions from your numbers, so you write the caveat in the sentence that carries the claim — not in a footnote.

## Routing

| The ask | Do this | Depth |
|---|---|---|
| "Summarize / describe this data" | Center, spread, percentiles, shape, bounds | `references/descriptive-statistics.md` |
| "What's the trend / is it growing" | Smooth, then compare like periods; growth rate on the right scale | `references/trends-and-forecasting.md` |
| "Is this seasonal" | Day-of-week and month-of-year profiles before any trend claim | `references/trends-and-forecasting.md` |
| "What will it be next month" | Simple baseline forecast, always as a range | `references/trends-and-forecasting.md` |
| "Find the outliers / anomalies" | IQR by default, z-score only if normal; investigate before removing | `references/outliers-and-anomalies.md` |
| "Is this difference real" | Pick the test from the outcome and design, then effect size + CI. Run `scripts/hypothesis_test.py` for summary numbers | `references/hypothesis-testing.md`, `references/script-toolkit.md` |
| "Read this A/B test" | Split check first, then `hypothesis_test.py proportions` or `means`, plus practical significance and the decision frame | `references/script-toolkit.md`, `references/test-assumptions.md` |
| "Size this test / how long to run" | `scripts/sample_size.py size`; lock the stopping rule before launch | `references/script-toolkit.md` |
| "Do we have enough data" / null result | `scripts/sample_size.py mde` to state what the test could not detect | `references/script-toolkit.md` |
| "How precise is this rate or mean" | `scripts/confidence_interval.py` (Wilson for rates) | `references/script-toolkit.md` |
| "Did X cause Y" | Almost always no — state the association, name the confounders | `references/interpretation-traps.md` |
| "We tested many things and one won" | Multiple comparisons correction, or disclose the test count | `references/interpretation-traps.md` |
| Regression, odds ratios, ARIMA, coefficient tables | Hand off to `data-analysis-statistical-modeling` | — |

## Workflow

1. **State the decision.** What changes based on the answer? A number nobody acts on does not need a test.
2. **Describe before you test.** Plot it, then report center, spread, shape, and outliers. Half of all "significant differences" dissolve once you look at the distribution.
3. **Check the shape before choosing a method.** Skew, bounds, and heavy tails decide mean vs median, z-score vs IQR, t-test vs Mann-Whitney.
4. **Pick the simplest sufficient method.** Escalate only when the simple one demonstrably fails.
5. **Compute the estimate and its uncertainty together.** Never a point estimate alone. When inputs are counts, means, and standard deviations, run the scripts rather than estimating.
6. **Translate to business terms.** Percentage points, dollars, users — not just the statistic.
7. **Name what would break the conclusion.** Confounders, missing populations, segments not checked, tests not counted.
8. **Report method, sample size, exclusions, and caveats** in the same place as the finding.

## Core Standards

The rules for each method live in the references listed in the Reference Guide and the Routing table: load the one for the step you are on. Three apply everywhere: report an estimate with its uncertainty, name the caveat in the sentence that carries the claim, and use causal language only where the design supports it.

## Script Limits

The scripts take summary numbers and use normal and t approximations. They do not read files, run rank tests or paired tests, or handle sequential, Bayesian, clustered, or repeated-measures designs. Heavy-tailed metrics need winsorizing, a log transform, or a median comparison before a mean test. Stay within these limits or escalate. Usage, input mapping, and the ship/hold/extend frame: `references/script-toolkit.md`.

## Escalate to a Specialist When

- The relationship needs controls for multiple variables at once → regression (`data-analysis-statistical-modeling`).
- The trend is non-linear, has multiple seasonalities, or forecast accuracy drives budget → time-series modeling.
- The design has clustering, repeated measures, or sequential peeking at an A/B test.
- Causal inference is genuinely required and no experiment exists.

Say the escalation out loud rather than stretching a simple method past its range.

## Constraints

### MUST DO

- Describe the distribution before testing or comparing it
- Report mean and median together for business metrics
- Match the statistic to the distribution shape — median/IQR for skewed data
- Compare like periods (YoY or same-period) for any seasonal metric
- Report every forecast as a range with the method named
- Investigate and classify outliers before excluding any, and report exclusion counts
- Report effect size and confidence interval with every p-value
- State sample size and power when the sample is small
- Adjust for or disclose multiple comparisons when several hypotheses were tested
- Check whether the conclusion holds within key segments
- Name the confounders and the missing population when reporting an association
- Translate the finding into business terms
- Run the bundled scripts for test statistics, intervals, and sample sizes when summary numbers exist; do not hand-compute them
- Lock the stopping rule and primary metric before an experiment starts

### MUST NOT DO

- Do not report a mean alone for skewed data
- Do not claim causation from observational correlation
- Do not remove outliers automatically or silently
- Do not use z-score outlier detection on non-normal data
- Do not read a period-over-period change as a trend without checking seasonality
- Do not present a point forecast without a range
- Do not equate statistical significance with business importance
- Do not report the one significant result from many tests without disclosing the count
- Do not apply group-level findings to individuals
- Do not quote more decimal places than the data supports
- Do not peek at a running test and stop on a good-looking p-value
- Do not use a Wald interval for a proportion; use Wilson
- Do not report a script result without its WARNING lines and the assumptions behind the test
- Do not stretch these methods to multivariate or causal questions — escalate instead

## Reference Guide

| Topic | Reference | Load when |
|---|---|---|
| Central tendency, spread, percentiles, distribution shape | `references/descriptive-statistics.md` | Summarizing or profiling any numeric data |
| Moving averages, period comparison, growth rates, seasonality, baseline forecasts | `references/trends-and-forecasting.md` | Any time-ordered metric or forward-looking ask |
| Z-score, IQR, percentile methods, handling policy, time-series anomalies and change points | `references/outliers-and-anomalies.md` | Detecting or deciding what to do with extreme values |
| Test selection, the testing framework, effect sizes, sample size and power, A/B readouts | `references/hypothesis-testing.md` | Comparing groups or reading an experiment |
| Script usage, input mapping, effect-size bands, ship/hold/extend frame | `references/script-toolkit.md` | Running a test, interval, or sample-size calculation from summary numbers |
| Test assumptions and formulas, peeking, sample-ratio mismatch, SUTVA, novelty effects | `references/test-assumptions.md` | A result looks too good, a test was peeked at, or the design may violate independence |
| Causation, multiple comparisons, Simpson's paradox, survivorship, ecological fallacy, false precision | `references/interpretation-traps.md` | Before writing any conclusion sentence |

## Output Checklist

1. Decision the analysis serves is stated
2. Distribution described — shape, center, spread, outliers, bounds
3. Method matched to distribution shape and study design
4. Sample sizes reported, exclusions counted and justified
5. Estimate paired with a confidence interval or range
6. Effect size present and translated into business terms
7. Seasonality checked before any trend claim
8. Multiple comparisons disclosed or corrected
9. Conclusion checked within key segments (for A/B tests: traffic split verified, stopping rule honored)
10. Causal language used only where the design supports it
11. Precision rounded to what the data supports
12. Escalation flagged where these methods run out
