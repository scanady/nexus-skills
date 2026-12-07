# Post-Mortem Template

Blameless: describe what the system, process, and information allowed, never who erred. Bracketed items are slots to fill from the incident record; do not invent figures.

```markdown
# Post-Mortem: [short title of the failure]

**Date:** [YYYY-MM-DD]
**Duration:** [N min] ([HH:MM] - [HH:MM] UTC)
**Severity:** [SEV1-SEV4]
**Incident Commander:** [role or name]
**Status:** [Draft | Reviewed | Action items closed]

## Summary
[Two or three sentences: what broke, who was affected, how it was resolved.]

## Impact
- Users affected: [count or percentage, source of the number]
- Revenue / SLA exposure: [amount or "not measured"]
- Support load: [tickets, escalations]
- Duration of user impact: [N min]

## Timeline (UTC)
| Time | Event | Contributing factor |
|---|---|---|
| [HH:MM] | [Alert fired / deploy / config change] | |
| [HH:MM] | [Incident declared at SEVn] | |
| [HH:MM] | [Mitigation applied, approved by IC] | |
| [HH:MM] | [Resolved, SLIs back at threshold] | |

## Root Cause
[Five whys or fishbone result. State what was verified (evidence) and what is still a hypothesis.]

## Contributing Factors
- Technical: [debt, design flaw, missing guard]
- Process: [gap in review, runbook, escalation]
- Organizational / human: [cognitive load, unclear ownership, information that was not available]

## What Went Well / What Went Badly / Where We Got Lucky
- [...]

## Metrics
MTTD [N min] | MTTA [N min] | MTTR [N min] | User-impact duration [N min]

## Action Items
| Category | Action | Owner | Due |
|---|---|---|---|
| Prevention | [eliminate the root-cause class] | [owner] | [date] |
| Detection | [new alert, SLI gap closed] | [owner] | [date] |
| Response | [runbook clarity, automation] | [owner] | [date] |
| Recovery | [rollback speed, validation gate] | [owner] | [date] |

## Lessons Learned
- [One lesson per bullet, phrased as a system property, not a person.]
```

Review rules:
- Every action item has one owner and a due date, and is tracked to completion.
- The root cause section separates verified evidence from assumption.
- Circulate the finished document beyond the owning team.
