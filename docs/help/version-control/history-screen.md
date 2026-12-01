---
title: History screen
summary: See every save point as a list or a graph with branch lanes, restore the whole vault to a save point, or undo one save point.
section: version-control
last_reviewed: 2026-12-01
related:
  - version-control/note-history.md
  - version-control/branches.md
  - version-control/save-points.md
sources:
  - src/app/HistoryScreen.tsx
  - src/app/HistoryGraph.tsx
  - src/app/SavePointActions.tsx
  - src/core/history/graph.ts
  - src/core/history/restore-vault.ts
---

# History screen

The History screen (Git words: **Log**) lists the save points of the whole vault.

## Open it

- Choose **Open History** (Git words: **Open Log**) in the
  [command bar](../getting-started/command-bar.md), or
- click **View history** in the Save point box.

**Back to notes** returns to your tabs.

## What it shows

- At the top: the unsaved changes ("Unsaved changes (3 files)"), the number of
  save points, and the [branch menu](branches.md).
- Then every save point on the current branch, newest first: its description,
  date and time, who made it, and how many files it changed. A longer
  description shows underneath.
- 50 at a time. Click **Load older save points** for more.

If history is off, the screen says so and links to Settings to turn it on.

## List or graph

Switch between **List** and **Graph**. The graph shows save points from every
branch, with coloured lanes where a branch splits off and joins back, branch
names as small labels, and the save point you're on underlined. VaultOps
remembers your choice.

<!-- TODO(screenshot): images/version-control/history-screen-graph.png
     The History screen in Graph view with two branches and a merge. -->

## Restore the vault to a save point

1. Click the **⋯** beside a save point.
2. Choose **Restore vault to this save point…**.
3. Read the confirmation. Tick **Also move notes created after it to the trash**
   if you want newer notes out of the way (off by default: they stay where they are).
4. Confirm.

Every note that existed then goes back to how it was. Before anything changes,
open notes are saved and anything unsaved goes into a save point ("Before
restoring the vault"), so your current state stays in history. The restore ends
with its own save point, so it can be undone too.

Restoring puts back notes, not app settings: VaultOps's own files created since
(inside `.vaultops`) stay.

## Undo a save point

1. Click the **⋯** beside a save point.
2. Choose **Undo this save point** (Git words: **Revert commit**).

This reverses just that save point's changes, with a new save point. If later
save points changed the same notes, nothing is changed and VaultOps says so;
restore those notes from their [History tab](note-history.md) instead.

## Limits and known issues

- A merge and the very first save point can't be undone on their own; the
  button is greyed out for them.
- Newer notes are only ever moved to the trash, never erased.

## Related

- [A note's history](note-history.md)
- [Branches](branches.md)
- [Save points](save-points.md)
