# README Visuals

A visual belongs in a README when it answers one of the visitor's questions faster than text can. Everything else is decoration, and decoration pushes the answers down the page.

## What a Visual May Answer

| Question | Visual |
|----------|--------|
| What does it look like? | Screenshot of the main screen |
| What do I get? | Sample of the output: a rendered page, a report, a generated file |
| What happens when I run it? | Terminal screenshot or a short recording |
| How do the parts fit? | One simple diagram |
| How much better is it? | One chart with a caption |

If you cannot name the question an image answers, leave the image out.

## How Many

- **One hero** on the first screen.
- **Up to four more** below it, each inside the section it supports.
- **One per feature** only when the project's output is visual, such as a terminal formatter, a drawing tool, or a user-interface library. In that case each image replaces a paragraph.

Most READMEs of widely used projects carry one to three images besides badges and logos. More images mean a longer page, slower loading, and more to keep current.

## Choosing the Form

| Form | Use for | Avoid when |
|------|---------|------------|
| Code block with real output | Command-line tools, libraries, APIs | The appeal is how it looks, such as color or layout |
| Screenshot | Applications, dashboards, styled terminal output | The screen is mostly empty or holds private data |
| Short recording (GIF or video) | An interaction that a still cannot show: fuzzy search, drag and drop, live update | A still image tells the same story |
| Diagram | A platform with several parts, a flow with three or more steps | The diagram would show internals. Those belong in the technical overview |
| Chart | A measured comparison | The method is not published |
| Logo or banner | A project that already has a brand | You would have to invent one |

Prefer the text form when both work. Text can be copied, searched, and read aloud, and it never goes stale silently.

## Making Each Kind

Capture from the real project while it runs. Use whatever screenshot, browser, or recording tool is available in the session.

**Screenshot**

- Fill the screen with realistic sample data. Use no real names, emails, keys, or customer data.
- Show the state that proves the value: the finished result, not an empty first screen.
- Set the window to 1280 to 1600 pixels wide. Crop to the subject. Hide browser chrome, bookmarks, and unrelated tabs.
- Use the light theme unless the project is known for its dark one.

**Terminal**

- Run the command for real. Show the command and its output together.
- Run it from a neutral folder, or replace machine-specific paths and names in the text afterwards. Change nothing else.
- Use a clean prompt, a readable font size, and a window about 80 to 100 columns wide.
- If color and layout do not matter, use a fenced code block instead of an image.

**Recording**

- Show one interaction. Keep it under 10 seconds.
- Keep a GIF under 5 MB. For anything longer, link to a video instead.
- Start and end on a frame that makes sense as a still, because many readers see only the first frame.

**Diagram**

- Show the parts the user deals with, and what flows between them. Five boxes or fewer.
- Label every box and every arrow.
- Mermaid renders on GitHub. It does not render on most package registries. If the README is published to a registry, export the diagram to SVG or PNG.

**Chart**

- Compare like with like, on a named workload.
- Put the workload in the caption, and link to the method.
- Use measured numbers from this project. Never copy numbers from another source without a link.

## Placing and Marking Up

- Put the hero directly under the one-line description, before the pitch or directly after it.
- Give every image alt text that says what it shows: `![The dashboard with one week of visits charted by day](docs/images/dashboard.png)`.
- Add a one-line caption in italics when the image needs context: what was run, which screen, which data.
- Cap the display width so a large image does not fill the page: `<img src="docs/images/dashboard.png" alt="…" width="720">`.
- When the project has light and dark versions of an image, serve each to the matching theme:

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/hero-dark.png">
  <img src="docs/images/hero-light.png" alt="…" width="720">
</picture>
```

## Storing

- Follow the repository's existing convention. With none, use `docs/images/`.
- Name files for what they show: `dashboard.png`, `quick-start-output.png`.
- Keep a still image under 500 KB. Use PNG for screens and terminals, SVG for diagrams and charts, WebP for photos.
- Use relative paths inside the repository.
- If the README is also published to a package registry, check how that registry resolves image paths. Some do not resolve relative paths at all. Use absolute URLs to the default branch in that case, and check the registry page after publishing.

## Never

- Never invent a screenshot, mock up a screen the project does not have, or generate an image of the user interface.
- Never show output the project did not produce.
- Never add a stock illustration, a generated banner, or art that only decorates.
- Never put text in an image when the text could be text.
- Never link an image file that does not exist.
- Never show secrets, tokens, real customer data, or personal details.

## When You Cannot Capture

Sometimes the project cannot be run in the session, or no capture tool is available.

1. Use a text hero: a real example and its real output, taken from the tests, the examples folder, or a command you ran.
2. Leave no placeholder image and no broken link in the README.
3. In the completion report, list each image that would help. For each one give the screen or command, the state to show, the sample data, and where it goes in the README.

## Keeping Visuals Current

An out-of-date screenshot tells the visitor that the project is neglected.

- Prefer visuals that age slowly: output samples and diagrams of stable parts.
- Record in the completion report how each image was made, so that someone can remake it.
- When updating a README, open every image and compare it with the current project. Replace or remove any that no longer match.
