# Tests and Diagnostics

The validation layer: assumption tests, influence detection, and robust covariance. Group-comparison tests, multiple-comparison corrections, power and effect sizes belong to `data-analysis-statistical-methods`. Run the relevant checks *before* trusting any coefficient or p-value. Imports vary per test and are shown inline.

## Residual Assumption Tests

Fit a model, then interrogate its residuals.

| Concern | Test | Call | H0 |
|---------|------|------|----|
| Autocorrelation | Ljung-Box | `acorr_ljungbox(resid, lags=10, return_df=True)` | no autocorrelation |
| Autocorrelation (1st order) | Durbin-Watson | `durbin_watson(resid)` | ≈2 means none |
| Autocorrelation (general) | Breusch-Godfrey | `acorr_breusch_godfrey(res, nlags=5)` | no autocorrelation |
| Heteroskedasticity | Breusch-Pagan | `het_breuschpagan(resid, exog)` | constant variance |
| Heteroskedasticity (general) | White | `het_white(resid, exog)` | constant variance |
| Volatility clustering | ARCH | `het_arch(resid, nlags=5)` | no ARCH effects |
| Normality | Jarque-Bera | `jarque_bera(resid)` | normal |
| Normality | Omnibus | `omni_normtest(resid)` | normal |
| Normality | Anderson-Darling | `normal_ad(resid)` | normal |
| Normality | Lilliefors | `lilliefors(resid, dist="norm")` | normal |
| Functional form | Ramsey RESET | `linear_reset(res, power=2)` | correctly specified |
| Linearity | Harvey-Collier | `linear_harvey_collier(res)` | linear |

Diagnostic tests live in `statsmodels.stats.diagnostic`; Durbin-Watson, Jarque-Bera, Omnibus in `statsmodels.stats.stattools`. Most return `(stat, p, ...)`; p<0.05 rejects H0.

## Multicollinearity

```python
from statsmodels.stats.outliers_influence import variance_inflation_factor
[variance_inflation_factor(X.values, i) for i in range(X.shape[1])]
```

VIF: >5 moderate, >10 serious, >20 severe. Condition number `res.condition_number`: 10–30 moderate, >30 strong, >100 severe.

## Influence and Outliers

```python
infl = res.get_influence()          # OLSInfluence; GLMInfluence(res) for GLMs
```

| Quantity | Attribute | Flag when |
|----------|-----------|-----------|
| Leverage (hat) | `infl.hat_matrix_diag` | > 2p/n |
| Cook's distance | `infl.cooks_distance[0]` | > 4/n |
| DFFITS | `infl.dffits[0]` | \|·\| > 2·√(p/n) |
| DFBETAs | `infl.dfbetas` | \|·\| > 2/√n (per coefficient) |
| Studentized resid | `infl.resid_studentized_external` | \|·\| > 3 |

`influence_plot(res, criterion="cooks")` combines leverage, residual, and Cook's D in one view (bubble size = influence).

## Robust Covariance

Same estimates, defensible SEs:

```python
res.get_robustcov_results(cov_type="HC3")                       # heteroskedasticity (HC0–HC3)
res.get_robustcov_results(cov_type="HAC", maxlags=4)            # + autocorrelation (Newey-West)
res.get_robustcov_results(cov_type="cluster", groups=cluster)   # clustered data
```

## Pitfalls

- Skipping assumption tests, then over-trusting the coefficient table.
- Reporting p-values without effect sizes or confidence intervals; for power, effect sizes and multiple comparisons use `data-analysis-statistical-methods`.
