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
| Screenshot | Applications, dashboards, styled terminal output | The screen is mostly empty or holds private data. A tall, narrow screen needs the handling in "Fit the Page" |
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
- Show one subject, not the whole window. Pick the part of the screen that answers the reader's question: the result, the chart, the card. Leave out navigation, sidebars, banners, and anything the reader must ignore to find the point.
- Capture small enough to read. A README shows the image at most 720 pixels wide, so a 1400-pixel window shrinks to half size and its text becomes too small to read. Use a window about 900 to 1000 pixels wide for a desktop screen, or a phone-sized viewport for a mobile app. Zoom the page in when its text is small.
- Make the subject fill the frame. Shrink the window or viewport height until no empty band remains. Hide browser chrome, bookmarks, and unrelated tabs.
- Crop on a boundary between elements. Never cut through a card, a chart, or a line of text.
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

## Fit the Page

An image is judged where it renders, not in the file. GitHub shows a README in a column about 830 pixels wide, and a reader's window shows about 600 pixels of it before scrolling. Load `references/rendering.md` for the hosts, the HTML that survives, and how to view the rendered page.

These rules apply to every image, whatever its shape or source.

| Rule | Limit | Why |
|------|-------|-----|
| Fit the box | At most 720 pixels wide and 400 pixels tall as rendered | A larger image fills the first screen by itself and pushes the words off it |
| Stay readable | The smallest text that matters renders at 11 pixels or more | An image the reader cannot read proves nothing |
| One subject | The reader can say what the image shows in one glance | A whole application window makes the reader search for the point |
| Clean edges | The image ends on a boundary between elements | A cut-off card or chart looks like a mistake |
| Centered | Every image narrower than the column is centered, with a set width | A plain Markdown image renders at full size against the left edge |

Work out the rendered size before placing an image:

- Rendered height = displayed width × the image's height ÷ its width.
- Rendered text size = the text's size on screen at capture × displayed width ÷ the capture's width in screen pixels. A 14-pixel label in a 1400-pixel window, shown 720 wide, renders at 7 pixels: unreadable.

When an image breaks a limit, fix the capture first: show less of the screen, use a smaller window, zoom in. Reduce the displayed width only when the text stays readable.

| Image | Markup |
|-------|--------|
| Wider than tall: a region of a desktop screen, terminal, diagram, chart | `<p align="center"><img src="…" alt="…" width="720"></p>`. A shape near 16:9 or 2:1 fits the box at full width |
| Taller than wide: phone screen, narrow panel | A centered row of two or three screens that show different states, each `width="30%"`. Each renders about 250 wide, so capture or crop to at most 1.6 times as tall as wide |
| Taller than wide, and only one screen is worth showing | One centered image, `width="250"` |
| Small: logo, icon | Centered, at its natural size or smaller. Never scale an image above its natural size |

```html
<p align="center">
  <img src="docs/images/deal-a-card.png" alt="A question card dealt for a group of teens" width="30%">
  <img src="docs/images/trivia-round.png" alt="A trivia round with the team's typed answer accepted" width="30%">
  <img src="docs/images/session-end.png" alt="The closing card with Call it a night and Keep going" width="30%">
</p>
```

- Never place an image with plain `![alt](path)` Markdown unless its natural size already fits the box and it is meant to sit at the left.
- Size the screens in a row as a percentage. A row sized in pixels breaks into a tall stack on a phone.
- A row of screens counts as one image toward the limits in "How Many". Give each screen in the row a different state to show.
- Check the first screen with the image in place. The name, the one-line description, the hero, and the start of the pitch fit in the first 600 pixels. When they do not, make the hero shorter, or put the pitch first and the hero directly after it.
- Capture at twice the displayed width when the tool allows, so the image stays sharp on dense screens. Stay under the file-size limit in "Storing".

## Placing and Marking Up

- Put the hero directly under the one-line description, before the pitch or directly after it.
- Give every image alt text that says what it shows.
- Add a one-line caption in italics when the image needs context: what was run, which screen, which data.
- When the project has light and dark versions of an image, serve each to the matching theme:

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/hero-dark.png">
  <img src="docs/images/hero-light.png" alt="The dashboard with one week of visits charted by day" width="720">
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
