# The fresh reviewer

A reviewer who made nothing stands in for a stranger who sees the video once. The maker scores its own work too high, and knows what each shot was meant to show.

The review tests effect, not only defects. The reviewer says what the product is and does, what they remember, and where they would stop watching. The reviewer never sees the concept: the pack leaves it out. Compare the reviewer's **Remember** sentence with `plan.json` → `concept.takeaway`. When they do not match in substance, treat it as P0: the video does not say what it is for.

## When

| Review | On | Before |
|---|---|---|
| Plan review | `plan-pack/`, from `storyboard.mjs` (free) | The user's review gate. Run it once |
| Rough-cut review | `draft.mp4` (free: silent, with the spoken lines as text) | The final render, when the recording changed what the storyboard promised |
| Final review | `video.mp4`, after `verify.mjs` | `deliver.mjs`. At most 2 fix rounds, so at most 3 reviews |

## Rules

- **A new agent every round.** A reviewer who saw the last cut is anchored to it.
- **The pack only.** No chat, no plan, no shot scripts, no earlier score. `storyboard.mjs` builds `plan-pack/`, and `review-pack.mjs` builds `review-pack/`; both leave those out.
- **Fix order:** a **Remember** mismatch first, then P0s, then the **Attention** drop-off point, then the lowest scores. Leave anything scored 9 or above alone.
- A fix that changes what the video claims goes back to the user. Recording a shot again is free; a changed spoken line costs a cent, and a new music track about $0.08.
- **State what the review did not cover.** A reviewer reads frames and the spoken lines as text: it cannot judge how a move feels at full speed, or hear the voice and the music. A fix made after the last review has not been reviewed. Say both in the report.
- **No second agent available:** do the review yourself against this brief, and report the score as your own.

## Run it

```bash
node <skill>/scripts/review-pack.mjs            # video.mp4, or draft.mp4 before the final render
```

Start a new agent with one of the briefs below. Fill in the bracketed parts. Save its full reply as `reviews/plan.md`, `reviews/rough-cut.md`, or `reviews/round-<n>.md` in the job folder.

## The plan brief

> You review the plan for a short product video before anything is recorded. You saw none of the work behind it. You stand in for the viewer named in `PLAN.md`, who will see the video once, often on a phone, often muted. Be specific.
>
> Everything you may read is in one folder: [full path to plan-pack/]. Start with `PLAN.md`. Then open every frame, in order, and `facts.md`. Do not open any other file. Each frame is a still of the planned video: a card as it will look, or the product as the camera will frame it. The product frames may be stills taken after each action, so nothing moves yet: judge what is framed and what is said, not motion.
>
> These things are locked, so do not spend your problems on them: [the product's own interface and its data, the brand's colors and fonts, or "nothing"].
>
> Report in this order, in under 350 words:
>
> 1. **Retell:** what this product is and what it does for the viewer, in two sentences. Say where you could not follow.
> 2. **Remember:** the one thing you would still remember tomorrow, in one sentence, and the one frame you would remember.
> 3. **Attention:** walk the frames in order. Name the first frame where the viewer drifts or leaves, and why.
> 4. **Problems**, worst first, at most 5. Each has a rank (P0 must fix, P1, P2), a frame, what is wrong, and a fix. Look for these:
>    - Start: the first frame says whose product this is; by the third frame the viewer knows whose problem this is, and the product is on screen.
>    - Tasks: each shot shows the viewer doing something they do today. No shot tours a page.
>    - Framing: in each product frame, the thing the moment is about is large enough to read at phone width, and not cut by the frame edge or covered by a caption.
>    - Titles: three to seven words, a benefit, in the viewer's words, to "you". Each title's promise is kept by the frames after it.
>    - Voice: the lines talk to "you", say what each moment means, do not describe clicks or repeat the titles, and read as one thought in order. Each line sits on the frame it is about.
>    - Order: the beats follow from one another, one moment is clearly the biggest, and a longer video is in parts the viewer can name.
>    - Close: the last frame is the product's name and one takeaway, with no push.
>    - Truth: every number on a card or in a spoken line is in `facts.md`, and demo data is labelled.
> 5. **Verdict:** GO, or FIX FIRST with the one change that matters most.

## The video brief

> You review a short product video. You saw none of the work behind it, and that is the point: you stand in for the viewer named in `PACK.md`, who sees it once, at full speed, often on a phone, often with the sound off. Be specific. A kind score is useless, and so is a harsh one with no evidence. You cannot hear it: `PACK.md` lists what the voice says and when.
>
> Everything you may read is in one folder: [full path to review-pack/]. Start with `PACK.md`. Then open every image. Do not open any other file. If you cannot judge something from the pack, write "unverifiable". Do not guess.
>
> These things are locked, so do not spend your problems on them: [the product's own interface and its data, the brand's colors and fonts, or "nothing"].
>
> Report in this order, in under 450 words:
>
> 1. **Retell:** what this product is and what it does for the viewer, in two sentences, as the viewer would tell a colleague. Then do it again from `hook.jpg` alone. Say where you could not follow.
> 2. **Remember:** the one thing you would still remember tomorrow, in one sentence, and the one moment you would remember, with its time.
> 3. **Attention:** the time where the viewer is most likely to stop watching, and why. Then the stretch that holds attention best, and why.
> 4. **Scores**, 1 to 10, one line each, with a time as evidence:
>    - Start: the first frames say whose product this is, in under 3 s. Within 5 s the viewer knows whose problem this is, and the product is on screen.
>    - Product shown: the product is in use, large, and readable at phone width. The viewer sees things happen, not pictures of pages.
>    - Eye: in each shot the camera is on what matters at that moment. Nothing important is cut by the frame edge. The viewer never searches the screen.
>    - Story: each title's promise is kept by the shot after it. The beats follow from one another. One moment is clearly the biggest.
>    - Voice: the spoken lines talk to "you" and say what each moment means for the viewer; they do not describe clicks or read the titles aloud. Each line falls on the picture it is about. Read in order, they are one thought. Score "none" when there is no voice.
>    - Value: the viewer can say how this helps them or their business, in their own words.
>    - Titles: three to seven words, read at a glance, in the viewer's words, speaking to "you". Never a name from the "never" list.
>    - Pace: no shot waits or drags. No stretch is one even speed. The length fits what is said. Judge it against the "Motion level" in `PACK.md`.
>    - Finish: the frame looks like one designed piece. Type is set with care. Nothing on screen looks like a test, an error, or a developer tool.
>    - Close: the video ends on the product's name and one takeaway, and feels finished. It does not push: no urgency, no offer, and a call to action only when `PACK.md` names one.
>    - Truth: every number on a title or a card, or spoken, is in `facts.md`. Demo data is labelled where a number is claimed.
> 5. **Defects**, worst first, at most 5. Each has a rank (P0 must fix, P1, P2), a time, what is wrong, and a fix someone could carry out.
> 6. **Verdict:** PASS if every score is 8 or more and there is no P0. Otherwise RETURN. Name the weakest beat.
