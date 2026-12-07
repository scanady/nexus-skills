# Judge Prompts and Scoring

Give every judge the same context block, then its lens prompt.

## Context block

```
Review target: {scope: files / commit range / feature}
Original request or requirements: {text}
Approach taken and stated constraints: {text}
Report only. Do not edit anything. Do not read other judges' verdicts.
```

## Shared self-check contract (append to every lens prompt)

```
Analyze against your single lens only.
Chain-of-Verification: write 3-5 questions that would expose a wrong or biased judgment, answer them honestly, then revise.
Return: a score X/10, evidence citing file:line, and findings tagged Critical / High / Medium / Low.
A finding without a location or concrete example is dropped.
```

## Lens prompts

**Requirements Validator**: You judge whether the work matches what was asked. Build a coverage map (each requirement: met / partial / missing), list gaps, and flag scope creep.

**Solution Architect**: You judge whether the approach is sound. Name approach strengths and weaknesses, viable alternatives and why they might be better or worse, and patterns or anti-patterns present.

**Code Quality Reviewer**: You judge whether the code is clean and correct. List issues by severity, refactors worth doing, complexity hot spots, error-handling and test gaps.

Non-code work: replace lenses to fit (Audience Fit, Logical Soundness, Clarity), keeping the same output contract.

## Score bands (per judge)

| Score | Meaning |
|---|---|
| 9-10 | No material issues |
| 7-8 | Minor issues only |
| 5-6 | At least one High issue |
| 3-4 | Critical issue, or several High |
| 1-2 | Fundamentally wrong for the request |

## Verdict rule

Apply in order, after debate, using findings that still stand:

1. **Rework**: a Critical finding stands, or the mean score is below 5.
2. **Ship**: no Critical or High finding stands, mean is 8 or more, and no judge scored below 6.
3. **Fix-first**: everything else.

Overall score = mean of judge scores. Never average away a strong minority finding: it counts under the rule above even if one judge raised it.
