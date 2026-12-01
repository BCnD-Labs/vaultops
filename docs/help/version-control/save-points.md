---
title: Save points
summary: Make a save point of your vault with the Save point button in the status bar.
section: version-control
last_reviewed: 2026-12-01
related:
  - version-control/changes-panel.md
  - version-control/history-screen.md
sources:
  - src/app/SavePointButton.tsx
  - src/core/history/summary.ts
---

# Save points

A save point (Git words: commit) keeps the current version of everything you
changed. Once [history is on](turn-on-history.md), the **Save point** button
(Git words: **Commit**) sits at the right of the status bar, at the bottom of
the editor. A small number on it shows how many files changed since the last one.

## Make a save point

1. Click **Save point** in the status bar.
2. A box opens with a description already filled in, such as "Edited Trip plan
   and Book notes (+2 more)". Keep it, or type your own.
3. Click **Make save point** (Git words: **Commit**), or press `⌘Enter`.

Open notes are saved to disk first, so the save point holds exactly what's on
screen. If a note can't be saved, no save point is made and the box says why.

The box also has **View history**, which opens the
[History screen](history-screen.md).

## Save only some changes

To leave some files out of a save point, use the
[Changes panel](changes-panel.md): untick the files you don't want yet, then
make the save point from there. To save just one block, see
[Save or discard one block](block-changes.md).

## Good to know

- With nothing changed, the button says so and no empty save point is made.
- Edits you make while a save point is being made go into the next one.
- The number refreshes when you come back to the window, after a save, and
  after any history action.
- In a read-only vault the button doesn't appear.

## Related

- [Changes panel and change dots](changes-panel.md)
- [History screen](history-screen.md)
