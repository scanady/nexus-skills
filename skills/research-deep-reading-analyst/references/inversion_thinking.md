# Inversion Thinking Cheat Sheet

Ask how a plan, claim, or piece of advice would fail. It finds risks the text skips.

## Three modes

- **Goal inversion.** Turn "how do I achieve X?" into "how would I guarantee not-X?" Avoid those things.
- **Assumption inversion.** Take each key assumption and ask what happens if it is false. Rate each: robust, conditional, or fragile.
- **Causality inversion.** Check the direction: does A cause B, or does B cause A, or does a third factor drive both?

## Four questions to run on a text

1. **How would I guarantee failure?** Reverse the advice. If the reversal sounds foolish, the advice is sound; if it sounds plausible, the advice is weak.
2. **When would this backfire?** Name the conditions (scale, context, timing, people) where the advice reverses.
3. **What risks are missing?** What would a skeptical practitioner raise that the author did not?
4. **What is reasonable about the opposite view?** State the best version of it.

## Tools

- **Pre-mortem.** Assume the plan failed a year from now. List the top causes, rank by likelihood and impact, and name an early warning for each.
- **Reverse engineering.** Start from the desired result and work backwards to the prerequisites. Mark any link the text does not support.
- **Not-to-do list.** Turn the failure modes into things to avoid.
- **Devil's advocate.** Argue against the thesis as strongly as you can, then say which objections survive.

## Output

```markdown
🚨 Failure modes
1. [Mode] — likelihood [L/M/H], impact [L/M/H] → mitigation: [...]
Fragile assumptions: [...]
Missing risks: [...]
Best case for the opposite view: [...]
Defensive plan: [what to do differently]
```

## Pitfalls

- **Excess negativity.** Rank by probability and impact. Do not list every possible failure.
- **Analysis paralysis.** Stop after the top 3-5 modes and name an action for each.
- **Ignoring probability.** A likely small risk outranks a remote catastrophe unless the catastrophe is irreversible.

## Pairs well with

Critical thinking (test the reverse claim's evidence), first principles (check whether a fragile assumption is a true constraint), systems thinking (find the loop that turns a failure mode into a spiral).
