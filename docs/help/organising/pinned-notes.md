---
title: Pinned notes
summary: Keep the notes and canvases you use most at the top of the left sidebar.
section: organising
last_reviewed: 2026-12-01
related:
  - organising/notes-and-folders.md
sources:
  - src/app/PinnedNotes.tsx
  - src/core/notes/pins.ts
---

# Pinned notes

The **Pinned** section at the top of the left sidebar holds the notes and
canvases you pin. It only shows when something is pinned.

## Pin a note

Any of these works:

- Right-click the note in the sidebar and choose **Pin note**.
- With the note open, choose **Pin note** in the [command bar](../getting-started/command-bar.md).
- Drag the note into the **Pinned** section. While you drag, an empty section
  appears so the first pin has somewhere to land.

## Reorder and unpin

- Drag pinned rows to reorder them, or select one and press `⌥⇧↑` / `⌥⇧↓`.
- Choose **Unpin note** in the right-click menu or the command bar.
- Fold the section away with its heading.

Pins follow a note when it's renamed or moved. Pins of notes that no longer
exist are hidden and dropped the next time the list is saved.

## Options and settings

- Turn pinned notes off in **Settings → Features → Pinned notes**.

## Good to know

Pins are kept in the vault, in `.vaultops/pinned.json`, so they travel with
the vault and its [history](../version-control/how-history-works.md).

## Related

- [Notes and folders](notes-and-folders.md)
