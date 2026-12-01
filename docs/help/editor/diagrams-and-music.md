---
title: Diagrams and music
summary: Draw Mermaid diagrams, guitar tab and sheet music from plain text in a note.
section: editor
last_reviewed: 2026-12-01
related:
  - editor/code-math-and-plots.md
  - editor/slash-menu.md
sources:
  - src/editor/mermaid-block.ts
  - src/editor/tab-block.ts
  - src/editor/abc-block.ts
  - src/core/music/tab.ts
  - src/editor/slash-items.ts
---

# Diagrams and music

Three blocks turn plain text into a drawing: **Mermaid diagrams**, **guitar
tab** and **sheet music**. The text is what's saved in your note; the drawing is
made from it each time. Each one shows the text on the left and the drawing on
the right (stacked in a narrow pane).

## Diagrams

Mermaid is a simple text language for diagrams.

1. In the [slash menu](slash-menu.md), under **Visual**, pick a starter:
   **Flowchart**, **Sequence diagram**, **Mind map**, **Timeline**,
   **Gantt chart** or **Pie chart**.
2. A small working example appears, with your cursor in the text.
3. Change the text. The diagram redraws a moment after you stop typing.

- **Diagram only** hides the text; **Show text** brings it back. This choice is
  only for your view and doesn't change the note.
- If the text has a mistake, the last good diagram stays (dimmed) with one plain
  line under it, such as "Line 2: the diagram ends too soon".
- Diagrams use your theme's colours and follow light and dark mode.

Turn diagrams off in **Settings → Features → Diagrams**.

## Guitar tab

1. Insert **Guitar tab** from the slash menu (under **Media**).
2. Type or paste tab the usual way, one line per string, for example
   `e|---0---|`.

The tab is drawn as a real tab staff beside the text: string lines, fret
numbers on the strings, bar lines, and chord names or labels (like `[Intro]`)
from the line above a staff. Long riffs wrap to fit the page. Bass (4 strings)
and 7- or 8-string guitars work too.

Playing techniques are drawn as well:

| Write | Drawn as |
| --- | --- |
| `h`, `p` (5h7, 7p5) | Hammer-on and pull-off arcs marked H and P |
| `/`, `\` (5/7) | Slides |
| `b` (7b9, or 7b) | Bend arrows marked "½" or "full" (no target fret means full) |
| `r` | A release arrow |
| `~` | Vibrato, a wavy line |

**Tab only** hides the text. Lines the block doesn't understand stay in your
text with a quiet note.

## Sheet music

1. Insert **Sheet music** from the slash menu (under **Media**).
2. Write music in ABC notation, a simple text format for tunes. The block starts
   with a short example tune.

The music is drawn as a score beside the text.

- **Show guitar tab** adds a tab line under the staff; **Hide guitar tab** removes it.
- **Music only** hides the text.
- Mistakes are explained in plain words under a faded copy of the last good drawing.

These two choices are remembered for each block on this Mac and don't change the note.

Turn guitar tab and sheet music off together in **Settings → Features → Music**.

## Limits and known issues

- These blocks show a fixed label ("Mermaid diagram", "Guitar tab", "Sheet
  music") instead of the code language menu, so they can't be switched into
  each other or into ordinary code.
- Sheet music can't be played; VaultOps never downloads sounds.
- In a read-only note, only the drawing is shown.

## Related

- [Code, math and function plots](code-math-and-plots.md)
- [Slash menu](slash-menu.md)
