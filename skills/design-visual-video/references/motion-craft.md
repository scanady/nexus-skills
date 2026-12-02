# Motion craft

Motion in an explainer has one job: put the viewer's eye on the right thing at the moment the voice names it, and make that thing mean something. Decoration that does not serve that job costs attention. This file is the floor and the judgment for `scenes.js`. Read it before you write the scenes, and again when you read the contact sheets.

A video that passes lint can still feel like a slide deck. What separates them: one motion level held from the first frame to the last, a camera that leads the eye, holds that let a point land, contrast between fast and still, and one moment staged so well the viewer remembers it.

## Motion levels

A video has one motion level, in `brief.json` → `motion`, and one pace, in `brief.json` → `pace`. The level is how the video looks and moves; the pace is how briskly it goes, and it scales every duration below (`references/direction.md`): at the default pace, `upbeat`, entrances, staggers, and transitions run 17% shorter than this table says. It sets how much moves, how fast, and how the frame is finished. Choose it with the look, before the storyboard, and hold it for the whole video. The level is the baseline; the signature moment is the one place that rises above it.

| Level | Feels like | Choose it when |
|---|---|---|
| `minimal` | Type and the product on a still ground. Short fades and cuts. Almost silent | The viewers are experts or executives; an explainer built on real product screens; a brand whose look is restraint; dense content the viewer must read |
| `calm` | Unhurried and soft. Long eases, slow push-ins, long holds, dissolves | Explaining an idea; a subject that needs trust (health, money, safety, AI); viewers new to the subject |
| `lively` | Snappy and hand-made. Quick entrances, overshoot on objects, wipes | Paper, whiteboard, and chalk styles; consumer and young audiences; social feeds |
| `cinematic` | Led by the camera. Pushes, pulls, parallax depth, motion blur, a build and a release | A launch film, a brand film, a promo of 30–90 s built on one big idea |

- **Restraint reads as confidence.** The product and research videos people hold up as the standard sit at `minimal` and `calm`: few elements, wide empty space, one move at a time, long holds. Between two levels, take the quieter one.
- A brand with a motion language of its own sets the level. So does the user. Otherwise the viewer does: executives and experts want signal with little motion, and newcomers need holds and slow builds, not more motion.
- The level and the visual style are two choices. Each preset in `references/visual-styles.md` names the level it was built for; state it when you pick another.
- A `calm` or `minimal` video with a hurried voice contradicts itself: keep `voice.speed` at 1.0–1.1 (`references/audio.md` → Speed).
- `storyboard.mjs` stops with an error until the brief names a level, and shows it to the user at the review gate.

What each level sets. The numbers live in `scripts/lib/motion.mjs`, and this table mirrors them. The engine reads the timings as `MOTION` (`references/engine-api.md` → Motion level), and `lint.mjs` and `verify.mjs` check the limits:

| | `minimal` | `calm` | `lively` | `cinematic` |
|---|---|---|---|---|
| Entrance (`MOTION.enter`, `MOTION.ease`) | 0.3 s, `outCubic` | 0.7 s, `outQuart` | 0.45 s, `outQuint` | 0.8 s, `outExpo` |
| Travel (`MOTION.rise`) | none: fade in place | 24 px | 40 px | 56 px, out of a 12 px defocus |
| Exit (`MOTION.exit`) | 0.2 s | 0.4 s | 0.25 s | 0.4 s |
| Stagger in a group (`MOTION.stagger`) | 0.05 s | 0.12 s | 0.1 s | 0.1 s |
| Scene change (`MOTION.tlen`) | 0.3 s | 0.8 s | 0.6 s | 0.7 s |
| Transitions | `cut`, `fade` | `cut`, `fade`, `push` | all | `cut`, `fade`, `push`, `zoom` |
| Overshoot (`pop()`, `outBack`, `outElastic`) | no | no | objects and sprites | no |
| `shake()` | no | no | impacts | the signature moment |
| Camera | Still. On a product screen, `screen()` zooms to the element | One slow move in a scene: a push of 3–6% over its whole length | Drift, quick pans | A move with a reason in most scenes, 2–6 s, with layers at 2–3 depths |
| Drift, grain, vignette | 0, 0, 0 | 0.25, 0.03, 0.1 | 1, 0.05, 0.3 | 0.5, 0.06, 0.3 |
| Motion blur | none | none | none | half-frame shutter in the final render |
| Sound effects | up to 4 a minute: a click, one accent | up to 10 a minute, soft | up to 30 a minute: one per focal event | up to 14 a minute: a whoosh on a camera move, the riser and boom |
| Hold after a key point | 1.5–3 s | 1.5–2.5 s | 1 s | 1–2 s |
| `verify.mjs` asks about a still stretch after | 5 s | 4 s | 2.5 s | 3 s |

**Take every timing from the level.** Use `enter()` for entrances, `text()` with `rise` for type, and `MOTION.exit`, `MOTION.stagger`, and `MOTION.tlen` for the rest. Do not type durations. A video with one ease and three durations looks designed; a video with a new number in every scene looks assembled.

How to stage each level:

- **`minimal`.** Nothing moves unless the voice names it. Text fades in, holds, and cuts away. Composition does the work: large type, wide margins, one accent color. The one real move in the video (a zoom to the element, a number that counts up, a line that draws) is the signature moment.
- **`calm`.** One slow move in a scene, never two. Entrances rise a short way and settle. Scene changes dissolve in the pauses. Hold longer than feels natural: the hold is what reads as calm. Nothing bounces.
- **`lively`.** Things arrive with energy and settle fast. Objects and sprites may pop; text and UI never do. A sound marks each focal event. Keep one focal motion at a time, or the energy becomes noise.
- **`cinematic`.** Plan shots, not slides. Give each scene a camera move that means something (the table under Camera language). Build depth with `depth()`: a far layer, the subject, a near layer. Shift attention with a focus pull (`blurred()`), not with a new element. Raise the density toward the signature moment, then release into stillness. Fewer scenes, each held longer.

## Direct the eye

- **One focal motion at a time.** Secondary elements settle before the next primary move starts. When two things move at once, the viewer watches neither.
- **Move on the word.** When word times are `exact` or `measured`, each entrance, highlight, or camera move starts on the word the voice uses for it (`at()`), not on the line start. When they are estimated, key big beats to line starts (`references/engine-api.md` → Timing). Highlighting what the voice names at that moment is the strongest single aid to understanding (Mayer's signaling principle).
- **Lead with position.** Place the next focal element where the eye already is, or move the eye there with the camera or an arrow first. A new element in a far corner is missed.
- **Write the eye path.** For each scene, write one sentence: "the eye goes to X on the word Y, then to Z on the word W". If you cannot, the scene has no focus yet. Put the sentence in the scene's `motion` field.

## Timing

The level sets the entrance, the exit, the stagger, and the scene change. These hold at every level:

| Move | Length | Ease |
|---|---|---|
| Camera push, pull, or pan | 1.5–4 s (2–6 s at `cinematic`) | `inOutSine`, `inOutCubic`, or `inOutQuart` |
| UI zoom to an element, then hold | 0.8–1.2 s in, at least 1 s held | `inOutCubic` |
| Hold after a key state lands | at least 1 s with nothing new | none |

- **Exits are quicker than entrances.** The viewer cares where things arrive, not where they go.
- **Hold to land a point.** After the key fact, stop adding. A beat of stillness with a `pauseAfter` of 0.9–1.2 s on the line tells the viewer "this matters".
- **Anticipate big moves.** A slight pull-back (3–5%) before a large push or a flight makes the move read as intentional. Physical objects overshoot and settle; text and UI do not.
- Overshoot (`pop()`, `outBack`, `outElastic`) belongs to the `lively` level, and there only to objects and sprites and short headlines in playful styles. Never use it for UI or body text, or for serious subjects (insurance, health, money).

## Camera language

The camera says what matters. Use each move for its meaning, and never move it without a reason in the narration.

| Move | Means |
|---|---|
| Push in | Look closer: this detail matters |
| Pull out | See the consequence, the context, the whole |
| Pan or track | Follow a process or an object along its path |
| Hold still | Let this land |
| Cut | Contrast or surprise: something is different now |

- A scene's `cam` function moves the camera, and `depth()` puts layers at different distances, so a move shows depth (`references/engine-api.md` → Camera). Ease a move in and out, and end it before the next line starts.
- The level sets the engine's slow drift (`CAM.drift`), which keeps stills alive. Where drift reads as wobble, set `CAM.drift = t => …` to ease it to 0 during a held key moment.
- On a product screen, the camera is the presenter. Zoom to the element the voice names (`screen()` with `focus` and `zoom`), hold it, then pull back to show where it sits. The viewer should never search the screen.

## Continuity between scenes

The transition says how two scenes relate. Choose it for that, not for variety, from the ones the level has.

| Transition | Use when the next scene… |
|---|---|
| `fade` | continues the same thought; keeps a carry-over element visible |
| `cut` | contrasts with the last ("but"), or lands a surprise |
| `push` | is the next step in a sequence |
| `zoom` | goes inside what the last scene showed: a detail, a level deeper |
| `wipe` | opens a new chapter (paper styles only) |

- **Match the cut.** End a scene with the focal element where the next scene's focal element begins: same position, similar shape or color. The eye crosses the cut without searching.
- **Carry something across.** The through-line object from the concept (a form, a character, a record) is the strongest bridge. Draw it in both scenes at the same place during the overlap, then give it a new role. A `wipe`, `push`, or `zoom` hides a carry-over: use `fade` or `cut`. The craft of links is in `references/narrative-craft.md` §6; the `bridge` field is in `references/storyboard.md`.
- Leave `tlen` to the level, and do not use the same effect on every change. At `minimal`, most changes are cuts.

## Rhythm and the signature moment

- **Vary the pace.** Alternate dense scenes (several beats, quick entrances) with open ones (one image, a long hold). An even pace becomes background, however clean.
- **Build, then stop.** Before the signature moment, raise the density a little. At the moment itself, slow down: fewer elements, a longer hold, the one big move, the one dramatic sound (a `riser` into silence, or a `boom`). Contrast makes it land.
- **Give it room.** The signature moment gets the most screen space, the strongest color, and a pause after its line.
- **Go one step above the level, once.** At `minimal`, the signature moment is the video's only real move. At `calm`, it is the one camera move that travels. At `cinematic`, it is the largest move, followed by the longest hold.
- **Bookend.** The last scene returns to the first scene's image or question, now resolved.

## Sound

- The level sets how many sounds there are (the table above). At `lively`, put a sound on each focal event: a pop for an object entering, a whoosh for a flight or a wipe, click and type for write-ons, a thud with `shake()` for a stamp, a chime for a success. At `calm` and `minimal`, leave most events silent: a click on a click, a soft tick on a key number, and little else.
- Never put a sound on every visual event. Keep effects sparse under speech.
- The one dramatic gesture belongs to the signature moment (above). The sound kinds are in `references/engine-api.md` → Sound.

## Type in motion

- Words appear as they are spoken, or just before. Never let on-screen text run ahead of the voice by more than a beat; viewers read ahead and stop listening.
- Bring a headline in with `rise`, line by line. Build a sentence on the voice with `rise` and `by: "word"`. Type on (`reveal`) what a person or a system would type: a prompt, a command, a reply as it arrives. Labels and body text use `enter()`.
- Emphasize the stressed word with weight or the accent color, not with motion. Animate at most one block of text at a time.
- Never move text while the viewer is reading it. Text arrives, holds, and leaves.
- Kinetic type (words that build a sentence) suits a hook or the signature line, not every line.

## Color as meaning

- One accent color means "this is what matters". Use it only for that.
- Keep color codes fixed for the whole video: the "before" muted or gray, the "after" in the accent; one color per actor or system.
- A brand palette sets the colors; the meaning you assign them stays consistent.

## Refuse

Each of these makes a video feel generated. Rewrite the scene; do not soften it.

- Every element popping in with the same `pop()` and the same delay.
- Constant motion with no holds: drift, zoom, parallax, and entrances all at once.
- A scene that breaks the level for variety: one bouncy entrance in a `calm` video, a wipe in a `minimal` one.
- A typed duration or ease where the level has a timing.
- The same transition on every scene change.
- Camera moves that are not motivated by the narration.
- Decorative particles, sparkles, and glows that carry no meaning.
- Text that slides or scales while it is being read.
- `shake()` on anything that is not an impact.
- A UI screenshot shown whole and small, with the voice describing a button the viewer cannot find.
- A ring, box, or label over a screenshot placed by typed or eyeballed numbers instead of a measured mark (`references/engine-api.md` → Marks). It lands beside the element, and a viewer notices at once.
- A signature moment staged with the same timing and size as every other scene.

## Read the contact sheets as a viewer

For each sheet, before checking defects, answer:

1. Where does the eye go in each frame? Is that what the voice is saying then?
2. Which scene would you skip? Why? Fix it or cut it.
3. Is the signature moment visibly the biggest, stillest, or boldest moment in the video?
4. Do any two scenes look interchangeable? Give one a different composition, scale, or camera move.
5. Does the amount on screen and in motion fit the level? At `minimal` and `calm`, most of each frame is empty, and most frames in a scene look alike.
