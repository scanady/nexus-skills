# Capture

How to record the product in use. In order: discover what is really on the pages, rehearse every shot until each target resolves, sketch the shots for the storyboard, then record. Skipping discovery or rehearsal is the main reason a recording breaks or shows the wrong thing.

## Safety

A recording drives a real product with a real session.

- **Ask before any action that creates, changes, sends, or deletes something** (saving a record, launching a campaign, sending a message, changing a setting), unless the user said the environment is disposable. When they have not said, plan shots that only read: opening pages, switching tabs, filtering, hovering, typing into a field without submitting.
- Stop a shot before the button that commits. Typing a name into a form shows the task; pressing "Save" changes the product.
- Credentials go in the job's `.env`, never in a script. `shots/_session.mjs` reads them with `env("NAME")`.
- `clips/state.json` holds the signed-in session. It stays in `work/`: never copy it to `shared/`, a README, or a report.
- Show only data the user is content to publish. A real customer's name on screen is a disclosure. Ask when you cannot tell demo data from real data.

## 1. Discover

You cannot script what you have not seen. Open the product in a browser (Playwright, from the job folder) and, for each page a shot might use:

- Save the visible text and a screenshot, and read both.
- List the interactive elements with their exact labels and roles: buttons, links, tabs, inputs, cards that act as buttons. A tab may be a `<button>`, a "link" may be a `<div>`.
- Note what changes when you act: which element appears, which text updates, how long it takes.
- Note what must not be on camera: test records, developer tools, banners, anything that names a real person.

Write what you found to `shared/ui-map.md` in the format in `references/project-folder.md`: one `## <route>` heading per page with exact labels, then `## Flows`. When the file exists, verify it in the browser before you trust it, and report what differs.

## 2. Write the shots

One file per shot: `shots/<name>.mjs`, exporting `async function run(act)`. Drive the page only through `act`, so every action is logged with its time and the box of its element. The camera, the cursor, and the timing are built from that log; nothing is drawn onto the page.

```js
// shots/results.mjs: one campaign, from its random split to what it changed.
export async function run(act) {
  const { page } = act;
  const tab = name => page.locator("main button").filter({ hasText: new RegExp(`^${name}$`) });
  await act.goto("/campaigns/42");                                   // loading is cut from the video
  await act.click(tab("Campaign"), { label: "the Campaign tab" });   // the camera arrives before the click
  await act.look(page.getByText("Random split"), { zoom: 1.9 });     // then goes to what the click showed
  await act.click(tab("Results"));
  await act.look([page.getByText("41.5%"), page.getByText("17.4%")], { label: "the two rates" }); // a region
}
```

| Call | Does | Camera |
|---|---|---|
| `act.goto(path)` | Opens `capture.base + path` and waits for the network to settle | The time is cut |
| `act.click(target, { hold, zoom, at, follow, label })` | Moves the cursor to the target and clicks. `follow: false`: the camera stays where it is, for a click that starts something elsewhere. `hold`: seconds to stay after (default 0.6; keep it short when the next call looks at the result). `at: [0..1, 0..1]`: where in the box to click | Arrives before the click, centred on it |
| `act.type(target, text, { hold, zoom, delay, label })` | Clicks the field and types key by key | Arrives before the first key; a long line plays faster |
| `act.hover(target, { hold, zoom, label })` | Moves the cursor over the target | Goes to it |
| `act.look(target, { hold, zoom, dwell, tight, label })` | Nothing on the page: "look here". `hold`: how long the page needs (default 2 s). `dwell`: a multiple of the level's dwell. `tight: true`: frame the target alone, even when that cuts the card around it | Goes to it and stays for the dwell, keeping the card, table, or row around it whole |
| `act.pan(from, to, { zoom, over, label })` | Nothing on the page: "read across this". Both targets must be in the window | Arrives on `from`, then travels to `to` at one zoom. `over`: seconds the travel takes (default: by the distance, 2 to 7 s) |
| `act.wide({ hold })` | Nothing on the page | Pulls back to the whole page |
| `act.hold(seconds)` | Waits while something plays (an animation, a result arriving) | Stays; the time plays at real speed |
| `act.scroll(dy, { hold })` | Scrolls the page smoothly by `dy` pixels, for content below the window | Stays |
| `act.skip(async () => { … }, label)` | Runs the function | The time is cut: a slow load, a wait for a job |
| `act.mark(name, target)` | Stores the target's box as a named mark | None |

- A `target` is a Playwright locator, a selector string, or an array of them. An array gives the box around all of them.
- `zoom` is a ceiling, not an order. The camera never goes so close that its target is cut, so a wide target (a paragraph, a whole table row) stays near 1.1× whatever `zoom` says. To go closer, target something smaller: the cell, the figure, two words.
- Prefer locators a person would recognise: `page.getByRole("button", { name: "Create" })`, `page.getByText("Payment past due", { exact: true })`. Use `.first()` when a text appears twice, and check which one you got in rehearsal.
- `label` is what `cut.mjs` and the reviewer read: say what the viewer is looking at ("the control group"), not the selector.
- `act.page` is the Playwright page, for reading. Do not click or type through it: that action would not be logged, and the camera would miss it.
- Everything in a shot happens on camera except `goto` and `skip`. Put setup that the viewer should not see inside `act.skip()`.

### Signing in

`shots/_session.mjs` exports `async function run({ page, goto, env })`. `capture.mjs` runs it once, unrecorded, saves the session to `clips/state.json`, and starts every shot signed in. Run `capture.mjs --login` when the session has expired. Delete the file when the product needs no sign-in.

## 3. Rehearse, sketch, record

```bash
node <skill>/scripts/capture.mjs --rehearse           # every shot in plan.json, fast, nothing kept
node <skill>/scripts/capture.mjs --rehearse results   # one shot
node <skill>/scripts/capture.mjs --sketch             # one still per action: clips/<name>/, for the storyboard
node <skill>/scripts/capture.mjs                      # record: clips/<name>/ for each shot
```

- **Rehearse** runs the real actions and prints `ok` or `MISSING` for each target. Fix every `MISSING` before you go on: read the page again, correct the locator, rehearse again.
- **Sketch** runs the same actions without waiting, keeps a still of the page after each one, and counts the time a recording would take. `cut.mjs` and `storyboard.mjs` work from it, so the storyboard shows the real pages under the real camera framing before anything is recorded. A sketch shows where the camera goes, not how the product moves: an animation, a result that arrives, and a slow page are only in the recording.
- **Record** after the storyboard is approved. It keeps a shot only when every target resolved, and writes frames at viewport × scale pixels (2880×1620 by default), about 20 a second, with `clip.json`, the log. `cut.mjs`, `check.mjs`, and `build.mjs` say when a shot is still a sketch.
- A shot that passes rehearsal can still frame the wrong thing (a `.first()` that matched a hidden twin). The storyboard frames and the contact sheets show it: the camera sits beside what you meant.
- Record a changed shot alone: `capture.mjs <name>`. `check.mjs` warns when a shot script is newer than its clip.
- In a script-led job there is no `plan.json`: the product's address is in `screens.json` (`references/screen-capture.md`), and you name the shots: `capture.mjs results --sketch`.

## Pitfalls

| What happens | Why | Fix |
|---|---|---|
| The camera sits on the button, and the result is off screen | The click is a camera stop; the result is not | Add `act.look()` at what changed, or give the click a small `zoom` |
| The viewer cannot tell where they are | The camera was close from the start, or went close too soon | Shots open on the whole page by default: do not set `"open": "close"`. For a wide page, add an `act.pan()` across it before the first close look |
| A close look cuts the number or the heading next to its target | The card around the target is too large to keep whole at that zoom, or is not drawn as a card | Look at the region you mean, as an array: `[heading, lastRow]`. Check the storyboard frame: nothing the viewer must read is cut by the frame edge |
| A look frames one word tightly | The target is the text node's element | Look at a region: `[heading, lastRow]`, or the card's container |
| The page state differs between rehearsal and recording | Rehearsal does not wait where recording does | Wait for the element that proves the state (`act.look()` waits up to 15 s when recording, 5 s in a rehearsal or a sketch). After a click that re-renders a list, wait inside `act.skip()` for the row you want, not for time |
| Content changes on its own (a ticker, a replay) | The shot assumed a still page | Look at an element that is always there, and `act.hold()` while it plays |
| A hover effect or focus ring is left on screen | The cursor or keyboard focus stayed on a control | Move on: the next `click` or `hover` takes the cursor away. For a ring on a tab you clicked last, drop the focus unseen: `await act.skip(() => page.evaluate(() => document.activeElement?.blur()))` |
| A look frames an empty area | The target is text for screen readers: in the page, but not drawn | Look at the visible element that shows the same thing |
| A loading state shows after a click (a skeleton, a spinner), in the recording or in a storyboard frame | The page went on loading after the network went quiet. `act.click()` cuts the wait for the network by itself, not what comes after | Wait for the loaded content inside `act.skip()`: `await act.skip(() => page.getByText("…").waitFor())` |
| The first frames show a half-loaded page | The page keeps loading after the network settles | Wait inside `act.skip()` for the element that marks it ready |
| Frames are soft when the camera is close | The recording was made at 1× | Keep `capture.scale` at 2; do not record through a context with `deviceScaleFactor` |
