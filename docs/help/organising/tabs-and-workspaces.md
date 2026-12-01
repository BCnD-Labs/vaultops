---
title: Tabs, split view and workspaces
summary: Open notes in tabs, work on two side by side, and save a set of tabs as a named workspace.
section: organising
last_reviewed: 2026-12-01
related:
  - getting-started/the-window.md
  - editor/working-with-blocks.md
sources:
  - src/app/TabBar.tsx
  - src/app/WorkspacePanes.tsx
  - src/app/SavedWorkspaces.tsx
  - src/app/NavBar.tsx
---

# Tabs, split view and workspaces

## Tabs

Each note or canvas you open gets a tab along the top of the editor.

- Click a tab to show it. Click its **×**, or middle-click the tab, to close it.
- **+** (**New tab**) opens an empty tab that offers to create or open something.
- **Show all tabs** lists every open tab when there are too many to see.
- Drag a tab to reorder it.
- With the keyboard: `←` `→` move between tab labels, and `Enter` or `Space`
  opens the focused one.

**Back** and **Forward**, above the note, step through the notes you've
opened, like a web browser.

## Split view

The editor can show two panes side by side, each with its own tabs.

1. Right-click a tab.
2. Choose **Split view**. The note opens in a second pane on the right.

To move a tab to the other pane, right-click it and choose **Move to other
side**, or drag it across. Close the right pane's last tab to go back to one pane.

> **Tip:** Split view is the easiest way to drag blocks between notes, or from a
> note onto a canvas. See [Working with blocks](../editor/working-with-blocks.md).

## Saved workspaces

A workspace is a saved set of tabs: both panes, and which tab is in front.

| To | Do this |
| --- | --- |
| Save the current tabs | In the command bar, choose **Save workspace as…** and type a name. The tab menu has **Save** too. |
| Switch to a workspace | In the command bar, choose **Switch workspace:** *name*. The tab menu has **Switch** too. |
| Rename or delete one | In the command bar, choose **Rename workspace:** *name* or **Delete workspace:** *name*. |

Switching saves your edits first. Notes that no longer exist are skipped with a
short message; if none of them exist, your current tabs stay as they are.

## Limits and known issues

- Workspaces are kept on this Mac, for each vault, not inside the vault. They
  don't travel with a copy of the vault.
- A note renamed or moved since the workspace was saved counts as missing.

## Related

- [A tour of the window](../getting-started/the-window.md)
- [Working with blocks](../editor/working-with-blocks.md)
