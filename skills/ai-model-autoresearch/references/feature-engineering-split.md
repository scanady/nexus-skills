# Feature Engineering Split

Feature engineering spans two files. The split is deliberate — it keeps domain knowledge fixed while letting the agent explore learned representations.

**`src/[slug]/prepare.py` (fixed, read-only) — Domain features:**
- Features requiring business logic or domain expertise (e.g., "policy in surrender period" flag, affordability quartile, tenure bucket)
- Explicit interaction terms with known actuarial/domain meaning (e.g., premium_to_income_ratio)
- Cleaning transforms: null imputation strategy, outlier clip bounds, categorical encoding scheme
- Calendar/time-derived features (day of week, month, seasonality flags)
- Aggregation features from transaction history (rolling averages, cumulative counts)

These are locked because changing them between experiments breaks comparability — you can't tell if a metric improvement came from the model or the data.

**`src/[slug]/train.py` (agent-modifiable) — Learned features:**
- Learned embeddings for categorical features (instead of label encoding)
- Cross-feature attention or interaction layers (letting the model discover non-obvious combinations)
- Polynomial or higher-order feature layers within the network
- Feature selection via learned gating or attention weights
- Input normalization variants (layer norm, batch norm on input, learned scaling)

These are safe for the agent to experiment with because they don't change the raw input data — they change how the model interprets it.

**Rule of thumb:** If creating the feature requires knowing something about the business domain that isn't in the data itself, it belongs in `src/[slug]/prepare.py`. If it's a mathematical transform the model could theoretically learn, it belongs in `src/[slug]/train.py`.

