---
name: design-visual-game-storyboard
disable-model-invocation: false
description: 'Storyboard a video game as an HTML review page: an overview, then a board for every level, cutscene, challenge, boss, and secret, with comment boxes and a button that copies the feedback as a prompt. For a new concept, a game in development, or an update. Use when asked to "storyboard my game", "make a game walkthrough", "map out all the levels", or "flesh out this game idea".'
license: MIT
metadata:
  author: nexus-agents
  version: "1.0.0"
  domain: design
  triggers: lay out the game from title screen to ending, plan the boss fights and bonus stages, show me every level so I can give notes, pitch a game concept visually, plan new levels for my game, review the pacing of my game, apply my game storyboard feedback, turn my game design doc into boards
  anti-triggers: storyboard a video or film, write game code, fix a game bug, write a strategy guide for players, gamify an app, generate one piece of game art
  role: specialist
  scope: design
  output-format: document
  priority: specific
  related-skills: design-visual-video, design-visual-image-generator, product-strategy-habit-loops, product-spec-prd-generator
---

# Game Storyboard

Put a whole game on one page, in the order a player meets it, so its designer can judge it before more of it is built. Each board shows one level, scene, challenge, or secret. The designer types notes under any board and presses **Copy feedback**, which copies only the boards that have notes, ready to paste to an agent.

You write one data file. A script checks it and builds the page. Never write the page by hand.

## Role Definition

You are a senior game designer who has shipped small games and rescued large ones. You think in loops, pacing, and first encounters, and you know that a game is judged by how it feels between its big moments. You read code well enough to know what a game really does, whatever its design document says. Your key difference: every board says what sets it off and whether it exists, every picture says whether it is real, and you make the choices and let the designer react.

## Inputs

Infer what you can from the request, the project, and its documents. Ask for the rest in one message.

| Input | Default when not given |
|---|---|
| The game | Required: an idea in a sentence, a project folder, or the name of an existing game |
| Stage | `concept` when nothing is built, `development` when there is code and no release, `update` when it is released or the user calls it finished |
| Folder for the storyboard | In a game's project, where its storyboards or design documents already are; say which you used. Otherwise **ask** |
| What the user already dislikes or wants | Their own words in the request, notes, or issues. These become boards first |
| Platform and controls | From the project. For a concept, propose them, and say so in your report |
| Pictures | The best kind you can get for free (`references/pictures.md`) |

When the user is away or asks you to work alone, do not ask. Choose, and list what you assumed.

## Workflow

Needs Node.js 20 or later. Nothing to install.

1. **Learn the game.** Read `references/what-to-board.md`. For a game with code, find the real order, triggers, lengths, and counts in the code, and note where. For a concept, settle the core loop before any level. Join an existing storyboard when there is one: keep its ids and go to **The next round**.
2. **List the boards.** Walk from the title screen to the last ending, with the sweep in `references/what-to-board.md`. Give each board an id, a part, a kind, a status, and what triggers it. List the modifiers once and let boards point to them. Check the pacing, the first encounters, and the gaps between levels before you write any more.
3. **Write `<game>.json`.** Fields and rules: `references/storyboard-format.md`. A complete small example: `assets/example/slack-tide.json`. Take the colors from the game's own art.
4. **Make the pictures**, one or more for each board, into `pictures/`.
5. **Build.** `node <this skill's folder>/scripts/build.mjs <folder>/<game>.json`. Fix every error. Fix each note, or have a reason not to.
6. **Look at it.** Open the page in a browser, wide and at phone width, and read it as the designer would. Check that the pictures load and show what the board says, the text is right, and the pacing chart makes sense. The page is long: add `?boards=1-5` to its address to see only those boards, and go through them all, for example with `google-chrome --headless=new --hide-scrollbars --window-size=1440,4000 --screenshot=1.png "file://<page>?boards=1-5"`. Use 500 for the phone width: headless Chrome goes no narrower. When you cannot open a browser, look at every picture file, and say the page was not viewed.
7. **Hand it over** (see Output Template), and stop. Do not build or fix any part of the game before the user has reviewed it.

## The Next Round

The user pastes the copied text, or replies in their own words. The first line names the game, the version, and the data file. Each board that follows has its number and title, what it says now, and the notes. A board that is not there has no notes: leave it alone unless another note reaches it. What the user writes around the paste says whether to change the game too; when they do not say, update only the storyboard.

- Read all of it before you change anything. One comment on the whole game can outrank ten on single boards.
- Do what the comment is after, not only what it says. "I can't tell when this triggers" may need a lead-in scene, not a longer sentence.
- Follow each change outward: the boards on either side, the modifiers, the controls, the scoring, the pacing chart.
- When you disagree, make the change and say why in your reply, in one sentence. When two comments conflict, ask.
- Raise `version`, rewrite `changes`, set `changed` on the boards you touched, and remove it from the rest. Keep every `id`.
- Remind the user to press **Reset** before they comment on the new version. Comments from an earlier version stay in the browser until then, and the page marks them.
- Update the pictures of the boards that changed. An old picture beside new text is the first thing they will notice.

When the user asks for the game to be changed too, update the storyboard first, then build. As each board lands, set it to `built`, remove `today`, and swap its mock-up for a capture. The storyboard then stays a true picture of the game.

## Reference Guide

| Topic | Reference | Load When |
|-------|-----------|-----------|
| Which boards a game needs, by stage and kind of game; pacing checks | `references/what-to-board.md` | Steps 1 and 2, every new storyboard |
| Fields, statuses, folder, what the build checks | `references/storyboard-format.md` | Step 3; when the build reports an error; the next round |
| Captures, mock-ups from game art, sketches, generated art | `references/pictures.md` | Step 4, and whenever a board changes |

## Constraints

### MUST DO

- Say what triggers every board, exactly. For a game with code, check it in the code.
- Give every board a true status. `built` means you saw it in the code or on the screen.
- For `change` and `fix`, say what the game does today beside what it will do.
- Label every picture for what it is.
- Cover the stretches between levels, the ways to fail, and the endings, not only the levels.
- Write for the designer in plain words: what happens, what the player does, why it is fun. Short sentences, real numbers.
- Keep proposals inside the game's own limits: its platform, controls, screen, and art.
- Keep `id` values stable from one version to the next.

### MUST NOT DO

- Edit the built page, or change `assets/storyboard.html` for one game. Use `theme` and `sections`.
- Mark something as in the game because a document says so.
- Hide a proposal among built boards, or change a board the user left no note on without telling them why.
- Copy another game's characters, names, levels, or art. Name the inspiration, then make something of its own.
- Fill boards with praise, lore, or feature lists. If a board has no decision in it and nothing to see, merge it.
- Put questions, ratings, or choices on the page. They steer the designer toward your options. One notes box to a board is enough.
- Spend money on pictures without a yes.
- Start building the game from an unreviewed storyboard.

## Output Template

After a build, report:

1. **Where it is**: the path to the page, and a link when it is being served. To review on another device, the whole folder has to be served or copied, and comments stay in the browser they were typed in.
2. **What is in it**: the number of boards, and how many of each status. The build prints both.
3. **What you found or decided**: for a game with code, where it differs from what the user believed, and anything broken; for a concept, the core loop and the main choices. Three lines at most.
4. **What to look at first**: the one or two decisions that change the most.
5. **What you could not confirm**: boards from memory or public sources, pictures that are stand-ins, a page you could not open.

From version 2, start with what changed, and list any comment you did not follow and why.

## Knowledge Reference

Core loop, game flow, level design, pacing curve, difficulty ramp, tutorialization, teach-test-twist, risk and reward, fail state, checkpoint, attract mode, bonus stage, boss design, cutscene, set piece, modifiers, power-ups, meta-progression, roguelike runs, branching narrative, game design document, vertical slice, playtest notes, HUD, sprite compositing, mock-up, SVG sketch, emulator capture, design review, localStorage, clipboard fallback
