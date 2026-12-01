---
title: Changes panel and change dots
summary: See everything changed since the last save point, choose what goes into the next one, and discard a change safely.
section: version-control
last_reviewed: 2026-12-01
related:
  - version-control/save-points.md
  - version-control/block-changes.md
  - your-data/trash-and-recovery.md
sources:
  - src/app/ChangesPanel.tsx
  - src/app/change-dots.tsx
  - src/core/history/changes.ts
  - src/core/history/diff.ts
---

# Changes panel and change dots

## Change dots

Once history is on, an orange dot appears in the note tree:

- beside every note changed since the last save point;
- beside every folder that has a changed note inside it, at any depth.

Point at a dot to see what it means. The dots update about two seconds after a
note is saved, when you come back to the window, and right after a save point,
branch switch, merge, restore or undo.

## The Changes tab

Open the right sidebar's **Changes** tab (Git words: **Changes** too) to list
everything changed since the last save point, in three groups:

- **Notes**, each with a one-line summary such as "2 blocks added, Status
  changed", "New note", "Deleted" or "Renamed from …". Click a note to see its
  changes word by word.
- **Files**: attachments such as pictures.
- **App data**: VaultOps's own files in the vault, such as pinned notes and templates.

The panel refreshes whenever the change dots do.

<!-- TODO(screenshot): images/version-control/changes-panel.png
     The Changes tab with three notes, one unticked, and the Save point box below. -->

## Choose what goes into a save point

1. Each file has a tick box (**Include** *file* **in the save point**; Git
   words: **Stage** *file*). Everything is ticked to start with.
2. Untick what you don't want in this save point.
3. At the bottom, check the description, then click **Save point (2 of 3)**
   (the numbers say how many files are ticked).

Open notes are saved to disk first. Unticked files stay as unsaved changes for later.

## Discard a change

1. Click **Discard** beside a file.
2. Confirm. The file goes back to how it was at the last save point.

Your current version isn't lost: it's kept in the vault's recovery folder
(`.vaultops/recovery/`), and the message says where. A new file that you
discard is moved there rather than deleted.

## Limits and known issues

- An attachment that changed (rather than being added) can't be discarded yet;
  the panel shows an error instead of guessing.
- Changes to app data and attachments don't show dots, because they aren't in
  the note tree. They're listed in the Changes tab.

## Related

- [Save points](save-points.md)
- [Save or discard one block](block-changes.md)
- [Trash and recovery](../your-data/trash-and-recovery.md)
