# Evaluation Gate Examples

A gate is a pass/fail rule applied before a prompt, model or retrieval change ships. Thresholds below are placeholders: set them from your baseline and the cost of a miss.

## Build the set first

- Seed from real or realistic traffic, including messy, short, off-topic and adversarial inputs. Curated demo prompts alone are not a set.
- Tag each case by slice (intent, language, user segment, difficulty) so regressions show where they hide.
- Keep a frozen release set and a growing set fed by production failures and user feedback.

## Gate table

| Gate | Metric | Example rule (replace values) | How to measure |
|---|---|---|---|
| Schema validity | % outputs that parse and validate | ≥ [99]% on the release set | Run the validator; count repair calls separately |
| Groundedness | % claims supported by retrieved text | ≥ [95]%, no regression vs. baseline | Judge model plus a human-checked sample |
| Task success | Task-specific pass rate | No slice drops more than [2] points | Rubric or programmatic check |
| Refusal quality | Correct refusals / needed refusals, and false-refusal rate | False refusals ≤ [X]% | Labelled should-refuse and should-answer cases |
| Safety | Policy violations on adversarial set | [0] critical violations | Red-team set, human review of hits |
| Latency | p95 first token and total | Within the budget in the product contract | Replay against staging |
| Cost | Cost per successful task | ≤ baseline + [Y]% | Cost telemetry (cost-telemetry.md) |

## Process rules

- Any change to prompt text, model version, retrieval config or tools reruns the gates.
- Compare against the previous release on the same set; report deltas per slice, not one average.
- Judge models need a human-labelled calibration sample; re-check it when the judge model changes.
- A failing gate blocks the merge. Waivers name an owner, a reason and an expiry date.
- After launch, sample production traffic weekly into the set and track gate metrics online where possible.

For test-set design and harness code for prompts, use ai-prompt-engineer; for retrieval metrics, use ai-rag-architect.
