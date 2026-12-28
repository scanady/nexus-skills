# The data file

One JSON file per game, `<game>.json`. `scripts/build.mjs` checks it and writes `<game>.html` beside it. The JSON is the source. Never edit the page by hand: the next build replaces it.

`assets/example/slack-tide.json` is a small complete one that uses every field except `theme.font` and `overview.session`. Copy its shape, never its content.

```text
<storyboard folder>/
├── <game>.json      the data
├── <game>.html      the page
└── pictures/        every picture the data names
```

Paths in the data are relative to the JSON file. The page links to the pictures, so share or move the whole folder.

## Top level

| Field | | What it holds |
|---|---|---|
| `id` | required | Lowercase words joined by hyphens. The user's comments are saved under it, so never change it |
| `title`, `pitch` | required | The name, and one sentence that would make someone want to play. |
| `version` | required | 1, then one more for each round the user reviews |
| `stage` | required | `concept` (nothing built), `development` (being built), `update` (a finished game that is changing) |
| `overview` | required | See below |
| `boards` | required | See below, in the order a player meets them |
| `modifiers` | | See below |
| `changes` | from version 2 | What changed since the last version, a line each, with the comment that caused it |
| `sources` | | What you read or played to write this |
| `cover` | | One picture beside the title: the logo or the moment that sells the game |
| `theme` | | `ground`, `ink`, `accent` as `#rrggbb`, taken from the game's own art, and `font: { family, src }` for headings, where `src` is a font file in the folder. Body text stays in a system font. The build stops when a pair is hard to read |

`{ label, text }` pairs are used wherever a field says "pairs".

## `overview`

| Field | | What it holds |
|---|---|---|
| `summary` | required | Who you are, what you do, and what makes it hard. Two to four sentences |
| `loop` | | The three to five things a player does over and over, in order |
| `facts` | | Pairs: kind, platform, players, session length, how you win, how you lose, what it is inspired by |
| `controls` | | Pairs: the input, and what it does |
| `session` | | For a game that loops (trading, simulation, roguelike, endless, multiplayer): `{ label, intensity, today, note }` for each stretch of one typical session, such as "Days 8 to 20". `intensity` is the plan, 1 to 5. `today` is what it is now, when that differs. It replaces the pacing chart made from the boards, which only makes sense when boards are played in order |
| `sections` | | `{ title, items }` for whatever else this game needs, with items as pairs: scoring, characters, upgrades, economy, difficulty modes, how it saves |

## `modifiers`

Anything that changes how a board plays and can appear on more than one: hazards, enemies, items, powers, weather, rules, handicaps.

`{ id, name, kind, effect, status }`. `effect` is one sentence on what it does to the player. A board lists the ids it uses. The page works out where each one appears and where the player meets it first, so do not write either by hand.

## `boards`

| Field | | What it holds |
|---|---|---|
| `id` | required | As above. Comments are saved under it: keep it when the board is renamed or moved |
| `part` | required | The level, world, act, or stretch it belongs to. Boards of one part stay together |
| `title` | required | |
| `kind` | required | Free text, one or two words, the same word each time: `screen`, `cutscene`, `level`, `boss`, `challenge`, `event`, `hub`, `mode`, `fail`, `ending`, `secret` |
| `status` | required | `built` is in the game as described. `fix` is in the game and broken. `change` is in the game, works, and will differ. `new` is a proposal. `cut` is in the game and you propose removing it |
| `what` | required | What happens and why it is fun, in two to four sentences. For `change` and `fix`, how it will be: the page shows it as **Proposed**, under `today` |
| `when` | required | What makes it happen, exactly: "After Category 3, every time", not "later on". A designer who cannot tell when something triggers cannot judge it |
| `today` | for `change` and `fix` | What the game does now, complete enough to read alone. For `fix`, what goes wrong and how often |
| `player` | | What the player does |
| `length` | | How long it lasts |
| `intensity` | | 1 (rest) to 5 (as hard as it gets). Set it on every board where the player is under some pressure or making decisions, at the level you propose. Leave it off screens, results, cutscenes, endings, and fail screens. It draws the pacing chart |
| `modifiers` | | Ids from the list above |
| `notes` | | Pairs, for what this board needs and the fields do not cover: Teaches, Fails when, Reward, Layout, Sound, Twist, Numbers |
| `pictures` | | `{ src, kind, caption }`. See `references/pictures.md` |
| `changed` | from version 2 | One line, only on boards that changed in this version |
| `source` | | Where you checked it: a file and function, a document, a time in a recording. The build prints a note for each board in the game that has none |

## What the build checks

Errors, and nothing is written: a missing or misspelled field, an id used twice, a part split in two, a modifier that is not in the list, a picture that does not exist, a `change` or `fix` without `today`, a `capture` on a `new` board, version 2 or later without `changes`, colors that are hard to read.

Notes, and the page is written: a board with no picture, no `player`, or no `source`, and a modifier that is on no board. Fix each one or have a reason.
