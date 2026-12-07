# Trust UX Pattern Catalog

Pick patterns by the cost of a wrong answer. Low stakes: streaming plus easy retry. High stakes: evidence, confirmation, and a human path.

| Pattern | Use when | Implementation notes | Watch out for |
|---|---|---|---|
| Streaming with phases | Responses over ~2 s | Show phases ("Searching", "Reading", "Writing"), then stream text; keep a stop button | Streaming text that later gets retracted by a validator; validate before showing structured results |
| Inline citations | Factual answers from your content | Numbered markers link to the exact passage, with source title and date | Citations that don't support the claim; check them in evals |
| Source panel | Many sources or long answers | Expandable list with snippet and freshness | Hiding it; a closed panel by default is fine, absent is not |
| Confidence cue | Output is probabilistic and the user can act on it | Use coarse levels tied to measured accuracy, not raw model probabilities | Showing a score that was never calibrated |
| "I don't know" path | Retrieval empty or evidence weak | Say what was searched, offer to rephrase or hand off | Fluent guessing; a refusal with no next step |
| Preview and confirm | Actions with side effects (send, delete, pay) | Show the exact action and diff; require explicit approval | Confirm fatigue; reserve it for irreversible actions |
| Edit and regenerate | Drafts and suggestions | Editable output, regenerate with a hint, undo | Losing the user's edits on regenerate |
| Feedback capture | Any shipped feature | Thumbs plus reason chips; log with `request_id` and `prompt_version` | Feedback that is never read; route it into the eval set |
| Visible AI labelling | Generated content leaves the product | Label generated content; disclose when a model, not a person, is answering | Burying the label |
| Graceful degradation | Provider failure | See fallback-policy.md: show the non-AI path, not an error | Spinning forever |

## Review checklist

- Can a user tell what is AI-generated, what it is based on, and how to correct it?
- Does every failure state in fallback-policy.md have a designed screen?
- Is uncertainty shown wherever a wrong answer is costly?
- Is there a human or manual route from every dead end?
