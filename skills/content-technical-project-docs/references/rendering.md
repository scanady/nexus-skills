# Rendering

A reader never sees the Markdown source. They see the page a host renders from it. Design every document for that page, and look at the page before delivering.

## Know Where Each Document Renders

List the hosts in the workflow's first step. The repository host is always one. Add each package registry or docs site the document is published to.

| Host | Text column | Notes |
|------|-------------|-------|
| GitHub, repository home | About 830 px | The README sits below the file list |
| GitHub, file view | About 1010 px | Every other document, and the README when opened directly |
| GitHub on a phone | About 350 px | Images scale down to fit. Wide tables and long code lines scroll sideways |
| Package registry | Often narrower than GitHub | Many do not render Mermaid, alerts, or relative image paths. Check the registry's own page |
| Docs site | Set by the site's theme | Read its config. It may add a sidebar, a contents list, and its own title from the first heading |

When a document renders on more than one host, write for the narrowest column and the smallest feature set.

## What the Renderer Keeps

GitHub renders Markdown and a small set of HTML. It removes `style` and `class` attributes, scripts, and frames. Layout that depends on CSS does not survive.

| Need | What works on GitHub |
|------|----------------------|
| Set an image's displayed size | `<img src="…" alt="…" width="…">`. Set the width only; the height follows |
| Center a block | `<p align="center">…</p>` |
| Put images in a row | Several `<img>` tags inside one `<p align="center">`, each with a percentage width such as `width="30%"`. Pixel widths make the row stack on a narrow screen |
| Light and dark images | `<picture>` with a `prefers-color-scheme` source |
| Hide optional detail | `<details><summary>…</summary>…</details>`. Leave a blank line before Markdown inside it |
| Call out a note or warning | `> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]`. GitHub only; other hosts show a plain quote |
| Diagram from text | A `mermaid` code block. GitHub only |

A plain `![alt](path)` image renders at its natural size, up to the full column, aligned left. That suits a wide image and nothing else. Size and place every other image with the HTML above.

## Lay Out for the Column

**Images.** Work out each image's rendered size before placing it: displayed width, and displayed width × the image's height ÷ its width. Then follow "Fit the Page" in `references/readme-visuals.md`.

**The first screen.** A reader's window shows about 600 px of the document before scrolling. Add up what the first screen holds. If the hero pushes the pitch out of that space, make the hero shorter or move it below the pitch.

**Tables.** Keep to five columns or fewer, with short cells. A table wider than the column scrolls sideways, and readers miss the hidden columns. Turn a wide table into a list, or split it.

**Code blocks.** Code does not wrap. Keep lines under about 80 characters. Break a long command with line continuations.

**Headings.** One `#` title per document. The host builds its outline and its anchors from the headings, so do not skip levels.

**Paragraphs and lists.** A paragraph of more than about five rendered lines reads as a wall at 830 px. Split it, or make it a list.

## Look at the Rendered Page

Do this for every document, after writing and after each layout change. Reading the source is not a substitute.

1. Render the document the way the host does. For GitHub, any GitHub-flavored renderer works. With the `gh` CLI, send the file to the Markdown API and save the HTML:
   ```bash
   jq -Rs '{text: ., mode: "gfm"}' README.md | gh api --method POST /markdown --input - > rendered.html
   ```
   The output has no page styling. Wrap it in a container as wide as the host's text column, and open it from the repository root so relative image paths resolve.
2. Capture the page at desktop width and at phone width, with whatever browser or screenshot tool the session has.
3. Look at each capture and check:
   - The first screen shows the name, the one-line description, the hero, and at least the start of the pitch.
   - No image is larger than 720 by 400 pixels, and the text inside each image can be read.
   - No image sits small at the left edge with empty space beside it.
   - No image is blurry from being stretched, and none is mostly empty.
   - No table or code block is cut off at the column's edge.
   - Nothing shows as raw markup: stray HTML tags, an unrendered diagram, a broken image icon.
4. Fix what fails and render again.

When no browser or screenshot tool is available, still render to HTML and read it: confirm that every image has a `width`, compute its rendered height, and confirm no raw markup remains. Say in the completion report that the page was not viewed, and name the pages the user should open.
