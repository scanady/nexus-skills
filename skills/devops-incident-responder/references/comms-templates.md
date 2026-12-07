# Communication Templates

Cadence follows the severity table in `SKILL.md`. Never state an ETA you cannot defend; write "unknown" and the time of the next update instead. Bracketed items are slots to fill.

## Internal: initial notification

```markdown
**INCIDENT - [SEVn]**

**Status:** Investigating
**Impact:** [what users cannot do, % or count affected]
**Started:** [YYYY-MM-DD HH:MM UTC]
**Incident Commander:** [@name]
**War room:** [channel / bridge link]

Known: [facts]. Unknown: [open questions].
Next update in [15 min / 1 hr] or on major change.
```

## Internal: periodic update

```markdown
**UPDATE [n] - [SEVn] - [HH:MM UTC]**
**Status:** [Investigating | Identified | Fix in progress | Monitoring]
**What changed since last update:** [...]
**Impact now:** [users affected, business metric]
**Actively doing:** [...]
**ETA:** [defensible time or "unknown"]
**Next update:** [HH:MM UTC]
```

## External: status page

State changes are Investigating, Identified, Fix in progress, Monitoring, Resolved. Plain language, no internal jargon, no blame.

```markdown
[Service] is [unavailable | slower than usual | returning errors] for [some | all] users.
We are [investigating | applying a fix]. Next update by [HH:MM UTC].
```

For SEV1, contact major accounts directly in addition to the status page.

## Resolution notification

```markdown
**INCIDENT RESOLVED - [SEVn]**

**Summary:** [what was restored and the cause in one line]
**Duration:** [N min] ([HH:MM] - [HH:MM] UTC)
**Resolution:** [rollback / flag off / fix]
**Impact:** [users affected, measured exposure]
**Next steps:** Post-mortem scheduled for [date, time]
```

Do not send this until every resolution criterion in `SKILL.md` Phase 4 passes. A partial fix is announced as "Monitoring", not "Resolved".

## Decision log entry

```markdown
[HH:MM UTC] | Action: [what] | Why: [evidence or hypothesis] | Approved by: [IC] | Executed by: [who] | Outcome: [result]
```
