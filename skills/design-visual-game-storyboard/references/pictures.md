# Pictures

Every board needs one. People react to a picture and skim the text. It has to show the thing the board is about: the hazard about to land, not an empty room.

## Which kind

Use the first one you can get, and label it truthfully. The label is on the page, so the user knows what is real.

| `kind` | What it is | How to get it |
|---|---|---|
| `capture` | The game itself, running | A screenshot, or a short `.mp4` or `.webm` when the point is movement. Use the project's own test or recording tools: an emulator script, a headless run, a debug key that jumps to a level. Work in a copy when the project must not be touched. Capture the moment the board describes |
| `concept` | Art made for the game | The project's art folder |
| `mockup` | A scene put together from the game's own parts | A script that places real sprites, backgrounds, and text on a canvas the size of the game's screen. The best choice for a new board in a game that has art: it looks like the game, costs nothing, and changes in seconds |
| `sketch` | A diagram or a rough drawing | An SVG. The right choice for a concept with no art, and for a layout or a rule |

Never present a mock-up, a sketch, or generated art as a `capture`. Never take pictures from another game, even as a stand-in: name the reference in `facts`.

For a `change` or a `fix`, show both, today first. On those boards the page labels a `capture` "Today" and a `mockup` or `sketch` "Proposed", so use the kinds that way.

## Mock-ups

Keep the script beside the data file so the next round can change one line and run it again. Give it small helpers (place a sprite, write in the game's font, darken, add rain), then one short block per board. Draw at the game's own resolution. Read the finished pictures yourself at full size: look for text off the edge, sprites cut in half, things floating above the floor.

## Sketches

- Draw at the shape of the game's screen: `viewBox="0 0 640 360"` for 16:9, `0 0 360 640` for a phone held upright.
- A few flat colors that belong with the `theme`, the same ones on every board. Shapes a child would recognize.
- Show the action with an arrow, a dotted path, or a ghost of where something will be.
- Label in a few words, 16 units or larger, with room around them. Make your labels look unlike the game's own text and buttons, or put them outside the screen, so nobody takes a note for a part of the game. The page shows the title and the description, so do not repeat them.
- Give each board its own drawing. The same background with different things on it is good: it shows the place is the same.

## Generated art

Image generation can set the mood of a concept. Use it when the user asks for it or already uses it for this game. When it costs money, say how much and get a yes first. Describe the same character and place in the same words every time, or each board will look like a different game. An image generation skill may help when one is installed. Without one, sketches are enough: a storyboard is judged on its ideas.

## Files

- Keep them in `pictures/`, named after the board's `id`: `fog.jpg`, `fog-today.jpg`.
- About 1280 wide is plenty; JPEG for painted art, PNG for flat color. Leave captures of low-resolution games at their own size: the page scales them with hard edges.
- A clip is 3 to 8 seconds and under 3 MB.
