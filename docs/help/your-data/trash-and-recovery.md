---
title: Trash and recovery
summary: Delete notes and folders to the Trash, restore them, and find anything removed for good in the recovery folder.
section: your-data
last_reviewed: 2026-12-01
related:
  - organising/notes-and-folders.md
  - your-data/where-your-notes-live.md
  - version-control/history-screen.md
sources:
  - src/app/TrashScreen.tsx
  - src/core/notes/trash.ts
  - src/app/App.tsx
---

# Trash and recovery

## Move something to the Trash

Right-click a note, canvas or folder in the sidebar and choose **Move to
trash**, or use **Note actions** (⋯) → **Move to trash** on an open note.
There's no question first, because nothing is erased: the message that appears
has **Undo**.

A folder goes to the Trash with everything in it. Each note inside can later be
restored on its own, to its original place.

## Open the Trash

- In the vault menu at the bottom of the left sidebar, choose **Trash**, or
- choose **Open Trash** in the [command bar](../getting-started/command-bar.md).

The Trash lists each note with when it was trashed. Switch between **Cards**
and **List** layouts at the top. **Back to notes** returns to your tabs.

<!-- TODO(screenshot): images/your-data/trash.png
     The Trash screen in list layout with two notes. -->

## Restore a note

Click **Restore** beside it. It goes back to where it was. If its folder no
longer exists, it's put in the vault root, and the message says so.

## Remove a note from the Trash

1. Click **Remove from trash**.
2. Confirm with **Remove from trash** again.

The note leaves the Trash, but it isn't erased: it's moved to the recovery
folder, `.vaultops/recovery/`, where the app doesn't show it.

## The recovery folder

`.vaultops/recovery/` is VaultOps's last resort. A new, dated folder is made
inside it each time something is set aside, keeping the original folder layout.
Things end up there when you:

- remove a note from the Trash;
- [discard a change](../version-control/changes-panel.md) (your version is kept);
- delete or replace a template, or remove a resource card;
- remove a resource field's values, or delete a resource type;
- merge a branch with a file that couldn't be combined;
- open a vault that had an old leftover `pending` folder.

The files are ordinary notes. To get one back, copy it out of the recovery
folder into your vault in Finder (press `⌘⇧.` in Finder to see hidden folders).

The recovery folder is never included in [history](../version-control/how-history-works.md),
and VaultOps never empties it. Delete things from it yourself in Finder if you
need the space.

## Limits and known issues

- There's no screen for the recovery folder yet; use Finder.
- With [history](../version-control/turn-on-history.md) on, the Trash is part of
  history, so restoring the vault to a save point can bring back notes trashed since.

## Related

- [Notes and folders](../organising/notes-and-folders.md)
- [Where your notes live](where-your-notes-live.md)
- [History screen](../version-control/history-screen.md)
