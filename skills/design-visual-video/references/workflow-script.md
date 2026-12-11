# Script-led workflow

How to make a video whose time is set by the voice and whose pictures are drawn in code: an explainer, or any video that is mostly drawn scenes. Read this file whole before step 1. `SKILL.md` holds the inputs, the budget rules, the constraints, and the report format; this file is the steps.

The job folder is `<parent>/<project>/video/work` (or `video-<suffix>/work`). The files you write are `brief.json`, `facts.md`, `lines.json` (the script), `storyboard.json` (the plan), `assets.json` (the images), `music.json`, and `scenes.js` (the animation).

## 1. Preflight (≤ 2 min)

```bash
node <skill>/scripts/init.mjs --in <full path to parent> --name <project> --type explainer   # add --title "…" for a new project, --example to start from the working example (it also writes an example brief.json)
cd <parent>/<project>/video/work
node <skill>/scripts/doctor.mjs
```

When `init.mjs` joins a project, it seeds `work/facts.md` from `shared/facts.md`, fills `brief.json` from `project.json` and simple sections of `shared/brief.md`, and lists the other files in `shared/`. Read them all before step 2. It copies no images.

Fix any `FAIL` before you continue. When `doctor` warns that the key has no credit limit, tell the user in your final report. Do not stop for it.

## 2. Brief, research, script (no spend)

1. Read `references/narrative-craft.md`. Fill `brief.json` with what the prompt and `shared/` give: title, seed (a short project name), audience, goal, tone (the brand's tone of voice), language, lengthSec, style, pace, motion (the motion level), and cta. Read `references/direction.md` first: the audience comes before everything else in the brief, and the pace, the feel, the tone, and the voice are chosen for them. When `shared/brief.md` exists, take the subject, audience, goal, tone, and call to action from it; when only `shared/brand.json` has a `voice`, use it as the tone. When the user's request contradicts them, ask.
2. Research the subject, and write `facts.md`: one claim per line, as `- <claim> — <source>` (a URL, a file path, or `user (chat, <date>)`). Start from the lines `init.mjs` copied from `shared/facts.md`; research only what they do not cover. Hunt for the specific: a real case, a real number, a moment from the viewer's day, a counter-intuitive fact. Then finish `brief.json`: `viewer` (wants, knows, thirdPerson) and `terms` (the words this audience searches for; the video must say and show them).
3. Find the concept before you write a line: three different concepts, judged against the viewer, one chosen. Write it to `storyboard.json` → `design.concept` with the other two as `alternatives` (`references/script-and-story.md` → Concept before script).
4. Write `lines.json` in the explainer structure, built on the concept, in the brand's tone. Size it with the table in `references/script-and-story.md`. Add a `voice.style` delivery note (`references/audio.md` → Voice). Use `say` for hard names. Then group the lines into scenes in `storyboard.json` → `scenes`: `name`, `lines`, and a `bridge` for each scene after the first. Keep `design.concept`.
5. Direct the script: the hook, attention, and weakest-scene passes in `references/script-and-story.md` → Draft, then direct. Then run its self-review checklist, which reads the seams from the scene split. Fix the lines before any TTS call.

## 3. Storyboard and design plan (no spend)

1. Get free timing: `node <skill>/scripts/tts.mjs --provider silent && node <skill>/scripts/timeline.mjs`.
2. Pick the look and its motion level (`brief.json` → `motion`), and embed the fonts now (free): `node <skill>/scripts/fonts.mjs "Manrope:wght@500;800" …`. When `shared/brand.json` exists, use its fonts here and its palette in `storyboard.json` → `design.palette` and `theme`, so this video matches the project's other outputs.
3. Fill in the rest of `storyboard.json` (format in `references/storyboard.md`), and keep `design.concept` and the scene split from step 2: the design approach with a `theme`, and for each scene its picture, on-screen text, motion and sound (the eye path, at the video's motion level), assets, and a `frame` spec (a layout from the sketch set, with the headline, items, and image). Mark the scene that stages the signature moment with `"signature": true`. Follow `references/storyboard.md` → Planning rules. For a product, sketch its UI with the `ui-zoom`, `before-after`, and `screens` layouts, and animate it with the Product UI helpers (`references/engine-api.md`).
4. Write draft `assets.json` (one shared `style` line; 4–10 images for 60 s; see `references/visual-styles.md`) and `music.json`. Before you plan a new image, check `shared/assets.json`: a screenshot of the real product or an image another output made may already fit. To use one, check its `text`, `background`, and `rights` (generated art with words, or an uncut `green` background, does not fit this skill; screenshots with words are fine as screenshots; `third-party` needs the user's confirmation), then copy the file into `work/assets/extra/` under the id the scenes use.
5. Show how the product or idea really works. Take the steps from `shared/ui-map.md` when it exists, or from the sources. When neither they nor the user say how a person operates something (a button, a gesture, a setting), ask. Do not invent an interaction.
6. When the video shows a product or a site, capture its screens from the running product: write `screens.json` and a script in `screens/`, then run `node <skill>/scripts/screens.mjs` (`references/screen-capture.md`). It opens each page, clicks through to each state, and saves the screen at 2× with the measured mark of every element a callout will point at. For a screenshot you did not capture, measure its marks with `marks.mjs grid`. Run `node <skill>/scripts/marks.mjs proof` and fix every box that does not hug its element (`references/engine-api.md` → Marks).

## 4. Review gate (**stop here for approval**)

```bash
node <skill>/scripts/storyboard.mjs   # → storyboard.html (filmstrip + animatic + feedback) and REVIEW.md (text record)
```

- `storyboard.html` is what the user reviews (what it shows: `references/storyboard.md`). In a revision, unchanged scenes show frames from the last build, and changed scenes show sketches.
- Fix any plan errors it reports (exit 7), and fix every note it prints. Look at the frames yourself first: open `storyboard.html` or screenshot it, and fix sketch frames that overflow or overlap. Then read `REVIEW.md` → Seams, and rewrite each pair of lines that does not chain as "but" or "so".
- Get a plan review before the user sees the plan. Start a new agent with the plan review brief in `references/reviewer-brief.md`, on the `plan-pack/` folder that `storyboard.mjs` writes. Save its reply as `reviews/plan.md`. Fix what you agree with, in the order in `references/reviewer-brief.md` → Fix order, and run `storyboard.mjs` again. Run this review once.
- Report as in the Output Template → At the review gate. Tell the user to press play, write notes in the page, and paste the result of **Copy feedback** into the chat. In a revision round, remind them to press **Clear feedback** after pasting, so last round's notes do not come back.
- **Wait for approval.** Apply every note to `lines.json`, `storyboard.json`, and `assets.json`, run `storyboard.mjs` again, and list what changed. Repeat until the user says it is approved.
- Skip the wait only when the user asked you to work autonomously or said to skip the review. Still write the storyboard, and deliver it with the video.
- For revision requests after delivery, record the changes in `storyboard.json` → `changes`, and run the gate again before re-voicing or re-rendering. Small fixes the user already spelled out exactly (a typo, a color) do not need another gate.

## 5. Voice and art (first spend)

```bash
node <skill>/scripts/tts.mjs --sample "<hook line>" --voice Charon               # optional: audition 1–3 voices
node <skill>/scripts/tts.mjs                                                       # real voice
node <skill>/scripts/align.mjs                                                     # free, local: checks the words, measures word times
node <skill>/scripts/timeline.mjs
node <skill>/scripts/images.mjs
```

- Read what `align.mjs` prints. For a `check` line or a word it did not hear, compare what it heard with the script. When the voice said the wrong thing, fix it with `say`, then run `tts.mjs --only <i>` and `align.mjs` again. A rare name that Whisper spells differently is fine: leave it, and state which one in your report.
- When `align.mjs` cannot run (exit 8), run `timeline.mjs` anyway. Word times stay estimated. State that in your report.
- `timeline.mjs` prints the wpm, the target range for the voice speed, and the video length. When it warns about pace or the length misses the target by more than 15%, adjust the voice style note or speed (`references/audio.md`) or trim lines, and run the three scripts again. Only changed lines cost money. A script change that alters meaning goes back through the gate.
- Open each `assets/<id>.png` and check it. Regenerate a bad image with a changed prompt: `--only <id> --force`, at most once per image.

## 6. Animation and first draft (**deadline: the first draft render happens here**)

```bash
# read references/motion-craft.md, then write scenes.js in ONE write, against references/engine-api.md and the approved storyboard.json
node <skill>/scripts/build.mjs && node <skill>/scripts/lint.mjs && node <skill>/scripts/shots.mjs --auto
node <skill>/scripts/render.mjs --draft        # half-res, 15 fps, full length: proves the pipeline end to end
```

- Build every entrance, exit, and scene change from the level's timings: `enter()`, `text()` with `rise`, `MOTION.exit`, `MOTION.tlen` (`references/engine-api.md` → Motion level). Do not type durations.
- Fix `lint.mjs` errors (exit 5) before you render. Fix its warnings, or state why a warning is acceptable.
- Read every contact sheet (`shots/sheet-*.jpg`) as a viewer first, with the questions at the end of `references/motion-craft.md`, then against the checklist in `references/qa-and-failure-modes.md`. Read every callout crop (`shots/marks-*.jpg`) against its Callout review.
- Edit `scenes.js` with targeted edits. Do not rewrite or re-read the whole file each round. Batch several fixes, then rebuild.
- Budget the loop: about 3 fix rounds of `build → lint → shots`. Then move on and list what remains in the report.

## 7. Music and mix

1. Update the section times in `music.json` from the real `cues.json` (`references/audio.md`).
2. Run:

```bash
node <skill>/scripts/music.mjs      # on failure: EXPLAINER_MUSIC_PROVIDER=synth (engine bed) and continue
node <skill>/scripts/mix.mjs        # prints voice/music/sfx/mix loudness; target −16 LUFS, ≤ −1.5 dBTP
node <skill>/scripts/build.mjs      # embeds the final mix in the HTML player
```

3. **Sound check: stop for the user.** Give them the path to `music/music.wav` (the track alone) and `out.html` (the whole video with the final mix, playable in a browser with no render). Ask whether the track fits, and whether the music sits right under the voice. Do not run `render.mjs` until they approve. Fixes: `references/audio.md` → Sound check. Skip the stop only when the user asked you to work autonomously, and then report the music as unheard.

## 8. Final render, verify, deliver

```bash
node <skill>/scripts/render.mjs     # 1080p30, parallel workers; about 1–3 min per minute of video (about three times that at the cinematic level, which adds motion blur)
node <skill>/scripts/verify.mjs     # duration, streams, loudness, black frames, silences, first frame, flashes, freezes, speech in the mix, size, spend
node <skill>/scripts/review-pack.mjs  # review-pack/: what a stranger gets from the video; hand it to a new agent
# after the review passes, or after the last fix round:
node <skill>/scripts/deliver.mjs    # moves video.mp4 to ../<project>.mp4; writes index.html, captions, README.md in video/; updates project.json, README.md, shared/
```

1. Open `shots/verify.jpg`, `shots/hook.jpg`, and `shots/phone-*.jpg`, which hold frames from the encoded MP4. Fix every `FAIL`. Fix each `warn`, or state why it stays.
2. Get a fresh video review with `references/reviewer-brief.md`. Start a new agent for each round, and save its reply as `reviews/round-<n>.md`. Fix in the order in `references/reviewer-brief.md` → Fix order. Under the bar, run `render.mjs`, `verify.mjs`, and `review-pack.mjs`, and review again with a new agent. Stop after 2 fix rounds, and report the score and the open problems.
3. Run `deliver.mjs`. Fill the TODO parts of `video/README.md`: the scene column and the known limitations. After a revision, run `render.mjs`, `verify.mjs`, and `deliver.mjs` again; deliver rewrites `video/README.md`, so fill its TODOs again.

`deliver.mjs` also publishes to `shared/`, adding and never overwriting another skill's files: new `facts.md` lines go to `shared/facts.md`; the palette and fonts go to `shared/brand.json` only when it does not exist yet; each generated image goes to `shared/images/<project>-<id>.png` with an `assets.json` entry (`kind: generated`, `rights: generated`, `background: transparent` for keyed cut-outs). Keys, `.env`, `spend.json`, and caches stay in `work/`.

## Playing a recorded product shot in a scene

A script-led video can show the product in real use for a scene or two: a recorded shot, under the same camera a product video uses. Use it when seeing the product work is the proof the explanation needs. When most of the video is the product in use, it is a shot-led video (`references/workflow-shots.md`).

1. Write `screens.json` (the product's address: `references/screen-capture.md`) and one `shots/<name>.mjs` per shot (`references/shot-capture.md`: the same `act` calls, the same safety rules). Rehearse, then sketch: `node <skill>/scripts/capture.mjs --rehearse`, then `node <skill>/scripts/capture.mjs <name> --sketch`. A sketch keeps one still per action: enough for the storyboard.
2. In `storyboard.json`, give the scene `"shot": "<name>"`, or `"shot": { "name": "<name>", "zoom": 1.8, "speed": 1.2, "trim": [0, 9] }`. Say in its `visual` what the viewer sees happen.
3. After the storyboard is approved, record it: `node <skill>/scripts/capture.mjs <name>`.
4. In `scenes.js`, place it with `shot()` (`references/engine-api.md` → Recorded shots). `build.mjs` prints how long each shot runs at your motion level. Give the scene that long: add `pauseAfter` to its last line and run `timeline.mjs` again, or pass `fit: true` to play the shot faster.

```js
const S4 = { start: lineStart(6) - 0.3, end: lineEnd(7) + 0.6 };
const results = shot("results", S4);              // { dur, draw(t) }
scene({ name: "in-the-product", ...S4, bg: PAPER, draw(t) { results.draw(t); } });
```

A video that plays a shot has no offline player: the frames stay in `work/clips/`. `deliver.mjs` leaves `index.html` out and says so in the README.
