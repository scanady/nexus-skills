# Critical Thinking Cheat Sheet

Use it to judge how strong a text's argument is, and to name the flaws precisely.

## Evidence strength

| Evidence | Strength | Red flags |
|----------|----------|-----------|
| Peer-reviewed or original data | High | Sample size, conflicts of interest, method |
| Expert consensus | Medium-high | One expert presented as a field |
| Case study | Medium | Selection bias, no generalization |
| Anecdote | Low | Not representative |
| "Studies show..." with no citation | Very low | Unverifiable |

## Fallacy checklist

- **Causal:** post hoc (A before B means A caused B), correlation as causation, one cause for a complex outcome.
- **Evidence:** cherry-picking, survivorship bias, hasty generalization from a small sample.
- **Rhetorical:** ad hominem, appeal to authority outside the authority's field, strawman, slippery slope, false dichotomy.
- **Statistical:** base-rate neglect, relative vs. absolute risk, a mean that hides the distribution.

Report only fallacies you can point to in the text. Quote the passage.

## Question ladder

1. **Comprehension:** What is the core claim? What supports it? What does it assume?
2. **Analysis:** Is the evidence enough for the claim? Where are the logical gaps? What is missing?
3. **Evaluation:** How strong is it overall? What would strengthen or weaken it? What else could explain the result?
4. **Synthesis:** Where is the author right despite the flaws? What is the charitable reading?

## Output

```markdown
Argument strength: [X/10], one-line reason
Strengths: ... (cite)
Weaknesses: ... (cite)
Fallacies found: [name: quoted passage] or "none found"
Alternative explanations: ...
Charitable reading: ...
```

Separate what the text states as fact from what it states as opinion. Note which claims you could not check.
