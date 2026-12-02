# Script and story

The script decides most of the quality. Viewers of AI explainers complain most about content, not visuals: "nearly content-free", "kept repeating the same point", "LLM-speak", "made-up vocabulary", "too fast to read". Write and check the script before you spend anything on art.

`references/narrative-craft.md` holds the story rules this file builds on: the viewer profile, the concept, the explain structure, speaking to the viewer as "you", what keeps a viewer watching, and linking every scene to the one before. Read it first. This file adds what is specific to a narrated video: the order of work, word counts, pace, line rules, and the timing of each part. The on-screen text and storyboard rules are in `references/storyboard.md` → Planning rules.

The rules here remove reasons to leave. They do not create a reason to stay. That comes from the concept and from the directing passes below: spend most of your script time there.

## Research first

1. Collect the facts the video will state. Sources, in order: what the user gave you, the project folder's `shared/brief.md` and `shared/facts.md` (when they exist), the project's docs (README, AGENTS.md, CLAUDE.md, docs/), then primary sources on the web.
2. Write `facts.md` in the job folder: one claim per line, as `- <claim> — <source>`, where the source is a URL, a file path, or `user (chat, <date>)`. `init.mjs` starts it with the lines of `shared/facts.md`; add yours below them. Every claim in the script must trace to a line in this file. `deliver.mjs` adds your new lines to `shared/facts.md`.
3. Collect the user's own vocabulary: product names, feature names, the terms their docs use. Use those words. Do not coin terms. List the words this audience searches for in `brief.json` → `terms`. The video must say and show each one: an explainer on bloom filters that never says "false positive" fails its viewers.
4. For a codebase explainer, map each beat to a real subsystem (a file or module). Explain what it does and how it works. Do not write marketing copy.
5. Fill the viewer in `brief.json` (`references/narrative-craft.md` §1). `audience` says who watches. `viewer.wants` says the outcome they want, in their words. `viewer.knows` says what they know already. `viewer.thirdPerson` lists the names the script must never use for them ("the carrier", "carriers"). `tone` is the brand's tone of voice (from `shared/brief.md` → Tone or `shared/brand.json` → voice; `init.mjs` copies it when it is one line). When to ask about the viewer is in `SKILL.md` → Inputs.
6. Hunt for material that makes the video specific: a real case, a real number, a moment from the viewer's workday, a counter-intuitive fact. Note each one in `facts.md` with its source. The concept is built from these.

## Concept before script

Write three concepts before any line of script (`references/narrative-craft.md` §2). Put the one you pick in `storyboard.json` → `design.concept`, and the other two as one-line `alternatives`:

```json
"concept": {
  "takeaway": "Applications reach a decision the same day, without new underwriters.",
  "throughLine": "One real application, followed from the agent's form to the decision",
  "tension": "Why does a clean application still wait three weeks? Resolved in the decision scene",
  "signature": "The three-week queue collapses into one afternoon on a calendar",
  "alternatives": ["An underwriter's inbox on a Monday, before and after", "Two applicants, same day, two outcomes"]
}
```

- The concept drives every choice after it: the hook raises its tension, each scene advances its through-line, the signature moment gets the biggest staging (`references/motion-craft.md`), and the close returns to the opening.
- A wrong concept is the cheapest thing to fix and the most expensive to miss. The user sees it at the review gate (`references/storyboard.md`).

## Length and pace

Word counts depend on the voice speed (`references/audio.md` → Speed): 1.1× unless set otherwise. A faster voice fits more words into the same length:

| Target length | Words at 1.1× | Lines | Scenes |
|---|---|---|---|
| 30 s | 70–85 | 4–6 | 4–6 |
| 60 s (default) | 145–165 | 8–11 | 6–10 |
| 90 s | 220–250 | 12–15 | 9–14 |
| 2–3 min | 330–495 | 18–30 | 14–24 |

- Narration pace: 140–160 wpm at 1×, times the voice speed (154–176 at 1.1×). `timeline.mjs` prints the actual wpm and the range, and warns above 170 × speed. Above it, cut words.
- The speed rules (defaults, when to change it, and how) are in `references/audio.md` → Speed.
- A faster voice does not make on-screen text faster to read: the reading-time floor (`references/qa-and-failure-modes.md`) stays the same, so a fast scene can still need more time for its text.
- One line = one sentence = one idea. Keep it to 8–22 words. TTS reads short lines with better intonation.
- Add `"pauseAfter": 0.9` after a line that lands a key point, to give viewers a beat to absorb it. The default gap is 0.55 s.

## Structure

The shape is the explain structure in `references/narrative-craft.md` §3. The times below are for a narrated video. (A video that shows a product in use to win the viewer over is that file's demo mode: a shot-led video, `references/workflow-shots.md`.)

1. **Hook (line 0, ≤ 5 s):** a question, a surprising fact, or the problem, in concrete words. Not "In this video we will…". Feeds autoplay muted and use the first frame as the thumbnail, so the hook is large on-screen text by 3 s, ideally on the first frame.
2. **Setup (1–2 lines):** why it matters to the viewer.
3. **Mechanism (3–6 lines):** how it works, in causal order. Each line adds one new step. Show the mechanism on screen, not stock imagery. For a product, show its real screens (`references/screen-capture.md`).
4. **Payoff (1–2 lines):** what it means for the viewer. Use a concrete number only if it is in `facts.md`.
5. **Close (1 line):** a short recap or call to action, plus the name. Hold the final frame about 2 s (the `--tail` of `timeline.mjs`).

For a story-driven brief ("tell the story of someone's struggle"), put a character in the setup. Give the character a small setback in the mechanism, and let the product or idea resolve it in the payoff. When the viewer is that character's peer, say "you" for the viewer and use the character's name for the character.

Inside either structure, place the engagement beats from `references/narrative-craft.md` §5: the open question in the hook, one concrete "before" early, one surprise in the first third, the signature moment near two thirds, and a close that answers the hook.

## Draft, then direct

A first draft is correct and flat. Make three passes before the self-review.

1. **Hooks.** Write five hooks for line 0: a question, a surprising fact, the viewer's own problem in their words, a specific moment, a contrast. Read each as the viewer, muted, scrolling. Keep the one that makes the viewer need the answer, and that the rest of the video can pay off.
2. **Attention.** Read the script as the viewer, one scene at a time. After each scene, write why they would keep watching. Where you cannot answer, or the answer is "to be polite", rewrite that scene: open a question, add the "before", replace a general claim with a specific case, or cut it.
3. **Weakest scene.** Pick the scene you would cut if forced to. Write it again two different ways. Keep the best of the three, or cut it.

Then read the whole script aloud at the target speed. Mark every place you stumble, every sentence that sounds written rather than said, and every line that a stranger would not remember a minute later. Fix them.

## Linking scenes

Each scene after the first picks up from the one before it: a lead-in, a callback, or a carry-over, joined by "but" or "so" (`references/narrative-craft.md` §6). Plan each link in `storyboard.json` → `bridge` (`references/storyboard.md`), and write it into the lines.

## Line-level rules

- Use spoken language: contractions, short words, active verbs. Read each line aloud in your head.
- Write in the brand's tone (`brief.json` → `tone`, `references/narrative-craft.md` §7). Turn it into word choices. The delivery note for the voice is in `references/audio.md` → Voice.
- Numbers: write them the way the voice should say them ("about forty percent"). Keep the digits in `text` for captions, and put the spoken form in `say`.
- Hard names: keep `text` correct for captions and give TTS a phonetic `say`. Example: `{"text": "Friendr.nl", "say": "Friender dot N L"}`. `say` turns off provider word timings for that line, and `align.mjs` measures them instead.
- The language of **all** speech and **all** on-screen text is the user's requested language (default English). Write natively in that language. Do not translate word for word.

## Script self-review (do this before any TTS call)

- [ ] Every claim traces to `facts.md`.
- [ ] No term appears that is not in the user's material or in common use. List any coined term and replace it.
- [ ] No two lines make the same point.
- [ ] The hook works with the sound off (the on-screen text says it too).
- [ ] Each `terms` word in `brief.json` is in the script.
- [ ] Word count matches the target length (see the table).
- [ ] Each mechanism line names something a viewer could draw on paper. If you cannot picture the visual, rewrite the line.
- [ ] The viewer is "you" throughout, with no word from `viewer.thirdPerson` in a line or on screen, and none of the habits in `references/narrative-craft.md` §4 and §8 remain.
- [ ] Read the seams: from the scene split in `storyboard.json` (`scenes[].lines`), the last line of each scene and the first line of the next, in order. They read as a chain of "but" and "so". Rewrite each pair that does not.
- [ ] The hook raises the concept's tension, the signature scene stages its signature moment, and the close answers the hook.
- [ ] A stranger who heard it once could repeat the takeaway in their own words.
