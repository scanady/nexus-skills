# Screen capture

How to get the product's real screens into the video: open the running product, navigate to each state the script names, and save it as a still with the measured position of every element a callout will point at. Use this whenever the subject is a product or a site you can reach in a browser. A generated picture of a UI is never a substitute for the real screen.

The stills are pictures for an explainer: the engine zooms, spotlights, and moves a drawn cursor over them (`references/engine-api.md` → Product UI helpers). To show the product being used live, with a recorded cursor and real page changes, make a shot-led video (`references/video-types.md`), or play a recorded shot inside a scene (`references/workflow-script.md` → Playing a recorded product shot in a scene).

## Safety

A capture drives a real product with a real session.

- **Ask before any action that creates, changes, sends, or deletes something**, unless the user said the environment is disposable. When they have not said, only read: open pages, switch tabs, filter, hover, type into a field without submitting.
- Credentials go in the job's `.env`, never in a script. `screens/_session.mjs` reads them with `env("NAME")`.
- `screens/.session.json` holds the signed-in session. It stays in `work/`: never copy it to `shared/`, a README, or a report.
- Show only data the user is content to publish. A real customer's name on screen is a disclosure. Ask when you cannot tell demo data from real data, and say "demo data" on screen when a number comes from it.

## 1. Discover

You cannot capture what you have not seen. Open the product in a browser (Playwright, from the job folder) and, for each page the script might show:

- Save the visible text and a screenshot, and read both.
- List the elements the voice will name, with their exact text, and the controls that lead to each state (tabs, buttons, filters).
- Note what must not be in a still: test records, developer tools, banners, anything that names a real person.

Write what you found to the project's `shared/ui-map.md` in the format in `references/project-folder.md`. When the file exists, verify it in the browser before you trust it.

## 2. Write the scripts

`screens.json` in the job folder says where the product is:

```json
{ "base": "http://localhost:3000", "viewport": [1440, 900], "scale": 2, "hide": ["#cookie-banner"] }
```

| Key | Meaning |
|---|---|
| `base` | The address every `act.goto()` path is added to |
| `viewport` | The browser window in CSS pixels. Default 1440×810. Pick the size the product is designed for; a still is cropped by the scene, not stretched |
| `scale` | Pixels per CSS pixel. Keep 2: a still must stay sharp when the camera zooms in |
| `hide` | CSS selectors removed from every page: dev overlays, chat bubbles, cookie banners |

One script per flow: `screens/<name>.mjs`, exporting `async function run(act)`.

```js
// screens/campaign.mjs: a campaign's flow, then its results.
export async function run(act) {
  const { page } = act;
  await act.goto("/campaigns/42");
  await act.still("flow", { marks: { split: page.getByText("Random split"), control: page.getByText("Control group") } });
  await act.click(page.getByRole("tab", { name: "Results" }));
  await act.still("results", { marks: { lift: page.getByText("+24.1 points"), kept: page.getByText("41.5%") } });
}
```

| Call | Does |
|---|---|
| `act.goto(path)` | Opens `base + path` and waits for the network to settle |
| `act.click(target)` | Clicks the element and waits for the page to settle |
| `act.type(target, text)` | Clicks the field and types |
| `act.hover(target)` | Moves the pointer over the element (a menu, a tooltip) |
| `act.scroll(dy)` | Scrolls by `dy` pixels |
| `act.still(id, { marks, keepPointer })` | Saves the visible page to `assets/extra/<id>.png` and each named element's box to `assets/marks.json` under `id` |

- A `target` is a Playwright locator or a selector string. Prefer what a person would recognise: `page.getByRole("button", { name: "Create" })`, `page.getByText("Payment past due", { exact: true })`. Use `.first()` when a text appears twice, and check the proof image to see which one you got.
- A mark is the box of the element's words when it has words, and of the element otherwise. For a whole card or a row, pass an array of targets: the mark is the box around all of them.
- A still is the visible window only, and nothing scrolls while it is measured. Scroll first (`act.scroll(dy)`) so that every marked element is in the window. A mark outside it is reported as `OUTSIDE` and the script fails.
- `id` is the image id the scene uses: `screen("flow", …)` and `ui.mark("split")`.
- `act.page` is the Playwright page, for reading and for waiting on something specific.

### Signing in

`screens/_session.mjs` exports `async function run({ page, goto, env })`: open the sign-in page, fill it from `env("DEMO_USER")` and `env("DEMO_PASSWORD")`, and wait for the signed-in page. `screens.mjs` runs it once, saves the session to `screens/.session.json`, and starts every script signed in. Run `screens.mjs --login` when the session has expired. Leave the file out when the product needs no sign-in.

## 3. Check, capture, prove

```bash
node <skill>/scripts/screens.mjs --check     # run every script, save nothing: each target prints ok or MISSING
node <skill>/scripts/screens.mjs             # capture: assets/extra/<id>.png and assets/marks.json
node <skill>/scripts/screens.mjs campaign    # one script
node <skill>/scripts/marks.mjs proof         # shots/marks-proof-<id>.jpg: each mark drawn on its still
```

- Fix every `MISSING` before you go on: read the page again, correct the locator, run it again. Exit code 5 means a script did not pass.
- Look at every proof image. Each box hugs its element, with no gap and no cut-off. A box on the wrong element means the locator matched a twin: make it more specific.
- Look at every still. Dense screens do not read in a video: plan the scene to zoom to the part the voice names (`screen()` with `focus` and `zoom`).
- Capture again whenever the product changes. A still that no longer matches the product is a wrong fact.
- Publish stills other outputs can use to the project's `shared/screenshots/` and list them in `shared/assets.json` (`references/project-folder.md`).

## Pitfalls

| What happens | Why | Fix |
|---|---|---|
| The still shows a half-loaded page | The page keeps loading after the network settles | Before `act.still()`, wait for the element that marks it ready: `await act.page.getByText("…").waitFor()` |
| A mark is reported as `OUTSIDE` | The element is below or above the window | `act.scroll(dy)` before the still; for elements more than a window apart, take two stills or use a taller `viewport` |
| A mark spans the page width | The target is a container, not the words | Target the text itself, or the card |
| A hover state is in the still, or the tooltip you hovered for is gone | `act.still()` moves the pointer to the corner first | It is the default, and it clears hover states. To keep a tooltip or an open menu: `act.still(id, { keepPointer: true })` |
| The still is soft when the camera is close | It was captured at 1× | Keep `scale` at 2 |
| Dark mode, or the wrong locale | The browser's defaults | Set `"colorScheme": "dark"` in `screens.json`; set the locale in the product |
