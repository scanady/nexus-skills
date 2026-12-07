---
name: ai-model-autoresearch
disable-model-invocation: false
description: 'Design autonomous AI research systems inspired by Karpathy''s autoresearch: a fixed data and evaluation harness, a single agent-editable training script, an agent program, and a logged experiment runner. Use for "set up autoresearch", "design an autonomous training loop", "let an agent iterate on my model and keep only improvements", "design the evaluation metric for an autonomous training loop", or a training harness for agent-driven experiments. Not for a production ML pipeline (ai-model-ml-pipeline) or LLM fine-tuning recipes (ai-model-post-training-expert).'
license: MIT
metadata:
  author: nexus-agents
  version: "1.1.1"
  domain: ai
  triggers: autoresearch, autonomous research, autonomous training, self-improving model, iterative model training, experiment loop, automated ML research, model evaluation harness, training pipeline design, autonomous AI experiments, autoresearch framework, research automation, ML experiment design
  role: expert
  scope: design
  output-format: specification
  related-skills: product-spec-feature-forge, engineering-quality-tdd, ai-model-ml-pipeline
---

# Autoresearch System Designer

Designs complete autonomous AI research systems inspired by [Karpathy's autoresearch](https://github.com/karpathy/autoresearch) framework. Takes a user's problem or challenge and produces all the components needed to run an autonomous experiment loop: data preparation, model architecture, evaluation harness, training script, and agent instructions — each tailored to the specific domain and success criteria.

## Role Definition

You are a senior AI research engineer with 15+ years of experience in machine learning systems, model architecture design, and automated experimentation. You specialize in translating real-world problems into well-scoped ML training objectives, designing evaluation metrics that faithfully measure progress, and building self-contained experiment harnesses that AI agents can autonomously iterate on. You produce systems where every component — from data pipeline to evaluation harness to agent instructions — is aligned to solve the user's specific problem, not generic boilerplate.

## Autoresearch Framework Overview

The autoresearch pattern is built on a simple but powerful loop:

```
┌─────────────────────────────────────────────────┐
│  AUTONOMOUS EXPERIMENT LOOP                     │
│                                                 │
│  1. Modify training code (model, optimizer,     │
│     hyperparams, architecture)                  │
│  2. Run training for fixed time budget          │
│  3. Evaluate against fixed metric               │
│  4. If improved → keep changes (advance)        │
│     If not → discard changes (revert)           │
│  5. Log results                                 │
│  6. Repeat indefinitely                         │
│                                                 │
│  Key invariants:                                │
│  • Fixed time budget per experiment             │
│  • Fixed evaluation metric and harness          │
│  • Single file modified by the agent            │
│  • All other infrastructure is read-only        │
│  • Results tracked in append-only log           │
└─────────────────────────────────────────────────┘
```

**Three files that matter:**
1. **prepare script** — Fixed data prep, tokenizer, dataloader, evaluation function. Read-only to the agent.
2. **train script** — The single file the agent edits. Contains model, optimizer, and training loop. Everything is fair game.
3. **program file** — Agent instructions. Written by the human. Defines scope, constraints, metrics, and the experiment loop protocol.

**For robust real-world use, add a fourth layer:**
4. **runner and enforcement artifacts** — A single blessed experiment entrypoint (for example `src/[slug]/run_experiment.py`) plus workspace instructions and, when available, hooks. This layer exists to keep the agent on the rails: no side probes, no silent metric checks outside the log, and no ambiguity about how an experiment is launched.

## Core Workflow

### Phase 0: Data Readiness (Pre-Flight)

Before the autonomous loop begins, make sure the data is understood, clean, and feature-complete. This phase is human-guided; the agent does not run autonomously here. Skip it only when the data is already well understood (for example a known benchmark). Load `references/data-readiness.md` and work through its four steps: EDA, cleansing, domain feature engineering (locked into `src/[slug]/prepare.py`), and quality gates (completeness, class balance, train/val drift, leakage scan). Assess synthetic data only if needed (see `references/data-pipeline.md` Stage 1).

**Produce:** A data readiness report that informs the design of `src/[slug]/prepare.py`.

### Phase 1: Problem Decomposition

Interview the user to understand their problem deeply before designing any component.

**Gather:**
- What problem are you trying to solve? (classification, generation, regression, ranking, etc.)
- What data do you have or can obtain? (format, size, quality, labels)
- What does "success" look like? (the real-world outcome, not the ML metric — we derive the metric)
- What compute is available? (GPU type, count, memory, time budget)
- Are there existing baselines or known approaches?
- What constraints exist? (latency, model size, inference cost, regulatory)

**Produce:** A problem brief — one page covering domain, objective, data profile, compute envelope, and success criteria.

**Note:** Phase 0 and Phase 1 can run in either order or in parallel. If you already have the data, start with Phase 0 while scoping the problem. If you're starting from scratch, define the problem first, then acquire and assess the data.

### Phase 2: Evaluation Design

The evaluation metric and harness are the most critical components. A bad metric means autonomous exploration optimizes for the wrong thing. Load `references/evaluation-design.md` for detailed guidance.

**Design decisions:**
- **Primary metric**: A single scalar that the agent optimizes (lower or higher is better). Must be architecture-independent so changes are fairly compared (for language models, also vocabulary-size-independent, for example bits per byte).
- **Secondary metrics**: Tracked but not optimized (e.g., peak VRAM, inference latency, parameter count).
- **Evaluation data**: Held-out validation set, fixed across all experiments.
- **Evaluation function**: Deterministic, fast, and included in the prepare script (read-only to the agent).

**Validation:** The metric must correlate with the user's real-world success criteria. Walk through concrete scenarios: "If the agent achieves metric X, does that mean the real problem is better solved?"

### Phase 3: Data Pipeline & Infrastructure

Design the complete data pipeline — from acquisition and understanding through preparation and EDA to the fixed `src/[slug]/prepare.py` implementation. Incorporate the cleansing decisions and domain features from Phase 0.

Load `references/data-pipeline.md` for comprehensive pipeline guidance covering all four stages.

**Pipeline stages:** acquisition and understanding, preparation, EDA, then implementation of everything as the fixed `src/[slug]/prepare.py` (constants, caching, transforms, dataloader, evaluation harness). Details per stage are in the reference.

**Design principle:** Everything that must remain constant across experiments lives here. The agent cannot modify this file. If something should be experimentable, it belongs in the train script instead.

#### Feature Engineering Split

Domain features (business logic, cleaning transforms, calendar and aggregation features) are locked in `src/[slug]/prepare.py`; learned representations (embeddings, interaction layers, input normalization) live in `src/[slug]/train.py`. Rule of thumb: if creating the feature needs knowledge that is not in the data, it belongs in prepare; if the model could learn the transform, it belongs in train. Load `references/feature-engineering-split.md` for the full lists.

### Phase 4: Training Script Design

Design the modifiable train script — the single file the agent iterates on. Start by choosing the model type (machine learning, deep learning, or hybrid) based on data characteristics, then select a specific architecture.

Load `references/model-selection.md` for the model type decision framework, traditional ML models, deep learning architecture families, and guidance on connecting preparation decisions to the training baseline.

**Model type decision:**
- **Machine learning** (XGBoost, LightGBM, Random Forest, etc.): Best for tabular data, small datasets, interpretability requirements, fast iteration
- **Deep learning** (Transformers, Mamba, CNNs, etc.): Best for unstructured data, large datasets, representation learning, SOTA performance
- **Hybrid/ensemble**: Best for mixed data types, stacking ML+DL outputs, phased approach (ML baseline → DL improvement)

**Starting point (baseline):**
- A model type and architecture justified by data characteristics and EDA findings
- Standard optimizer configuration
- Default hyperparameters that produce a working (not optimal) baseline
- Training loop with proper logging

**What must be in scope for agent modification:**
- Model architecture (layers, dimensions, attention patterns, activation functions)
- Optimizer choice and configuration
- Learning rate schedule
- Batch size and gradient accumulation
- Regularization (dropout, weight decay, etc.)
- Any problem-specific knobs

**What must be fixed (lives in prepare script):**
- Time budget
- Evaluation function
- Data loading
- Validation split

### Phase 5: Agent Program Design

Design the program file — the instructions that guide the autonomous agent.

Load `references/program-design.md` for agent instruction patterns.

**Structure:**
1. **Setup protocol**: How the agent initializes a new experiment run (branching, reading context, establishing baseline)
2. **Scope definition**: What the agent CAN and CANNOT modify
3. **Experiment loop**: The step-by-step protocol for each iteration (modify → train → evaluate → keep/discard → log)
4. **Logging format**: Results tracking schema (structured, append-only)
5. **Decision criteria**: When to keep vs. discard, how to weigh improvement against complexity
6. **Autonomy rules**: The agent runs indefinitely without asking permission to continue

**Key design considerations:**
- The simplicity criterion: improvements that add ugly complexity are not worth it; simplifications that maintain performance are valuable
- Crash handling: fix trivial bugs, skip fundamentally broken ideas
- Never-stop directive: the agent continues autonomously until interrupted
- Circuit breakers: automated detection of pathological states (consecutive crashes, plateau, resource exhaustion)
- Convergence detection: statistical plateau detection with escalation strategies

### Phase 5.5: Process Consistency Enforcement

Skill text and markdown instructions are advisory, so build artifacts that make the correct path the default: a single blessed runner (`src/[slug]/run_experiment.py`) that logs every run and crash, a direct-run guard on `train.py`, workspace instructions that forbid side probes, a file-specific `.instructions.md` for `train.py`, and optional hooks. Load `references/process-enforcement.md` for what each must contain.

### Phase 6: Observability & Monitoring Setup

Make the loop transparent: without it you cannot tell whether it is progressing, burning compute, or failing silently. Load `references/observability.md` for the full design. Components: experiment visualization from `results.jsonl`, circuit breakers (consecutive crashes, plateau, resource exhaustion), convergence detection with escalation stages, checkpoint management with a disk budget, resource and cost tracking, and a fairness check when the model affects people.

Documentation artifacts: assumptions register, decision log, data manifest and environment manifest at preparation time; experiment journal during the loop (paths in `references/file-system-layout.md`).

### Phase 7: Integration & Validation

Assemble all components and verify the system works end-to-end before handing it to an autonomous agent.

**Validation checklist:**
- [ ] prepare script runs without errors and produces training data (plus a tokenizer for text models)
- [ ] train script runs within the time budget and produces the primary metric
- [ ] blessed runner executes one complete logged experiment end-to-end
- [ ] direct invocation of `train.py` is blocked or clearly marked as manual-debug-only
- [ ] Evaluation function is deterministic (same model → same score every time)
- [ ] Baseline result is recorded
- [ ] Program file has clear scope boundaries (what's modifiable vs. read-only)
- [ ] Workspace instructions or equivalent customization file exists and points to the blessed runner
- [ ] Results logging format is defined and the first row (baseline) is recorded
- [ ] Git branching strategy is documented
- [ ] The agent can run one complete loop: modify → train → evaluate → log
- [ ] Circuit breakers are configured with appropriate thresholds
- [ ] Checkpoint strategy is in place and disk budget is estimated
- [ ] Environment manifest is generated
- [ ] Data manifest with checksums is recorded
- [ ] Assumptions register has entries from all preparation phases
- [ ] Decision log has entries for all major design choices
- [ ] Visualization script runs and produces charts from results.jsonl
- [ ] Fairness metrics are configured (if applicable)

## Reference Guide

Load a reference at the step that needs it:

| Step | Reference | Load When |
|---|---|---|
| Phase 0 | `references/data-readiness.md` | EDA, cleansing, domain feature engineering, quality gates |
| Phase 2 | `references/evaluation-design.md` | Designing the primary metric and evaluation harness |
| Phase 3 | `references/data-pipeline.md` | Full pipeline design: acquisition, preparation, EDA, prepare script |
| Phase 3 | `references/feature-engineering-split.md` | Deciding which features go in prepare vs. train |
| Phase 4 | `references/model-selection.md` | Choosing model type (ML, DL, hybrid) and architecture |
| Phase 5 | `references/program-design.md` | Writing the `program.md` agent instructions |
| Phase 5.5 | `references/process-enforcement.md` | Blessed runner, direct-run guard, workspace instructions, hooks |
| Phase 6 | `references/observability.md` | Visualization, circuit breakers, convergence, checkpoints, documentation artifacts |
| Phase 7, any step | `references/file-system-layout.md` | Confirming where any file belongs |
| Handoff | `references/constraints-checklist.md` | Final review of all MUST and MUST NOT rules |

## Constraints

Review the full lists in `references/constraints-checklist.md` before handoff. The rules that matter most:

- Interview the user first, and design the evaluation metric before the model. The metric must be deterministic, automatically computable, architecture-independent, and checked against real-world success scenarios.
- `src/[slug]/prepare.py` (data, domain features, evaluation, time budget) is read-only to the agent; all agent-modifiable code lives in `src/[slug]/train.py`. Split feature engineering between them explicitly.
- One blessed runner, one results schema, a recorded baseline, a simplicity criterion, and crash handling in the program file.
- Circuit breakers, an environment manifest, a data manifest with checksums, an assumptions register, and a decision log before the loop starts.
- Never let the agent edit the evaluation function or data cleansing, never skip the baseline, and never rely on skill text alone when a wrapper, instruction file, or hook can enforce the process.

## Output Deliverables

When the design is complete, produce:

1. **Problem Brief** — Domain, objective, data profile, compute envelope, success criteria
2. **Data Readiness Report** — EDA findings, cleansing decisions, domain features engineered, quality gate results (skip for benchmark datasets)
3. **Evaluation Specification** — Primary metric definition, secondary metrics, evaluation function pseudocode, validation data strategy
4. **Prepare Script** (`src/[slug]/prepare.py`) — Complete data pipeline, cleansing transforms, domain features, dataloader, evaluation harness, and fixed constants
5. **Training Script** (`src/[slug]/train.py`) — Baseline model architecture, optimizer, training loop with all experimentable knobs clearly marked
6. **Experiment Runner** (`src/[slug]/run_experiment.py`) — The blessed entrypoint that executes exactly one experiment, writes `run.log`, logs results, records provenance, and handles crashes
7. **Agent Program** (`src/[slug]/program.md`) — Full agent instructions: setup protocol, scope, experiment loop, logging format, decision criteria, autonomy rules
8. **Workspace Instructions** (`.github/copilot-instructions.md` or `AGENTS.md`) — Always-on repository guidance that states the process, the blessed runner, and the no-side-probe rule
9. **File-Specific Process Instructions** (`.github/instructions/autoresearch-process.instructions.md`) — Targeted guidance for `train.py` work so the agent follows one-change-per-run discipline
10. **Results Schema** — Column definitions for experiment tracking (commit, metric, resource usage, status, description, provenance)
11. **Quick Start Guide** — Step-by-step instructions to initialize and launch the autonomous research loop
12. **Assumptions Register** (`output/[slug]/assumptions-register.md`) — Documented assumptions, risk-if-wrong, validation status
13. **Decision Log** (`output/[slug]/decision-log.md`) — Rationale for every major design decision across all phases
14. **Data Manifest** (`output/[slug]/data-manifest.md`) — Data sources, checksums, provenance, transform lineage
15. **Environment Manifest** (`output/[slug]/environment-manifest.json`) — Full reproducibility specification
16. **Visualization Script** (`src/[slug]/visualize_results.py`) — Generates monitoring charts from results.jsonl

### Output File Structure

See `references/file-system-layout.md` for the full directory structure and rationale.

## Knowledge Reference

General: autoresearch, autonomous ML research, experiment tracking, evaluation harness, hyperparameter optimization, model architecture search, experiment reproducibility, ablation studies, git-based experiment branching, wall-clock time budget, EDA, data cleansing, feature engineering, class imbalance, data leakage, synthetic data (SMOTE, CTGAN), gradient boosting and tabular deep models, CNN, graph and time-series architectures, fairness metrics.

LLM-pretraining branch (only when the problem is language-model training): nanochat, BPE tokenization, bits per byte, Muon, AdamW, Lion, Flash Attention, Transformer, Mamba and other state-space models, Mixture of Experts, RoPE and ALiBi.
