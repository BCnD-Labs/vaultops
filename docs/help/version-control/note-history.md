---
title: A note's history
summary: See every save point that changed a note, view the note as it was, compare word by word, restore it, or copy one block back.
section: version-control
last_reviewed: 2026-12-01
related:
  - version-control/history-screen.md
  - version-control/block-changes.md
sources:
  - src/app/NoteHistoryPanel.tsx
  - src/app/NoteDiffView.tsx
  - src/core/history/restore.ts
  - src/core/history/diff.ts
---

# A note's history

The right sidebar's **History** tab (Git words: **Log**) shows the history of the
open note.

## See older versions

1. Open the note and the **History** tab.
2. The list shows every save point that changed this note, newest first. If the
   note was renamed, older entries say "was *old name*"; they still open.
3. Click one to see the note **as it was then**, read-only. A line above it says
   when, and what changed since (for example "Since then: 2 blocks added, Status
   changed"), or **Same as now**.

## Compare word by word

Switch from **This version** to **Changes since then** (Git words: **Diff since
then**). It shows the differences between that version and the note now, like
tracked changes in a word processor:

- added words underlined in green, removed words struck through in red;
- new paragraphs in green, deleted ones struck through;
- title, property and tag changes listed at the top ("Status: ~~Draft~~ → Done");
- a paragraph turned into a heading, or moved, noted as such.

<!-- TODO(screenshot): images/version-control/note-history-changes.png
     The History tab with "Changes since then" showing green and red words. -->

## Restore this version

Click **Restore this version**. The note goes back to how it was then: title,
properties and text. It stays the same note, so links to it keep working.

## Copy a block back

Under **Copy a block back**, pick one paragraph (or a block with what's inside
it) from the old version. It goes back into the note next to where it used to
be. If that paragraph still exists in a newer form, the old one is added right
after it, so you can compare and tidy up by hand.

## Nothing is lost

1. Open notes are saved to disk first.
2. If the note has changes since its last save point, a save point ("Before
   restoring …") is made first, so the text being replaced stays in history.
3. The change is written and the open note reloads.

A restore is left as an unsaved change, so you can look at it and make the save
point yourself. You can always restore again.

## Limits and known issues

- "Since then" compares with the note as saved on disk. Edits still being typed
  show once they're saved, a second or two later.
- **Copy a block back** lists top-level blocks with text.
- If history is off, or no save point includes the note yet, the tab says so.

## Related

- [History screen](history-screen.md)
- [Save or discard one block](block-changes.md)
