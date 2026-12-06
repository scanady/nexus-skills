# Assess: should this page set exist?

Assess decides **go**, **go with conditions**, or **no-go** before design effort is spent. It answers from evidence the owner supplies. Where evidence is missing, say what is missing and which export or check supplies it; do not guess a volume or a traffic forecast.

## Inputs to collect (only what is missing)

| Input | Why | Evidence source |
|---|---|---|
| Dataset: columns, row count, origin, who else has it | defensibility, gate results | the file; `scripts/dataset_quality.py` |
| Page type and the query pattern it serves | playbook choice | the owner; sample queries |
| Demand for the pattern | is anyone searching | `marketing-seo-keyword-strategy` output, or Search Console query export for the pattern |
| What currently ranks for the pattern | intent match, competitor depth | inspect live results for 3-5 sample queries |
| Current index status, if the set exists | Rescue vs Assess | Page indexing report export, sitemap list |
| Monetization (ads, affiliate, leads) | how much pressure sits on page quality | the owner |
| Capacity to maintain | rows go stale | the owner: who updates, how often |

## Criteria

Score each as pass, conditional, or fail with an evidence tag.

| # | Criterion | Pass | Fail |
|---|---|---|---|
| 1 | Demand | the query pattern shows real queries in an export or a named tool; individual entities have demand | pattern only imagined; demand only for the head term |
| 2 | Intent match | live results show pages of this type | results are a tool, a map, or a single guide; your page type does not fit |
| 3 | Data defensibility | the five tests in `data-defensibility.md` pass for most rows | same data, same shape on many sites, nothing added |
| 4 | Per-row completeness | `dataset_quality.py` shows most rows publishable now | most rows would be hold or suppress |
| 5 | Unique per page | two random pages differ in facts and prose, not only in names | pages differ only by a swapped noun |
| 6 | Prose source | a person writes, edits, or reviews; AI use follows the controls in `template-spec.md` | unreviewed AI text at scale |
| 7 | Structure | hubs, URL pattern, and internal links can be built | leaves with no parent; collisions unresolved |
| 8 | Maintenance | an owner and an update rule exist | no one updates stale rows |
| 9 | Monetization fit | page quality does not depend on ad density; AdSense review is planned if ads are used | pages exist mainly to carry ads |

Any hard fail in 2, 3, or 5 makes the set **no-go** as designed. Fails in 4, 6, 7, or 8 are fixable: they become conditions.

## Verdict rules

| Verdict | When | Output |
|---|---|---|
| **Go** | all criteria pass or conditional on small items | design brief, rollout plan, first batch list |
| **Go with conditions** | fixable fails; a subset of rows is publishable now | numbered conditions with owner, check, and the gate that proves each; a first batch limited to rows that clear the gates |
| **No-go** | criteria 2, 3, or 5 fail with no realistic fix | reason with evidence, plus the alternative: one stronger guide or hub page, enriching the data first, or a different page type |

State the verdict first. A no-go is a useful result; do not soften it into a go with a long list of impossible conditions.

## Report template

1. **Verdict**: go, go with conditions, or no-go, in one sentence, plus the main reason.
2. **Page set**: type, playbook (`playbooks.md`), query pattern, row count.
3. **Evidence table**: criterion, result, evidence, tag (`verified`, `inferred`, `assumed`), what would confirm an `assumed` row.
4. **Data gate result**: rows publish, hold, suppress; most-missing fields; duplicate and templated groups (from `dataset_quality.py`).
5. **Conditions**: numbered; each with owner and the check that closes it.
6. **First batch**: which rows, why, and size; the expand and roll-back cut-offs (`indexation-rollout.md`).
7. **Risks and hand-offs**: named skills for the parts outside this skill.
8. **Not assessed**: what data was missing and which export supplies it.

## Other modes: deliverable skeletons

**Design**: playbook choice; data dictionary (required, optional, prose, source, license); template spec table (`template-spec.md`); URL pattern with a clean `url_pattern_expander.py` run; title, H1, and meta patterns; hub plan; internal-link plan; gate settings.

**Rollout**: pre-flight checklist; batch table with row lists; sitemap map; linking plan; per-batch cut-offs; weekly log template; roll-back path (`indexation-rollout.md`).

**Rescue**: state of the set (statuses by sitemap and template); triage table by page group; ordered action plan; rows to re-gate; re-entry batches (`rescue-triage.md`).
