# SCQA Cheat Sheet

SCQA (Situation, Complication, Question, Answer) turns a text into its argument skeleton. Use it first, at every depth.

## The four elements

| Element | What to extract | Cues in the text | Check |
|---------|-----------------|------------------|-------|
| **S** Situation | Stable background the reader already accepts | "Over the past decade...", industry state, history, shared facts | Objective, uncontested, sets up the problem without detail |
| **C** Complication | The change or tension that breaks the situation | "However", "but", "the problem is", "increasingly", risks, gaps | Specific and consequential, not a vague unease |
| **Q** Question | The one question the complication forces | Often implicit; phrase it yourself as "How/Should/Why...?" | Answerable, and the answer follows from C |
| **A** Answer | The thesis or recommendation | Conclusion, "we propose", "the solution is" | Actually answers Q, and is supported by evidence |

Write each element in one or two sentences. Quote or cite the paragraph it came from.

## Deconstruction output

```markdown
**S**: ... (para N)
**C**: ... (para N)
**Q**: ... (implicit | para N)
**A**: ... (para N)

Logic check: Does C really follow from S? Does A answer Q? Is anything the answer needs left unproved?
Quality: Clarity / Logic flow / Completeness, each 1-5, with one line of evidence.
```

## When the structure is unclear

- **No obvious SCQA.** The thesis is usually the answer; work backwards. State the Q yourself and mark it "implicit".
- **S and C blur.** Facts everyone agrees on are S. Anything that creates tension or disagreement is C.
- **Several SCQAs.** Split the text into sections, give each its own SCQA, then name the main one that ties them together.

## Orderings authors use

| Variant | Order | Effect |
|---------|-------|--------|
| Standard | S, C, Q, A | Builds to the answer |
| Direct lead | A, S, C, Q, A | Thesis first, then the case for it |
| Suspense | C, S, Q, A | Opens with the problem |
| Exploratory | S, C, Q, A, then Q2, A2 | Answer raises a follow-up question |

## Comparing sources

Build one SCQA per source, then diff S (do they share the same background?), C (do they name the same problem?), Q (are they answering the same question?), and A (do the conclusions agree?). Differences in Q usually explain differences in A.

## Pairs well with

- **Critical thinking:** test whether A follows from the evidence given for it.
- **5W2H:** check which parts of S, C, and A are missing facts.
- **Pyramid principle:** to restructure, lead with A and group the support under it.
