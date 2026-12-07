# Linear Models

Regression for continuous outcomes: OLS and its variants for correlated or heteroskedastic errors, quantile regression, and mixed effects. All examples assume `import statsmodels.api as sm` and a design matrix built with `X = sm.add_constant(X_data)`.

## Choosing the Variant

| Situation | Use | Why |
|-----------|-----|-----|
| i.i.d., constant-variance errors | `OLS` | standard baseline |
| Known non-constant variance | `WLS(weights=1/var)` | down-weight noisy observations |
| Known error covariance Σ | `GLS(sigma=Σ)` | general correlated errors |
| Autocorrelated (time series) errors | `GLSAR` or OLS + HAC SEs | serial correlation |
| Parameters drift over time | `RecursiveLS` / `RollingOLS` | detect structural change |
| Care about quantiles / outlier-robust | `QuantReg` | conditional median or tails |
| Grouped / repeated-measures data | `MixedLM` | random effects for clusters |

Rule of thumb: fit OLS first, diagnose, then upgrade only if a diagnostic fails. Often the fix is robust standard errors on the OLS fit rather than a different estimator.

## OLS

```python
X = sm.add_constant(X_data)
res = sm.OLS(y, X).fit()
print(res.summary())
```

Prediction with intervals — `mean_ci_*` is the confidence interval for the mean, `obs_ci_*` the (wider) prediction interval for a new observation:

```python
pred = res.get_prediction(sm.add_constant(X_new)).summary_frame()
pred[["mean", "mean_ci_lower", "mean_ci_upper", "obs_ci_lower", "obs_ci_upper"]]
```

## WLS and Feasible WLS

When variance is known, weight by its inverse. When unknown, estimate it from an OLS pass:

```python
ols = sm.OLS(y, X).fit()
# model log squared residuals to estimate variance
var_hat = sm.OLS(np.log(ols.resid**2), X).fit().fittedvalues
res = sm.WLS(y, X, weights=1/np.exp(var_hat)).fit()
```

## GLS and GLSAR

`GLS(y, X, sigma=Σ)` handles an arbitrary known covariance. For AR(p) errors in time-series regression, `GLSAR(y, X, rho=1).iterative_fit()` estimates the AR structure iteratively; inspect `res.model.rho`.

## Time-Varying Parameters

```python
from statsmodels.regression.recursive_ls import RecursiveLS
from statsmodels.regression.rolling import RollingOLS

rls = RecursiveLS(y, X).fit()      # rls.recursive_coefficients, rls.cusum (structural breaks)
roll = RollingOLS(y, X, window=60).fit()   # roll.params is a DataFrame over time
```

## Quantile Regression

Models conditional quantiles instead of the mean; robust to outliers at q=0.5. Fit each quantile separately and compare coefficients across quantiles to see distributional effects:

```python
from statsmodels.regression.quantile_regression import QuantReg
model = QuantReg(y, X)
fits = {q: model.fit(q=q) for q in [0.1, 0.25, 0.5, 0.75, 0.9]}
```

## Mixed Effects

For nested/hierarchical data (students in schools, repeated measures per subject):

```python
from statsmodels.regression.mixed_linear_model import MixedLM
# random intercept
MixedLM(y, X, groups=group_ids).fit()
# random intercept + slope
MixedLM(y, X, groups=group_ids, exog_re=X_random).fit()
```

## Diagnostics

Run the residual, heteroskedasticity, autocorrelation, multicollinearity and influence checks in `diagnostics.md` before trusting the coefficient table.

## Coefficient Tests, Robust SEs, Model Comparison

Joint and linear-restriction tests: `res.f_test("x1 = x2 = 0")`, `res.wald_test(...)`. Robust covariance (HC3, HAC, cluster) and the residual tests are in `diagnostics.md`. Nested models: `anova_lm(res_restricted, res_full)`; non-nested: compare `.aic`/`.bic`.

## Pitfalls

- Missing `add_constant` → no intercept, biased everything.
- Heteroskedasticity ignored → wrong SEs; use WLS or HC SEs.
- Autocorrelated errors with plain OLS SEs → over-confident; use GLSAR or HAC.
- Interpreting coefficients under multicollinearity → check VIF/condition number first.
- Confidence vs prediction intervals confused → prediction intervals are wider.
- Comparing models fit on different row subsets (e.g. after differing NA drops).
