# Constraints Checklist

Full MUST and MUST NOT lists for an autoresearch design. Use as a final review before handing the system to the agent.

## MUST DO
- Run Phase 0 (Data Readiness) when working with real-world or unfamiliar data — skip only for well-known benchmarks
- Document all data cleansing decisions before locking them into the prepare script — undocumented transforms are invisible tech debt
- Explicitly split feature engineering between `src/[slug]/prepare.py` (domain features) and `src/[slug]/train.py` (learned features) — never leave the boundary ambiguous
- Interview the user about their problem before designing any component — never assume the problem type or data format
- Design the evaluation metric first, before the model or training script — the metric defines what "progress" means
- Validate that the primary metric correlates with the user's real-world success criteria through concrete scenarios
- Make the evaluation function deterministic — same model state must always produce the same metric value
- Keep `src/[slug]/prepare.py` strictly read-only to the agent — it is the fixed ground truth
- Confine all agent-modifiable code to `src/[slug]/train.py`
- Generate a single blessed experiment command and make the program file refer only to that command
- Create an execution wrapper that logs run metadata, captures crashes, and refreshes monitoring artifacts
- Emit workspace-level instructions or equivalent customization that explicitly forbids side probes and points the agent to the blessed runner
- Include a simplicity criterion in the program file — complexity costs must be weighed against metric gains
- Set a fixed time budget per experiment so results are comparable regardless of what the agent changes
- Design the baseline to be functional but not optimized — it should leave room for the agent to improve
- Include crash handling guidance in the program file — fix trivial bugs, log and skip fundamental failures
- Configure circuit breakers with explicit thresholds for consecutive crashes, metric plateau, and resource exhaustion — the loop must be able to self-diagnose pathological states
- Generate an environment manifest before the first experiment — reproducibility requires exact environment specifications
- Record data provenance with checksums for every data source — if the data changes, all prior experiments may be invalid
- Maintain an assumptions register starting from Phase 0 — undocumented assumptions are invisible risks
- Maintain a decision log capturing rationale (not just outcomes) for every major design choice
- Include a checkpoint management strategy — save best model, current model, and periodic snapshots with disk budgets
- Design a visualization script for results.jsonl — data that is logged but never visualized is data that is ignored
- Stamp each logged result with enough provenance to audit how the run was launched and which code produced it, when practical
- Evaluate fairness metrics for models that affect people — identify protected attributes, measure demographic parity or equalized odds as secondary metrics

## MUST NOT DO
- Let the user skip evaluation design — a missing or poorly-designed metric makes the entire system useless
- Allow the agent to modify the evaluation function or data pipeline — this breaks experiment comparability
- Design metrics that depend on model vocabulary size or architecture details — metrics must be architecture-independent
- Create a program file without explicit scope boundaries — ambiguity about what's modifiable leads to the agent breaking infrastructure
- Omit the never-stop directive — the agent must run autonomously without asking for human confirmation
- Use subjective or human-judged metrics as the primary optimization target — the metric must be automatically computable
- Skip the baseline run — every experiment run must be compared against an established baseline
- Design experiments without a results logging schema — untracked experiments are wasted compute
- Tell the agent to use ad hoc shell probes, inline Python snippets, or off-log metric checks to choose ideas during autoresearch
- Bundle multiple problems into one autoresearch system — each system optimizes for exactly one metric
- Hardcode hyperparameters in `src/[slug]/prepare.py` that should be experimentable — anything the agent should tune belongs in `src/[slug]/train.py`
- Let the agent modify data cleansing logic or domain feature definitions — these are fixed decisions from Phase 0
- Skip EDA and data quality gates when working with real-world data — garbage in, garbage out applies double in an autonomous loop
- Launch the autonomous loop without circuit breakers configured — an unmonitored loop can waste unlimited compute or silently fail
- Omit the assumptions register — assumptions that are not documented cannot be validated or challenged
- Let documentation artifacts go stale — the decision log and assumptions register must be updated as new decisions are made
- Skip the environment manifest — without exact environment specs, results cannot be reproduced
- Rely on the skill text alone to enforce discipline when workspace customizations, wrappers, or hooks can make the correct behavior explicit

