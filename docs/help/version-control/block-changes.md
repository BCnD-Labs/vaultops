---
title: Save or discard one block
summary: Review the change to a single block word by word, then make a save point of just that block or put it back the way it was.
section: version-control
last_reviewed: 2026-12-01
related:
  - version-control/change-bars.md
  - version-control/changes-panel.md
  - version-control/note-history.md
  - editor/working-with-blocks.md
sources:
  - src/editor/BlockHistory.tsx
  - src/editor/NoteEditor.tsx
  - src/core/history/block-version.ts
  - src/core/history/words.ts
---

# Save or discard one block

Sometimes only part of a note is ready. You can review, save or discard the
change to one block (a paragraph, a list, a callout and everything inside it)
without touching the rest of the note.

This needs [history](turn-on-history.md) to be on.

## Review a block's change

1. Point at the block and click its handle (⋮⋮).
2. Under **History** (Git words: **Log**), choose **Review change**.
3. A panel shows the block's change since the last save point, word by word:
   added words underlined in green, removed words struck through in red.
4. Use **Previous changed block** and **Next changed block** to step through the
   other changed blocks in the note.

## Save just this block

1. In the block's handle menu or the review panel, choose **Save this block…**
   (Git words: **Commit this block…**).
2. Check the description and click **Make save point** (Git words: **Commit**).

The save point holds this block (and any blocks inside it) as it is now. The
rest of the note stays as an unsaved change. The note on disk isn't changed.

## Discard a block's change

1. Choose **Discard change** in the handle menu, or **Discard** in the review panel.
2. Confirm (**Discard block change?**). The block goes back to how it was at the
   last save point.

You can undo a discard in the editor with `⌘Z`.

## When it's refused

| Message | Why |
| --- | --- |
| "There is no save point to compare with." | The note isn't in any save point yet. Make one first. |
| "The note or save point changed. Review the block again." | Something changed while you were reviewing. Open the review again. |
| "Finish or cancel the merge before saving or discarding a block." | A [merge](merging.md) is in progress. |
| Other changes are already chosen in Git | Someone used Git outside VaultOps to choose files for the next save point. Undo that first. |

Sometimes VaultOps asks you to pick the block around the one you chose, when a
change only makes sense as part of a bigger block (for example after a block
was moved into another).

## Other ways to open the review

Click a block's change bar in the margin, or choose **Review change** in its
block history card. See [Change bars and block history](change-bars.md).

## Related

- [Change bars and block history](change-bars.md)
- [Changes panel and change dots](changes-panel.md)
- [A note's history](note-history.md)
- [Working with blocks](../editor/working-with-blocks.md)
