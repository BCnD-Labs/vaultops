---
title: Working with blocks
summary: Drag, copy, fold, nest and move blocks, within a note and between notes and canvases.
section: editor
last_reviewed: 2026-12-01
related:
  - editor/send-to.md
  - canvas/canvases.md
  - version-control/block-changes.md
sources:
  - src/editor/NoteEditor.tsx
  - src/editor/block-drag.ts
  - src/editor/folding.ts
  - src/editor/list-nesting.ts
  - src/editor/move-out.ts
  - src/core/settings/shortcuts.ts
---

# Working with blocks

Every paragraph, heading, list item, table or diagram in a note is a **block**.
Point at a block and a handle (⋮⋮) appears to its left. Use it to drag the
block, or click it for the block's menu.

<!-- TODO(screenshot): images/editor/working-with-blocks-handle-menu.png
     The block handle menu open, showing Send to…, Turn into flashcard and the History group. -->

## Move a block

1. Point at the block and grab its handle.
2. Drag it up or down. A line shows where it will land.
3. Let go.

Moving a block always takes everything inside it (for example the items of a
list, or the body of a dropdown).

## Move a block to another note or a canvas

You can drag a block out of one note and drop it into another note, onto a
canvas, or into a note shown on a canvas.

1. Open the two places side by side (see
   [split view](../organising/tabs-and-workspaces.md)), or keep the target in
   another tab.
2. Drag the block by its handle.
   - **Over a tab:** hold it there for about half a second and that tab opens,
     so you can drop into it.
   - **Near the top or bottom edge:** the note scrolls.
3. Drop it. The block leaves the first place and appears in the second.

Press `⌘Z` once to undo the move in both places at once, or use **Undo** in the
message that appears. If you typed in either place since the move, `⌘Z` undoes
that typing first. If one of the two places changed in a way that makes undo
unsafe, VaultOps says so instead of overwriting your newer edits.

## Copy instead of move

Hold `⌥` (Option) while you drop. The original stays where it was, and the copy
is a new, separate block. This works note to note, note to canvas and canvas to note.

## The block menu

Click a block's handle (**Block actions**) to open its menu:

- **Send to…**: move the block somewhere else without dragging. See [Send to](send-to.md).
- **Turn into flashcard**: mark the block as a flashcard for
  [Review](../planner-and-journal/review-and-flashcards.md).
- **History** group (only when [history](../version-control/turn-on-history.md)
  is on): **Review change**, **Save this block…** and **Discard change**. See
  [Save or discard one block](../version-control/block-changes.md).

## Fold a heading or a list item

Point at a heading and click its arrow (**Fold**) to hide everything under it,
up to the next heading of the same or a higher level. A list item with items
nested under it has the same arrow, which hides the nested items. A folded
block shows an ellipsis; click the arrow again (**Unfold**) to show it.
Folding is only for your view; it isn't saved in the note.

For a section that should stay folded, use a **Toggle heading** or a
**Dropdown** instead (see [text blocks](text-blocks.md#dropdowns)).

## Nest and move list items

| Keys | What they do |
| --- | --- |
| `Tab` | Nest a list item under the one above. |
| `⇧Tab` | Move a list item out one level. |
| `⌘⇧↑` / `⌘⇧↓` | Move a list item up or down. |
| `⌘⌥←` | Move a block out of the block it's in (for example out of a callout). |

## Limits and known issues

- A single list item can't be dragged or sent to another note on its own; move
  the whole list, or move the item out of the list first.
- A move inside the same file is an ordinary edit, with ordinary undo.
- Moves between files are remembered for undo up to the last 20.
- Columns and database blocks can only sit at the top level of a note, not
  inside another block.

## Related

- [Send to](send-to.md)
- [Canvases](../canvas/canvases.md)
- [Save or discard one block](../version-control/block-changes.md)
