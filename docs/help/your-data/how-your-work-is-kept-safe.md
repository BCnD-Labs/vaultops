---
title: How your work is kept safe
summary: How VaultOps saves, what happens when a file changes elsewhere or a save fails, and what happens after a crash.
section: your-data
last_reviewed: 2026-12-01
related:
  - editor/writing-and-saving.md
  - your-data/trash-and-recovery.md
  - version-control/how-history-works.md
sources:
  - src/editor/SaveStatus.tsx
  - src/editor/quit.ts
  - src/app/App.tsx
  - src/debug/CrashReport.tsx
  - src-tauri/src/app_files.rs
---

# How your work is kept safe

VaultOps follows one rule: never lose or silently overwrite what you wrote.

## Saving

- Notes save themselves a moment after you stop typing, when you switch away,
  when the window loses focus, and when you quit. `⌘S` saves all open notes at once.
- Every save writes a new copy of the file and then swaps it in, all at once. A
  crash in the middle of a save can't leave a half-written note.
- Before saving, VaultOps checks the file is still the one it read. If something
  else changed it, nothing is overwritten (see below).

## When a file changed somewhere else

If another app, Finder or a sync tool changes a note you have open:

- with no unsaved edits, the note reloads;
- with unsaved edits, your edits are kept and you choose: **Load the disk
  version**, **Save mine as a copy**, or **Keep editing**.

Canvases work the same way: if a canvas file changed on disk, your unsaved
changes are kept instead of being written over it.

## When a save fails

If the disk refuses a save, the note shows **Not saved: …** with **Retry**, and
your text stays in the app.

If you quit while a note couldn't be saved, VaultOps doesn't close the first
time and shows the problem. Quit again and it closes, keeping a copy of the
unsaved text (with each note's title and properties) in a file called
`unsaved-recovery.txt` in the app's settings folder
(`~/Library/Application Support/com.bcndlabs.vaultops/`). Earlier copies in
that file are kept.

## After a crash

If VaultOps closed unexpectedly, the next start shows **VaultOps closed
unexpectedly last time**, with the last lines of its log and a box to say what
you were doing. You can copy the report, or save it as `crash-report.txt` in the
app's settings folder. Nothing is sent anywhere.

## Nothing is erased

- Deleting moves things to the [Trash](trash-and-recovery.md).
- Removing from the Trash, discarding a change, replacing a template or setting
  aside a file during a merge all move the old version to the recovery folder,
  `.vaultops/recovery/`.
- Moving a block between notes is undone only when both files are exactly as
  VaultOps expects. If not, the block is left where it is (possibly in both
  places) and you're told to check, rather than risking a newer edit.

## Read-only notes

A note that VaultOps can't safely change opens **read-only**: it was written by a
newer version, part of it can't be read, or it shares its identity with another
file. You can read and copy from it, but VaultOps never rewrites it. See
[Vault health](vault-health.md).

## History

Turn on [history](../version-control/turn-on-history.md) for the strongest
protection: every save point keeps a full copy of your vault you can go back to.

## Related

- [Writing and saving](../editor/writing-and-saving.md)
- [Trash and recovery](trash-and-recovery.md)
- [Vault health](vault-health.md)
