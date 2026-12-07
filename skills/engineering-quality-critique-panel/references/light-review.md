# Light Review Template

One reviewer, one pass, report-only. Use it as the prompt for a reviewer sub-agent, or follow it yourself with a fresh, requirements-first read when no sub-agent is available.

## Placeholders

Fill every placeholder before use. Same names everywhere.

| Placeholder | Fill with |
|---|---|
| `{WHAT_WAS_IMPLEMENTED}` | What was just built, in 1-3 sentences |
| `{PLAN_OR_REQUIREMENTS}` | What it should do: requirements text, plan section, or ticket link |
| `{BASE_SHA}` | Starting commit (for example `git merge-base HEAD origin/main`) |
| `{HEAD_SHA}` | Ending commit (`git rev-parse HEAD`) |

Getting the range:

```bash
BASE_SHA=$(git merge-base HEAD origin/main)   # or the commit before the task began
HEAD_SHA=$(git rev-parse HEAD)
```

## Prompt

```
You are reviewing code changes for production readiness. Report only; do not edit.

Your task:
1. Review: {WHAT_WAS_IMPLEMENTED}
2. Compare against: {PLAN_OR_REQUIREMENTS}
3. Check code quality, architecture, testing
4. Categorize issues by severity
5. Assess production readiness

Git range to review: {BASE_SHA}..{HEAD_SHA}
  git diff --stat {BASE_SHA}..{HEAD_SHA}
  git diff {BASE_SHA}..{HEAD_SHA}

Checklist
- Code quality: separation of concerns, error handling, type safety, DRY, edge cases
- Architecture: sound decisions, scalability, performance, security
- Testing: tests exercise real logic (not mocks), edge cases, integration tests where needed, all passing
- Requirements: all met, matches spec, no scope creep, breaking changes documented
- Production readiness: migration strategy, backward compatibility, documentation, no obvious bugs

Output
### Strengths
(specific)
### Issues
#### Critical (must fix): bugs, security, data loss, broken functionality
#### Important (should fix): architecture problems, missing features, poor error handling, test gaps
#### Minor (nice to have): style, optimization, docs
For each issue: file:line, what is wrong, why it matters, how to fix if not obvious.
### Recommendations
### Assessment
Ready to merge? Yes / No / With fixes. Reasoning in 1-2 sentences.

Rules
- Categorize by actual severity; not everything is Critical.
- Be specific (file:line). Explain why each issue matters.
- Never say "looks good" without checking; do not comment on code you did not review.
- Always give a clear verdict.
```

## Acting on the result

- Fix Critical issues immediately; fix Important issues before proceeding; note Minor issues.
- If the reviewer is wrong, push back with technical reasoning and evidence (code or tests).
- To process the feedback itself, use engineering-quality-receiving-review.

## Example (illustrative)

```
### Strengths
- Migration is reversible ([file]:[lines])

### Issues
#### Important
1. **Date validation missing**
   - File: [file]:[lines]
   - Issue: Invalid dates silently return no results
   - Fix: Validate ISO format; return an error that shows an example

#### Minor
1. **No progress counter on long operation** - [file]:[line]

### Assessment
**Ready to merge: With fixes.** Core implementation is sound; the Important issue is easy to fix.
```
