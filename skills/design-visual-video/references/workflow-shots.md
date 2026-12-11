# Shot-led workflow

How to make a video whose pictures are the product in real use: a product demo, a product overview, one part of a walkthrough, or a hybrid that explains first and then shows the product. You record the product in a browser, and the composer cuts the recording: a camera that goes to each click and typed line, titles between the moments, a voice, music. Read this file whole before step 1. `SKILL.md` holds the inputs, the budget rules, the constraints, and the report format; this file is the steps.

The job folder is `<parent>/<project>/<dir>/work`, where `<dir>` is `demo`, `overview-video`, `walkthrough-<part>`, or `hybrid-video`. The files you write are `brief.json`, `facts.md`, `plan.json` (the concept, the look, the voice, and the beats), one `shots/<name>.mjs` per recorded task, `music.json`, and `scenes.js` only when the plan has a drawn scene.

## 1. Preflight

```bash
node <skill>/scripts/init.mjs --in <full path to parent> --name <project> --type demo   # or overview, walkthrough, hybrid; add --title "…" for a new project
cd <parent>/<project>/demo/work
node <skill>/scripts/doctor.mjs
```

Set `plan.json` → `capture.base` to the product's address, then fix any `FAIL` from `doctor.mjs`. When `init.mjs` joins a project, read everything it lists in `shared/` before step 2. For a walkthrough series, plan the series first (`references/video-types.md` → A walkthrough is a series).

## 2. Brief, facts, discovery

1. Read `references/narrative-craft.md`, `references/video-types.md`, and `references/shot-direction.md`. Fill `brief.json`: product, audience, `viewer`, goal, tone, `lengthSec`, `pace`, `motion`, `terms` (`references/plan-and-cut.md`). Read `references/direction.md` first: the audience comes before everything else in the brief, and the pace, the feel, the tone, and the voice are chosen for them.
2. Write `facts.md`: one claim a line, as `- <claim> — <source>`. Sources: the user, the product's docs, and what you see in the product (give the URL). Every number that will be on a title or a card, or spoken, is here.
3. Discover the product in a browser (`references/shot-capture.md` → Discover): every page a shot might use, its exact labels, what changes when you act, and what must not be on camera. Write `shared/ui-map.md`.
4. Take the look from the brand: colors and fonts into `plan.json` → `look`, and embed the fonts: `node <skill>/scripts/fonts.mjs "Family:wght@600;700" "Other+Family:wght@400;500"`. Save the product's logo to `assets/extra/logo.svg` (or `.png`), for the intro and the close.

## 3. Plan the beats and the voice

1. Find the concept before any beat: three different concepts, judged against the viewer, one chosen. Write it to `plan.json` → `concept` with the other two as `alternatives`.
2. Choose the tasks and order them as one story (`references/shot-direction.md` → Find the moments): three or four for a demo, five to eight in named parts for an overview. After the intro, open on the most alive screen that raises the viewer's question.
3. Write `plan.json` → `beats`: an intro, the first shot with the opening question as its `headline`, a title before each later shot, one stat at most, an outro (`references/plan-and-cut.md` → Beats; the title rules are in `references/shot-direction.md` → Titles). In a video over 90 seconds, give the title that opens each part a `kicker`.
4. Write the voice: a `say` line on the beats that need one, and `plan.json` → `voice` (`references/shot-direction.md` → Voice). Read the lines aloud in order: they are one person talking to the viewer, and they make sense with the picture off.
5. When one idea needs a picture the product cannot show (how the data flows, what happens overnight), plan a `scene` beat and draw it in `scenes.js` (`references/shot-direction.md` → Drawn scenes). One or two at most in a demo, an overview, or a walkthrough.
6. A `hybrid` explains before it shows: after the intro, two to four `scene` beats give the problem and the idea, then the shots prove it, with a scene between them where the product cannot show a step (`references/video-types.md` → The hybrid shape). Write its opening scenes with the care of an explainer: read `references/script-and-story.md` → Hook and `references/motion-craft.md` → Directing the eye first.

## 4. Shots, sketched

1. Write one `shots/<name>.mjs` per shot beat, and `shots/_session.mjs` when the product needs a sign-in (`references/shot-capture.md`). Keep credentials in `.env`.
2. Rehearse until every target resolves, then sketch:

```bash
node <skill>/scripts/capture.mjs --rehearse     # every target prints ok or MISSING
node <skill>/scripts/capture.mjs --sketch       # one still per action in clips/, in seconds
```

Every shot opens on the whole page, then goes in; a page too wide to read whole gets an `act.pan()` across it (`references/shot-direction.md` → Shots).

A sketch is the shot without the recording: the real pages, the real targets, and the time a recording would take. It is what the storyboard is made from.

## 5. Storyboard (no spend)

```bash
node <skill>/scripts/voice.mjs --provider silent   # free stand-ins of the right length for each spoken line
node <skill>/scripts/cut.mjs && node <skill>/scripts/build.mjs && node <skill>/scripts/check.mjs
node <skill>/scripts/storyboard.mjs                # storyboard.html and plan-pack/
```

- `storyboard.html` is one file: a filmstrip with one frame per card and one per camera stop, each drawn by the real composer at the motion level; the words on screen; the spoken lines, played by the browser's voice; the concept, the look, the voice, the music; a Direction panel where the user changes the audience, pace, feel, tone, voice, and length; and a box for notes on every frame.
- Fix `check.mjs` errors (exit 5). Fix its warnings, or state why one is acceptable. The warnings about sketched shots and silent lines are expected here.
- Look at every frame yourself, with the questions at the end of `references/shot-direction.md`. A frame where the camera sits beside what you meant is a wrong target in the shot: fix the shot, sketch it again, and cut again.

## 6. Review gate (**stop here for approval**)

1. Get a plan review before the user sees the storyboard: a new agent, the plan brief in `references/reviewer-brief-shots.md`, the `plan-pack/` folder and nothing else. Save its reply as `reviews/plan.md`. Fix what you agree with, then build the storyboard again. Run this review once.
2. Report as in `SKILL.md` → Output Template → At the review gate, with the path to `storyboard.html`. **Wait for approval.** Apply the user's notes, the `## Direction` lines first (`references/direction.md`), to `brief.json`, `plan.json`, and the shots, run steps 4 and 5 again for what changed, and list the changes in `plan.json` → `changes`.
3. Skip the wait only when the user asked you to work autonomously or said to skip the review.

## 7. Record and rough cut

```bash
node <skill>/scripts/capture.mjs                 # record every shot: clips/<name>/ at 2×, about 20 frames a second
node <skill>/scripts/cut.mjs && node <skill>/scripts/build.mjs && node <skill>/scripts/check.mjs
node <skill>/scripts/shots.mjs --auto            # shots/sheet-NN.jpg: four frames a sheet, three moments a beat
node <skill>/scripts/render.mjs --draft          # draft.mp4: half size, 15 fps, silent, free
```

- Read every contact sheet as a viewer first. The recording shows what the sketch could not: a page that loads late, an animation that plays, a result that arrives. Fix the shot, record that shot again (`capture.mjs <name>`), and cut again.
- Budget the loop: about 3 rounds of shot → capture → cut → build → sheets. Then move on and list what remains.
- Get a rough-cut review when the recording changed what the storyboard promised: `review-pack.mjs`, a new agent, the video brief in `references/reviewer-brief-shots.md`, saved as `reviews/rough-cut.md`. Show the user `draft.mp4` only when they asked to see a draft.

## 8. Voice, music, final render, verify, deliver

1. Write `music.json` → `prompt`: the instruments and the mood for this brand. `cut.mjs` adds the level's energy and the section times (`references/plan-and-cut.md` → music.json).
2. Run:

```bash
node <skill>/scripts/voice.mjs       # the real voice: a few cents; only changed lines cost again
node <skill>/scripts/cut.mjs         # again: the real lines have their own lengths
node <skill>/scripts/music.mjs       # about $0.08. If it fails, run it again; then set EXPLAINER_MUSIC_PROVIDER=synth, file, or none
node <skill>/scripts/mix.mjs         # voice, music under it, and sound effects, to −16 LUFS
node <skill>/scripts/build.mjs && node <skill>/scripts/check.mjs
```

   Never run `mix.mjs` after a failed `music.mjs`: it would mix the last track that worked, which may belong to another cut. To choose a voice first, audition one line: `voice.mjs --sample "A line from the plan" --voice Puck` (one small paid call each).

3. **Sound check: stop for the user.** Give them the path to `music/music.wav` (the track alone) and `out.html` (the whole cut with the final mix, playable in a browser with no render). Ask whether the track fits, and whether the music sits right under the voice. Do not run `render.mjs` until they approve. Fixes: `references/audio.md` → Sound check. Skip the stop only when the user asked you to work autonomously, and then report the music as unheard.
4. After approval:

```bash
node <skill>/scripts/render.mjs      # 1080p30; about 2 to 4 min per minute of video (three times that at cinematic)
node <skill>/scripts/verify.mjs      # duration, streams, loudness, black frames, first frame, flashes, speech, size, spend
node <skill>/scripts/review-pack.mjs
node <skill>/scripts/deliver.mjs     # after the review passes, or after the last fix round
```

5. Open `shots/verify.jpg` and `shots/hook.jpg`: frames from the encoded MP4. Fix every `FAIL`. `verify.mjs` asks about each stretch where nothing moves: a held result under a spoken line is fine, a shot that waits is not.
6. Get a final review with the video brief in `references/reviewer-brief-shots.md`: a new agent each round, at most 2 fix rounds, then report the score and what stays open.
7. Run `deliver.mjs`, and fill the TODO in the output folder's `README.md`.

## Another motion level, another length

A second cut of the same video is a second output folder with its own voice pace and music track: `init.mjs --type <type> --dir demo-<suffix>`, copy `plan.json`, `shots/`, `clips/`, and `assets/` into its `work/`, set `motion` or `lengthSec`, then run steps 5 to 8. The voice and the music cost again.
