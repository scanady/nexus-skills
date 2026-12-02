# QA and known failure modes

These come from the public threads on this technique (r/ClaudeAI, Hacker News item 49836374, launchvideo.io's prompt, and c-kick's `explainer-animation` skill) and from testing this skill's pipeline.

## Failure modes and the guard for each

| Failure seen in the wild | Guard in this skill |
|---|---|
| Hours of planning at max effort, no frame rendered, $100 spent | Silent animatic and a draft render early in the workflow; per-job budget ledger; capped key |
| Too fast: "not enough time to read what's on each slide" | 140–160 wpm × the voice speed; `lint.mjs` reading-time check, which ignores the voice speed; ≤ 8 words per text element |
| Too much motion: "squeeze in as many animations and transitions" | One focal motion at a time; a motion level that caps sound effects and transitions; no transition on every line |
| Repetitive, "nearly content-free", "LLM-speak" | `facts.md` first; script self-review checklist; one new idea per line |
| Made-up vocabulary | Use the user's terms only; list and replace coined terms before TTS |
| Music too loud | Timeline ducking; music 16 dB under the voice; measured in `mix.mjs` |
| "Uncanny" AI video look | Code-driven animation of generated stills, no video models |
| Style tells ("flashy slide deck", "office template") | A committed style from `visual-styles.md`; drawn marks; motion keyed to words |
| Garbled text inside generated images | Prompts forbid text; every word is drawn with `text()` |
| Hollow shapes, a background showing through a figure | Contact-sheet review; fill shapes explicitly |
| Style drift across images | One `style` line; `ref` images for recurring characters |
| Labels over titles, captions colliding with arrows | `lint.mjs` overlap check; a 5% safe area |
| Scrolling strip runs out | Draw 3 repeats and scroll modulo one repeat width |
| Mojibake (`’` shows as `â€™`) | `player.html` starts with `<meta charset="utf-8">`; do not remove it |
| Mixed-language narration | All speech and on-screen text in the one requested language |
| Video cut short by the caption track | `render.mjs` sets the length with `-t`, not `-shortest` |
| Beats land off the spoken word; the voice misreads a word | `align.mjs` measures word times with local Whisper and flags words it did not hear |
| Music or effects bury the voice | `verify.mjs` runs Whisper on the final mix and reports the percent understood |
| The maker scores its own work too high | A fresh reviewer who sees only `review-pack/` (`references/reviewer-brief.md`) |
| A story problem is found only after the voice and art are paid for | A plan review of `plan-pack/` before the user's gate; plan notes from `storyboard.mjs` |
| The video drifts from the approved plan | `lint.mjs` checks the scene names and `onScreen` items in `storyboard.json` |
| Black first frame; hook arrives too late for a muted feed | `lint.mjs` and `verify.mjs` check the first frame; `lint.mjs` checks for large text by 3 s; `shots/hook.jpg` |
| Text too small on a phone | `lint.mjs` measures size at 360 px wide; `shots/phone-*.jpg` |
| The video never names what it explains | `terms` in `brief.json`; `storyboard.mjs` and `lint.mjs` check they are said and shown |
| One-frame glitches and dead stretches | `verify.mjs` measures flashes, small jumps, and frozen stretches on the encoded file |
| Hard transitions: a scene starts a new topic as if the last one had not happened | A `bridge` per scene in `storyboard.json` (`storyboard.mjs` notes each scene without one); the Seams section in `REVIEW.md` and `PLAN.md`; Flow in both reviews |
| The viewer is talked about, not to ("the carrier will…") | `viewer.thirdPerson` in `brief.json`; `storyboard.mjs` flags each use in a line or on screen; Connection in both reviews |
| Correct but forgettable: every fact right, nothing remembered | A concept chosen from three before the script (`design.concept`); the directing passes in `script-and-story.md`; each reviewer writes what they remember, blind to the takeaway, and a mismatch is P0 |
| Viewers drift in the middle | The Attention walk in the plan review and the drop-off timestamp in the video review; the engagement beats in `narrative-craft.md` §5 |
| Motion that looks like a slide deck: same pop on everything, no holds, no camera intent | `references/motion-craft.md`: eye path per scene, the level's timings, camera language, a staged signature scene; contact sheets read as a viewer first |
| Every video moves the same way, whatever the subject: bouncy entrances and a sound on everything in a video for executives | A motion level per video (`brief.json` → `motion`: `minimal`, `calm`, `lively`, `cinematic`), shown at the review gate; the engine takes its timings and finish from it; `lint.mjs` warns on motion the level does not have |
| Looks generated beside a studio's product video: crowded frames, many type sizes, effects in place of design | The restrained presets and the Type and layout rules in `references/visual-styles.md`; Composition in the video review |
| A product screen shown whole and small while the voice names a button | `screen()` zoom to the named element, `spotlight()`, `cursor()` with clicks (`engine-api.md` → Product UI helpers) |
| Boxes, rings, and callouts beside the element they point at, or cut by the screen edge | Callouts come only from measured marks (`assets/marks.json`, `ui.mark()`), measured in the browser by `screens.mjs` when it captures the screen; `marks.mjs proof` before use; `shots/marks-NN.jpg` crops of every callout; `lint.mjs` fails a callout outside its screen |
| Off-brand wording | `brief.json` → `tone` from the brand's voice; shown at the gate and to both reviewers |

## Contact-sheet review (every scene, at least once)

Read each `shots/sheet-*.jpg` and check:

- The focal point is clear, and the eye knows where to look.
- Nothing is clipped at the frame edges. Nothing important sits in the outer 5%.
- Text is readable at 50% size (the sheet is half size, like a phone in landscape).
- Cut-outs have no green fringe and no hard rectangle edge.
- The scene's first frame (the entry shot from `--auto`) is not empty.
- The frame matches what the narration says at that moment (the sheet label shows the time; check it against `cues.json`).
- Colors and fonts match the chosen style. No stray system font (it shows up as plain Arial or Helvetica).

Crop to a detail with `node shots.mjs <t> --full` and open `shots/t<t>.jpg` when a sheet is not clear enough.

## Callout review (every `shots/marks-NN.jpg`)

Contact sheets are too small to show a ring that is 20 px off. The callout crops are full size. In each tile:

- The ring, box, or spotlight you drew sits on the yellow dashed box: same edges, a small even margin.
- The dashed box sits on the element the voice names. When it does not, the mark is wrong: fix it in `assets/marks.json` and check `marks.mjs proof`.
- The label covers no content the viewer needs at that moment.
- A red "OUTSIDE ITS SCREEN" label means the camera has not reached the element yet. Zoom or pan to it first.

## Timing review

- Open `out.html` in a browser when a person is available. Otherwise trust `lint.mjs` and the sheets.
- `timeline.mjs` prints each line's timing source: `exact` (from the provider), `measured` (by `align.mjs`), or `estimated`. `verify.mjs` reports how far the word times are from the final mix.
- When `align.mjs` cannot run, a beat keyed to a word can land up to about 0.4 s early or late. Key the important beats to line starts, or add a lead of about 0.1 s so the visual arrives just before the word.

## What the viewer checks measure

These are defaults. Break one on purpose and state why.

| Check | Script | Floor |
|---|---|---|
| First frame | `lint.mjs` warns, `verify.mjs` fails | Brightness spread at least 6 of 255, mean at least 8. A number catches black or blank. Only a look at `shots/hook.jpg` confirms the picture is finished |
| Hook | `lint.mjs` | Text of at least 84 px at a 1080 short side, fully on screen by 3 s, with contrast of at least 4.5:1 |
| Phone size | `lint.mjs` | At least 8 px on a 360 px wide phone (43 px on a 1920 wide canvas, 24 px on a 1080 wide canvas), for text and captions on screen 0.6 s or more |
| Terms | `storyboard.mjs`, `lint.mjs` | Each `brief.json` term is said and shown |
| Reading time | `lint.mjs` | Text stays on screen at least `1 s + 0.33 s × words`. The voice speed does not change it |
| Plan notes | `storyboard.mjs` (`plan.mjs`) | It notes: no hook text on the first scene; an `onScreen` item over 8 words; a scene shorter than 1 s + its on-screen words at 180 wpm; a number in digits that is not in `facts.md`; a length more than 15% off the target; a pace outside the range for the voice speed; no `terms`, or a term not said or not shown; no `viewer.wants`; no `tone`; a `viewer.thirdPerson` name in a line or on screen; no "you" in the lines (English); a scene after the first with no `bridge`; empty `design.concept` fields; fewer than 2 `alternatives`; a `signature` count other than 1; a scene with no `frame` spec |
| Plan drift | `lint.mjs` | Each scene name and `onScreen` item in `storyboard.json` is in the video |
| Motion level | `storyboard.mjs` errors, `build.mjs` stops, `lint.mjs` warns | `brief.json` names a level. For that level, `lint.mjs` warns on: more sound effects per minute than it has (4, 10, 30, 14 for `minimal`, `calm`, `lively`, `cinematic`); a `shake()` at `minimal` or `calm`; an overshoot entrance (`pop()`, `outBack`, `outElastic`) at any level but `lively`; a scene transition the level does not have |
| Flashes | `verify.mjs` fails | One frame differs from both neighbours, and the neighbours match. It skips the frames of a planned `shake()` |
| Small jumps | `verify.mjs` warns | A sudden small change away from a spoken word, a caption change, or a planned `shake()`. A planned hit is fine |
| Frozen stretches | `verify.mjs` warns | Nothing moves for as long as the motion level allows (5 s `minimal`, 4 s `calm`, 2.5 s `lively`, 3 s `cinematic`; `--freeze` overrides), except at the very end. A planned hold is fine |
| Speech in the mix | `verify.mjs` | Under 70% understood fails. Under 85% overall, or under 80% on a line, warns. A proxy: Whisper is not a person |

## Done checklist

- [ ] `lint.mjs` exits 0. No console errors, no gaps, no overlap or reading-time warnings left without a reason.
- [ ] Every scene has passed a contact-sheet check.
- [ ] `mix.mjs` reports the mix within ±1 LU of −16 LUFS and a true peak ≤ −1.5 dBTP.
- [ ] `align.mjs` flags no line you have not looked at, and every line's timing is `exact` or `measured`, or the report says why not.
- [ ] `verify.mjs` exits 0, every `warn` is fixed or has a reason, and `shots/verify.jpg`, `shots/hook.jpg`, and `shots/phone-*.jpg` (frames from the encoded file) look right.
- [ ] A fresh reviewer returned PASS, or the report gives the last score and the open defects after 2 fix rounds.
- [ ] Spend is within budget. `verify.mjs` prints the ledger.
- [ ] The output folder `video/` has `<project>.mp4`, `index.html`, `<project>.srt`, `<project>.vtt`, `README.md` (TODOs filled), and `work/`. `project.json` lists it as `delivered`, and `deliver.mjs` reported what it published to `shared/`.
