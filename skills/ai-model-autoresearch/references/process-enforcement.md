# Process Consistency Enforcement (Phase 5.5)

Design the enforcement layer that makes the program file operational instead of merely aspirational.

**Required outputs:**
- **Blessed runner**: a single experiment command such as `python -m [slug].run_experiment --description "..."` that becomes the only supported path for logged runs
- **Direct-run guard**: `train.py` should require an explicit override flag or environment variable for manual debugging so autonomous work does not casually bypass the runner
- **Workspace instructions**: a `copilot-instructions.md` or `AGENTS.md` file that says the process itself is part of the project and prohibits side probes during autoresearch
- **File-specific instructions**: an `.instructions.md` file scoped to `src/[slug]/train.py` that reinforces one-change-per-experiment and runner-only execution
- **Optional hooks**: if the environment supports hooks, provide a blocking rule for known bad patterns such as direct `train.py` runs or inline Python probes during autoresearch

**What the runner must do:**
- Launch exactly one logged experiment
- Write or overwrite `output/[slug]/run.log`
- Append one row to `output/[slug]/results.jsonl` on success and on crash
- Stamp provenance fields such as runner name, git commit, branch, timestamp, and train-script hash when practical
- Refresh monitoring artifacts after each run

**Design principle:** skill text and markdown instructions are advisory. If you want a process that stays consistent, you must create artifacts that make the correct path the default and the incorrect path inconvenient or blocked.

