---
title: Canvases
summary: Make a canvas, add sticky notes, shapes, labels and notes, connect them, and move blocks between notes and canvases.
section: canvas
last_reviewed: 2026-12-01
related:
  - canvas/frames-and-presenting.md
  - editor/working-with-blocks.md
  - organising/tabs-and-workspaces.md
sources:
  - src/app/CanvasPane.tsx
  - src/app/CanvasSelectionBar.tsx
  - src/app/CanvasStylePanel.tsx
  - src/app/CanvasCard.tsx
  - src/app/CanvasEmbed.tsx
  - src/app/CanvasTemplateDialog.tsx
  - src/components/ui/canvas.tsx
  - src/core/notes/canvas-templates.ts
---

# Canvases

A canvas is a board where you arrange things freely. It lives in your vault
like a note, appears in the note tree with its own icon, and can be renamed,
moved, pinned and linked like one.

<!-- TODO(screenshot): images/canvas/canvases-overview.png
     A canvas with an embedded note, two sticky notes, a shape and an arrow. -->

## Make a canvas

- Click **New canvas** at the top of the left sidebar, or right-click a folder
  and choose **New canvas here**.
- To start from a layout, choose **New canvas from template…** in the
  [command bar](../getting-started/command-bar.md), **New canvas from template
  here** on a folder, or **Create a canvas from a template** in an empty tab.
  Pick one of:
  - **Mind map**: a "Main idea" oval with five branches.
  - **Flowchart**: Start, a decision with Yes and No paths, two steps and End.
  - **Timeline**: a line with five milestones and date labels.
  - **Board**: three frames, To do, Doing and Done.

Everything in a template is ordinary canvas items you can change or delete.
Type the canvas's name in the box at the top (**Canvas name**).

## Add items

Click **Add** in the canvas controls and choose **Sticky note**, a **Shape**
(**Rectangle**, **Rounded box**, **Ellipse** or **Diamond**), a **Label**, or
**Embed a note…**. Or right-click an empty spot and choose **Add sticky note
here**, **Add rectangle here**, **Add ellipse here** or **Add label here**.

Click a sticky note, shape or label to type in it.

## Bring blocks from notes

Drag any block from a note onto the canvas by its handle (see
[Working with blocks](../editor/working-with-blocks.md)). It becomes a card on
the canvas and leaves the note. Hold `⌥` while dropping to copy instead.

To send a card back, drag it into a note, or use its **Card actions** menu:
**Move to open note** (to the end of the note open beside the canvas),
**Move to…**, or **Send to…**.

One `⌘Z` undoes a move in both places.

## Embed a note

**Embed a note…** shows a whole note on the canvas, live: it updates as the
note changes, even while you type in it somewhere else.

- **Type into it:** double-click the embed (or select it and press `Enter`).
  If the same note is open in a pane, that pane shows a read-only copy while you
  type on the canvas. Press `Esc` to stop.
- **Drop blocks into it:** drag a block over an embedded note and a line shows
  where it will land in that note.

## Connect items

Point at an item to see small dots on its sides. Drag from a dot to another item
to draw an arrow between them. When an item is deleted or moved to a note, its
arrows go with it.

## Arrange and style

Select one or more items. A bar appears with:

- **Align** (left, centres, right, top, middles, bottom) and **Distribute**
  (horizontally, vertically) for several items.
- **Change the stacking order**: **Bring forward**, **Bring to front**,
  **Send backward**, **Send to back**.
- **Change how it looks**: **Color**, **Shape** and **Text size** (**Small**,
  **Medium**, **Large**).
- **Frame selection** (`⌘⇧G`): see [Frames and presenting](frames-and-presenting.md).
- **Delete**, which asks you to confirm.

## Move around

- **Zoom in**, **Zoom out** and **Zoom to fit** are in the canvas controls.
- **Undo** and **Redo** are there too, and `⌘Z` / `⌘⇧Z` work.
- **Snap to grid** and **Snap to objects** make items line up as you move or
  resize them. The same choice is in **Settings → Canvas → Snap**.
- The lock button (**Lock canvas: drag cards out to the note**) stops items
  from moving on the canvas, so you can drag cards out into a note without
  nudging the layout. Click it again to unlock.

## Limits and known issues

- A canvas can only hold canvas items and note blocks; sticky notes, shapes,
  labels, frames and arrows can't be moved into a note.
- On a canvas card, a picture shows as the word "image", and a form shows a
  short note saying forms work in a note's own page.
- Code cards show the first 100 lines of a long code block.
- A canvas made by a newer version with a block this version doesn't know shows
  a notice and isn't changed.
- Turning **Canvas** off in **Settings → Features** hides the ways to create a
  canvas. Canvases you already have still open.

## Related

- [Frames and presenting](frames-and-presenting.md)
- [Working with blocks](../editor/working-with-blocks.md)
- [Tabs, split view and workspaces](../organising/tabs-and-workspaces.md)
