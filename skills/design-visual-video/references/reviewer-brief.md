# The fresh reviewer

A reviewer who made nothing stands in for a stranger who sees the video once. The maker scores its own work too high: on one film the maker gave itself 9/10, and the owner then found a pixelated label and a headline over live content on the first watch.

There are two reviews, each by a new agent: the plan review before the user's gate, and the video review after `verify.mjs`.

Both reviews test effect, not only defects. The reviewer says where they would stop watching, and what they remember. The reviewer never sees the concept: neither pack contains `design.concept`. After each review, compare the reviewer's **Remember** sentence with `design.concept.takeaway`. When they do not match in substance, treat it as P0: the video does not say what it is for. Fix the concept's staging (the hook's tension, the signature scene, the close), not just the wording.

## Fix order

For both reviews: a **Remember** mismatch first, then the reviewer's P0s, then the **Attention** drop-off point, then the lowest axes. Leave anything scored 9 or above alone.

## Plan review (step 4, before the user sees the plan)

A story problem is cheap to fix here and costly after the voice and art exist. Run this once.

- `storyboard.mjs` writes `plan-pack/`. Start a new agent with the brief below, and save its reply as `reviews/plan.md`.
- Fix the problems you agree with, and run `storyboard.mjs` again. Do not run a second plan review.
- Tell the user at the gate what the reviewer found, what you fixed, and what you left open. The user still decides.
- No second agent available: do the review yourself, and say so.

> You review the plan for a short explainer video before anyone makes it. You saw none of the work behind it. You stand in for the viewer named in `PLAN.md`, who will see the video once, often on a phone, often muted. Be specific.
>
> Everything you may read is in one folder: [full path to plan-pack/]. Start with `PLAN.md`. Then read every frame and `facts.md`. Do not open any other file. Sketches show layout and words, not final art, so do not judge polish. A sketch uses a fixed layout: when it differs from the "Picture" line, the "Picture" line is the plan.
>
> Report in this order, in under 350 words:
>
> 1. **Retell:** the video in one sentence, as a viewer would tell a friend. Say where you could not follow it.
> 2. **Remember:** the one thing you would still remember tomorrow, in one sentence. Then the one moment you would remember, by scene.
> 3. **Attention:** walk the scenes in order. For each, a few words on why the viewer keeps watching (a question they want answered, a "before" that needs resolving, a surprise, stakes), or "no reason". Name the first scene where the viewer drifts or leaves, and why.
> 4. **Problems**, worst first, at most 5. Each has a rank (P0 must fix, P1, P2), a scene, what is wrong, and a fix. Look for these:
>    - Hook: by 3 s, a muted viewer knows what this is.
>    - Shown or only said: the picture and motion in each scene show the claim the voice makes. A label on a box does not show a process.
>    - One idea: each scene has one idea and one focal picture.
>    - Rhythm: judge it against the "Motion level" in `PLAN.md`. At lively, something new arrives every 2 to 4 s. At calm and minimal, a held picture is intended, and the voice must carry the hold. At cinematic, few scenes, each with one move. At every level, no scene stays on one picture after the voice has moved on.
>    - Truth: every number and claim is in `facts.md`.
>    - Goal: the retelling matches "What it must do", and the audience's terms are said and shown.
>    - Flow: each scene picks up from the one before, by a lead-in, a callback, or something that stays on screen. Read the Seams section: name each pair that jumps to a new topic with no link. A fade or wipe alone is not a link.
>    - Connection: the words speak to the viewer as "you", never by a name from the "never" list, and each scene says what it means for them. The tone matches the brand's tone of voice.
>    - Engagement: the hook opens a question the video later answers; there is a concrete "before"; claims are specific, not general; one moment is staged bigger than the rest; the close returns to the opening.
> 5. **Verdict:** READY if there is no P0. Otherwise FIX. Name the weakest scene.

## Video review (step 8)

### Rules

- **A new agent every round.** A reviewer who saw the last cut is anchored to it.
- **The pack only.** No chat, no storyboard, no code, no earlier score. `review-pack.mjs` builds the pack and leaves those out.
- **At most 2 fix rounds**, so at most 3 reviews: the first, and one after each fix round. The score tends to stall after that, and the owner's notes then help more than another review. Still under the bar: stop, deliver, and report the score and the open problems. Never report a pass that did not happen.
- **Fix in the order above.**
- **Keep the existing gates.** A fix that changes the meaning of the script goes back through the review gate. Re-voicing and new images still count against the budget.
- **State what the review did not cover.** A fix made after the last review has not been reviewed. Say so in the report.
- **No second agent available:** do the review yourself against this brief, and report the score as your own.

### Run it

```bash
node <skill>/scripts/review-pack.mjs
```

Start a new agent with the brief below. Fill in the two bracketed parts. Save its full reply as `reviews/round-<n>.md` in the job folder.

### The brief

> You review a short explainer video. You saw none of the work behind it, and that is the point: you stand in for the viewer named in `PACK.md`, who sees it once, at full speed, often on a phone, often muted. Be specific. A kind score is useless, and so is a harsh score with no evidence.
>
> Everything you may read is in one folder: [full path to review-pack/]. Start with `PACK.md`. Then read every image. You cannot hear: use the words and the measurements in `PACK.md`. Do not open any other file. If you cannot judge something from the pack, write "unverifiable". Do not guess.
>
> These things are locked, so do not spend your problems on them: [the approved look, the approved script, the fact that characters are stills animated in code, or "nothing"].
>
> Report in this order, in under 500 words:
>
> 1. **Retell:** the video in one sentence, as a viewer would tell a friend. Then do it again from `hook.jpg` alone, with no sound: what is this, and what should the viewer do? Say where you could not follow it.
> 2. **Remember:** the one thing you would still remember tomorrow, in one sentence, and the one moment you would remember, with its timestamp.
> 3. **Attention:** the timestamp where the viewer is most likely to stop watching, and why. Then the stretch that holds attention best, and why.
> 4. **Scores**, 1 to 10, one line each, with a timestamp as evidence:
>    - Hook: by 3 s, a muted viewer knows what this is. The first frame is a finished picture.
>    - Clarity: one idea at a time. The retelling matches "What it must do" in `PACK.md`. The audience's terms are said and shown.
>    - Readability: text is readable at phone width, and it holds long enough to read.
>    - Motion: moves have weight and purpose, and each move lands. The amount of motion fits the "Motion level" in `PACK.md` and stays at that level from start to end: no bounce or busy scene in a calm or minimal video, no slide-like stillness in a cinematic one. Judge from `line-NN.jpg` and `strip-<time>.jpg`.
>    - Rhythm: judge it against the motion level. At lively, something new arrives every 2 to 4 s. At calm and minimal, holds are intended: score them down only where the voice has moved on and the picture has not. At every level, the video is not one even speed, and one moment is clearly bigger than the rest.
>    - Composition: one focal point, with room around it. Type is set with care: few sizes, one alignment, nothing crowded. Nothing is cut by an edge. No text sits on other content. Any frame would work as a poster. The video looks like one piece, not a slide deck.
>    - Truth: every number and claim is in `facts.md`. Actions are shown, not only captioned.
>    - Flow: each scene picks up from the one before, in words or with something that stays on screen. No scene jumps to a new topic as if the last had not happened. Judge from the words with times and `strip-<time>.jpg`.
>    - Connection: the video speaks to the viewer as "you", never by a name from the "never" list in `PACK.md`, and makes clear what each part means for them. The words, examples, and tone fit what the viewer wants and knows and the brand's tone of voice.
>    - Engagement: the hook opens a question the video answers; specific cases and numbers, not general claims; one moment is visibly the biggest; the pace varies; the end returns to the start. Score how much a viewer who did not have to watch would keep watching.
>    - Sound: the voice is understood in the final mix, and the measurements raise no problem.
> 5. **Defects**, worst first, at most 5. Each has a rank (P0 must fix, P1, P2), a timestamp, what is wrong, and a fix someone could measure.
> 6. **Verdict:** PASS if every axis scores 8 or more and there is no P0. Otherwise RETURN. Name the weakest moment.
