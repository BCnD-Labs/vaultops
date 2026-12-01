---
title: Frames and presenting
summary: Group canvas items into titled frames, present them like slides, and show a frame live inside a note.
section: canvas
last_reviewed: 2026-12-01
related:
  - canvas/canvases.md
  - editor/slash-menu.md
sources:
  - src/app/CanvasSelectionBar.tsx
  - src/app/CanvasItem.tsx
  - src/app/CanvasPresentation.tsx
  - src/core/notes/canvas-present.ts
  - src/app/NoteCanvasFrame.tsx
---

# Frames and presenting

A **frame** is a tinted area on a canvas with a title. Items inside it move with
it. Frames can be presented one by one like slides, and shown live inside a note.

## Make a frame

1. On a canvas, select the items you want in the frame.
2. Click **Frame selection** in the selection bar, or press `⌘⇧G`.
3. Type a title on the frame's top edge.

- Drag an item into a frame and it joins; drag it out and it leaves.
- Moving a frame moves everything in it.
- Frames can sit inside other frames. An item belongs to the innermost one.
- Give a frame a colour with **Change how it looks**, and a **Slide number** in
  the selection bar.

## Present a canvas

1. Open the canvas and click **Present** in the canvas controls, or press `⌘⇧P`.
2. Each frame zooms to fill the window, with a small counter.
3. Go forward with `→`, `↓`, `Space` or a click. Go back with `←`, `↑` or `⇧Space`.
4. Press `Esc` or **Close** to stop. You're back exactly where you were, with the
   same selection.

Frames with a slide number come first, in that order, then the others from left
to right and top to bottom. Presenting never changes the canvas. A canvas with
no frames says "There are no frames to present yet."

With **Reduce motion** on (in VaultOps or in macOS), frames change instantly
instead of zooming.

## Show a frame in a note

1. In a note, type `/Frame` (or choose **Frame** in the slash menu).
2. **Choose a canvas**, then **Choose a frame**.

The frame appears in the note as a small live picture of that part of the
canvas. You can edit the text of sticky notes, shapes, labels and plain text
cards right there; the change is saved to the canvas, so the canvas and every
note showing that frame stay the same.

The note keeps only a pointer to the frame, never a copy. If the canvas or frame
is deleted, the note shows **Frame unavailable** and keeps the pointer.

## Limits and known issues

- Items can't be added to or deleted from a frame inside a note; do that on the canvas.
- Cards with formatting or nested blocks show in a note's frame but can't be
  edited there.
- Arrows in a note's frame are drawn as straight lines.

## Related

- [Canvases](canvases.md)
- [Slash menu](../editor/slash-menu.md)
