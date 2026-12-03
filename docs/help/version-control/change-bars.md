---
title: Change bars and block history
summary: See which blocks changed since the last save point as you type, who last changed a block and when, and restore a block in one step.
section: version-control
last_reviewed: 2026-12-02
related:
  - version-control/block-changes.md
  - version-control/note-history.md
  - version-control/changes-panel.md
sources:
  - src/editor/EditorBlockHistory.tsx
  - src/editor/NoteEditor.tsx
  - src/app/NoteTools.tsx
  - src/editor/BlockHistoryCard.tsx
  - src/editor/useBlockBlame.ts
  - src/editor/restore-history-block.ts
  - src/core/history/blame.ts
  - src/core/history/words.ts
---

# Change bars and block history

Once [history](turn-on-history.md) is on, the note editor can show your
changes block by block, as you type, and tell you where each block came from.

Both are off to start with, so the note stays clear. Switch them on in the
note tools' **History** tab (the switches at the top), or in **Settings →
Editor → Change history**:

- **Change markers**: the bars in the margin, below.
- **Who changed a block, on click** (Settings: **Show who changed a block**):
  the line under a block when you click into it.

Whatever these are set to, a block's history is always in its block menu: click
the grip (⋮⋮) beside the block and choose **Last change…**.

<!-- TODO(screenshot): images/version-control/change-bars.png
     A note with two change bars in the margin and the block history card open. -->

## Change bars

With **Change markers** on, a faint bar in the margin marks each block that
changed since the last save point. It gets stronger when you point at it:

| Bar | Means |
| --- | --- |
| **New block** | The block was added. |
| **Edited block** | The block's text or settings changed. |
| **Block deleted here** (or "2 blocks deleted here") | Blocks were removed at this spot. |

- Click a bar to open the block's word-by-word review, where you can save or
  discard just that block. See [Save or discard one block](block-changes.md).
- From the keyboard: with a bar focused, `↓` opens the block's card (below) and
  `Enter` opens the review.

Bars clear as soon as a block's change is in a save point.

## Who last changed a block

With **Who changed a block, on click** on, click into a block and a small line
appears with it: who last changed it, when, and the save point's description. A block that changed since the last
save point says **Not saved yet** (Git words: **Not committed yet**).

Click that line, or choose **Last change…** in the block menu, to open the
block's card (**Block history**; Git words:
**Block log**). It shows the save point's short ID, and offers:

- **Compare with previous**: the words that changed in that save point, with
  removed words struck through and added words underlined.
- **Show in History** (Git words: **Show in Log**): open that save point in the
  note's [History tab](note-history.md).
- **Copy ID**: copy the save point's ID.
- **Restore this block**: put the block back to its last saved content. A deleted
  block comes back where it was. It's one edit, so `⌘Z` undoes it.
- **Review change**: open the word-by-word review.

## Limits and known issues

- VaultOps looks back through the note's last 100 save points to find who changed
  a block. Older changes, and some blocks that arrived through a merge, show
  "History unavailable".
- A block can only be restored when it still fits the note's current layout;
  otherwise VaultOps says so and changes nothing.
- Bars and bylines need history to be on, and aren't shown in read-only notes.

## Related

- [Save or discard one block](block-changes.md)
- [A note's history](note-history.md)
- [Changes panel and change dots](changes-panel.md)
