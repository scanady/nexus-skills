# What to board

A board is one thing the user can comment on alone. Two ideas that could get different notes are two boards. Two levels that differ only in numbers are one board with the numbers in `notes`.

## The sweep

Walk the game from power-on to the last ending and ask of each line: does this game have it, and should it? Board what exists and what you propose. Leave out what does not fit, and say nothing about it.

| Stretch | Boards to look for |
|---|---|
| Getting in | Title, attract mode, opening story, mode or character choice, first lesson |
| Playing | Every level or area, each new rule where it first matters, special moves, bosses |
| Between | How a level starts, how it ends, cutscenes, shops, maps, results |
| A change of pace | Bonus and challenge stages, side games, quiet stretches, events |
| Going wrong | Losing a life, failing, what is kept, how a player gets back in |
| Finishing | The last stretch, each ending, what comes after it, high scores |
| Other ways to play | Two players, difficulty modes, daily runs, new game plus |
| Found by accident | Secrets, codes, hidden endings, jokes |

The stretches people forget are Between and Going wrong. A game whose levels run together with nothing in between feels like one long level.

## By kind of game

| Kind | One board is | Also board |
|---|---|---|
| Arcade, action | A level or a wave type | The special move, the difficulty ramp, the break between levels, what a second loop adds |
| Platformer, adventure | A level, by the one idea it teaches | Power-ups at first use, bosses, the map, shortcuts |
| Puzzle | A group of puzzles that teach one rule | The puzzle where two rules first meet, hints, what being stuck feels like |
| Role-playing, open world | A quest, place, or chapter | A normal fight, a level-up, the economy, travel, two or three side quests that show the range |
| Roguelike, deckbuilder | A stretch of the run | One whole example run, the pool of events and items, what carries over after death |
| Strategy, simulation, trading | A phase of a session | A normal turn or day, a crisis, the point where the player can see they are winning or losing, the end of the session |
| Story, visual novel | A scene | A map of the branches as its own board, which choices matter later, each ending |
| Racing, sports | A track or an event | The start, catching up, the season |
| Multiplayer | A phase of a match | Joining, a teammate leaving, the last minute, the result, the way into the next match |
| Endless, puzzle feed | The first minute, the fifth, and the one that kills you | The daily reason to return, the end-of-run screen |

A game with dozens of levels gets a board for each level that introduces something, and one board per part for the rest, with the full list in `notes`. Past about 40 boards nobody comments on them all: split by world, a storyboard each.

## Where the facts come from

**A new concept.** From the user's idea. Decide the core loop first; every board must serve it. Where the idea is silent, choose, and mark it `new`. The user will say in the notes what they want instead. Give the game its own name, characters, and rules. Name inspirations in `facts`, and borrow the feeling, not the content.

**A game in development.** From the code, then the design notes, then what the user said. Code wins on what the game does now. Read the state machine or level loop to find the real order and the real trigger of each thing, and the level data for real lengths and counts. Look for what is in the code but hard to reach: a player who never sees a bonus stage believes there is none. Record where you checked in `source`.

**An existing game that needs an update.** The same, plus playing it, a recording, or its reviews when you can get them. Board the whole game as it is before you propose anything, so the user can see what a change lands next to. Then propose: `change` with `today` filled in, `new`, or `cut`. Things that are simply broken are `fix`, not a design change. Say what each proposal fixes, and point to the complaint or the evidence.

With no code and nothing to play, write from public sources, list them, and tell the user which boards are unconfirmed.

## Judging the design before the user does

Look at the pacing chart and read the boards in order.

- **Judge a looping game by its session.** When boards are events that come up again and again, their order says nothing about pacing. Fill in `overview.session` instead, from real or simulated play when you can, and look for the stretch where nothing new happens.
- **It should rise in waves.** Three boards in a row at the same intensity is a flat stretch. Put a rest after a peak.
- **One new thing at a time.** Two modifiers met for the first time on the same board teach neither.
- **Learn it, use it, twist it.** A modifier that appears on one board and never again is wasted or is a gimmick. Say which.
- **Fail states are part of the game.** What does the player lose, how long until they try again, and is it their fault?
- **Every part ends on something.** A scene, a reward, a joke, a tease of the next one.
- **Each reward is worth its cost.** Would a player take this risk twice?

Fix what you find before the user sees it.
