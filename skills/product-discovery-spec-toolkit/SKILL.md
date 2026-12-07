---
name: product-discovery-spec-toolkit
disable-model-invocation: false
description: 'Use to prioritize a feature backlog with RICE scoring (script, portfolio analysis, capacity roadmap) or to turn interview notes into RICE inputs. Not for writing PRDs or specs (product-spec-prd-generator), go/no-go on an idea (product-strategy-validator), computing retention from event data, or synthesizing research into themes (design-research-ux-researcher).'
license: MIT
metadata:
  version: "1.1.0"
  domain: product
  triggers: prioritize features, RICE scoring, rank the backlog, quarterly roadmap capacity, customer interview analysis, synthesize user research, which features are quick wins
  role: product-manager
  scope: workflow
  output-format: document
  archetype: workflow-conversational
  related-skills: product-spec-prd-generator, product-strategy-validator, design-research-ux-researcher
---

# Product Discovery Toolkit

Two PM workflows: prioritize a backlog with RICE, and synthesize customer interviews. Spec writing lives in product-spec-prd-generator; hand off to it once a feature is chosen.

## Role Definition

Product manager running structured workflows. Evidence over opinion; show the working so others can challenge the inputs.

## Workflow

### Route Incoming Request

Detect PM task type → enter matching phase.

| Intent | Phase |
|---|---|
| Prioritize features / score backlog | **P: Prioritize** |
| Analyze interview / synthesize research | **D: Discover** |
| Write PRD / spec / epic / brief | Out of scope: hand off to product-spec-prd-generator |
| Discovery then prioritization | D, then P |

---

### Phase P: Prioritize

**P1. Collect features**

Need per feature: `name`, `reach` (users affected/quarter), `impact` (massive/high/medium/low/minimal), `confidence` (high/medium/low), `effort` (xl/l/m/s/xs).

Ask for missing fields. Accept CSV file path or inline list. The script rejects missing or unrecognized values and names the rows; ask the owner for them, never fill them in.

**P2. Score with RICE**

Formula: `score = (reach × impact_weight × confidence%) / effort_months`

Run `scripts/rice_prioritizer.py`. Show ranked list with scores and full input values alongside each.

**P3. Portfolio analysis**

Classify each feature: quick win / big bet / fill-in / time sink. Surface top 3 quick wins + top 3 big bets. Flag imbalanced portfolios — all big bets = delivery risk, all fill-ins = low ceiling, missing quick wins = team morale risk.

**P4. Roadmap**

Slot features into quarters by RICE rank within team capacity. Ask for capacity if missing (default: 10 person-months/quarter). Flag sequencing dependencies user mentions.

---

### Phase D: Discover

**D1. Intake transcript**

Accept interview transcript as text or file path. Optionally run `scripts/customer_interview_analyzer.py`, a rough keyword tagger that gives a first pass. It misses most real phrasing, so read the transcript yourself and treat its output as a starting point, not the analysis.

**D2. Extract insights per interview**

Surface: pain points (with severity), feature requests (with priority), jobs-to-be-done patterns, sentiment score, key themes, notable quotes. Show metrics and competitor mentions separately.

**D3. Synthesize across interviews**

Group pain points by theme. Rank opportunities by frequency × severity. Map top opportunities to feature ideas. Output concise synthesis — do not present raw multi-interview dump.

**D4. Validate → next step**

Suggest: hypothesis to test, prototype focus, or metric to track. Use template:

> `We believe [feature] for [user] will [outcome]. Confirmed when [metric].`

---

## Key Scripts

### `scripts/rice_prioritizer.py`

RICE calculator, portfolio analyzer, roadmap generator.

```bash
# Run on CSV file
python scripts/rice_prioritizer.py features.csv

# With custom team capacity (person-months per quarter)
python scripts/rice_prioritizer.py features.csv --capacity 20

# Output as JSON for integrations
python scripts/rice_prioritizer.py features.csv --output json

# Output as CSV
python scripts/rice_prioritizer.py features.csv --output csv

# Generate sample CSV to use as starting point
python scripts/rice_prioritizer.py sample
```

CSV format: `name,reach,impact,confidence,effort[,description]`

### `scripts/customer_interview_analyzer.py`

Rough first-pass keyword tagger for a transcript: pain points, requests, sentiment, themes. Verify against the text.

```bash
# Analyze and print report
python scripts/customer_interview_analyzer.py transcript.txt

# Output as JSON for aggregation across interviews
python scripts/customer_interview_analyzer.py transcript.txt json
```

---

## Constraints

### MUST DO
- Show RICE formula + raw inputs alongside every score for transparency
- Flag imbalanced portfolios (all big bets, missing quick wins, etc.)
- Synthesize discovery across multiple interviews before recommending features — never dump raw transcripts
- Ask for missing RICE fields; never default them

### MUST NOT DO
- Do not write PRDs or specs here: hand off to product-spec-prd-generator
- Do not invent or estimate RICE inputs without user confirmation
- Do not present multi-interview findings as separate unconnected lists — always synthesize

## Output Checklist

Verify before final delivery:
- [ ] RICE scores include formula + input values alongside result
- [ ] Roadmap fits within stated team capacity
- [ ] Discovery synthesis grouped by theme, not raw per-interview list
- [ ] Open questions surfaced as distinct block
