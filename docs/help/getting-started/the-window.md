---
title: A tour of the window
summary: What each part of the VaultOps window is for: the sidebars, tabs, panes, screens and status bar.
section: getting-started
last_reviewed: 2026-12-01
related:
  - organising/tabs-and-workspaces.md
  - getting-started/command-bar.md
  - settings-and-appearance/settings-window.md
sources:
  - src/app/Sidebar.tsx
  - src/app/VaultMenu.tsx
  - src/app/NoteTools.tsx
  - src/app/TabBar.tsx
  - src/app/NavBar.tsx
  - src/app/StatusBar.tsx
  - src/app/ScreenPane.tsx
---

# A tour of the window

The VaultOps window has three columns: the **left sidebar** for finding notes,
the **editor** in the middle, and the **right sidebar** with tools for the open
note. Both sidebars can be hidden, and both can be resized by dragging their edge.

<!-- TODO(screenshot): images/getting-started/the-window-overview.png
     The whole window with a note open, both sidebars shown, parts labelled. -->

## The left sidebar

From top to bottom:

- **A row of icon buttons**: search (opens the [command bar](command-bar.md)),
  **New folder**, **New canvas**, **New note**, and a button that switches
  between two views of your notes (see below).
- **Journal**: your daily logs as one stream (see [Journal](../planner-and-journal/journal.md)).
- **Review**: flashcards that are due, with a count (see
  [Review and flashcards](../planner-and-journal/review-and-flashcards.md)).
- **Pinned**: notes you pinned (see [Pinned notes](../organising/pinned-notes.md)).
  It only shows when you have pins.
- **Notes**: your folders, notes and canvases.
- **At the bottom**: the **vault menu** (the vault's name) and the **Settings**
  button (the gear).

The vault menu has **Change vault…**, **Resource manager**, **Template manager**
and **Trash**.

### Two views of your notes

- **Folder tree view**: one tree of folders and notes, like Finder's list view.
- **Notebook navigator view**: folders on one side and the notes of the
  selected folder on the other, with a **Search notes** box and a **Sort notes**
  button. The two parts can sit **Side by side** or **Stacked**.

Switch with the view button in the top row. See
[Notes and folders](../organising/notes-and-folders.md).

## The editor

- **Tabs** along the top show the notes you have open. **+** (**New tab**) opens
  an empty tab with buttons to create or open something. Right-click a tab for
  **Split view** and **Move to other side**.
- **Two panes**: the editor can show two notes side by side. See
  [Tabs, split view and workspaces](../organising/tabs-and-workspaces.md).
- Above the note, **Back** and **Forward** buttons step through the notes you
  visited, and a breadcrumb shows the note's folder.
- The note itself: its cover and icon (if any), title, properties and body.
  The **Note actions** button (⋯) at the top right has **Switch to reading
  view**, **Copy file path**, **Save as template…**, **Move to…** and
  **Move to trash**.

## The right sidebar

The right sidebar has a row of tabs. Each shows something about the open note
or the vault:

| Tab | What it shows |
| --- | --- |
| **Properties** | The note's [properties](../organising/properties.md), tags and type. |
| **Outline** | The note's headings. Click one to jump to it. |
| **Highlights** | Every highlight in the note, filterable by colour. |
| **Connections** | Notes that link here, notes that mention this one, and a small graph. See [Links, mentions and connections](../editor/links-and-connections.md). |
| **Tags** | All tags in the vault as a tree. See [Tags](../organising/tags.md). |
| **History** | Save points that changed this note. See [A note's history](../version-control/note-history.md). |
| **Changes** | Everything changed since the last save point. See [Changes panel](../version-control/changes-panel.md). |
| **Planner** | Tasks, events and the calendar. See [Planner](../planner-and-journal/planner.md). |

Some tabs can be switched off in
[Settings → Features](../settings-and-appearance/features.md). The sidebar
remembers which tab you had open.

## The status bar

The strip along the bottom of the editor shows the vault's name, the open
note's word and character count, and, once [history](../version-control/turn-on-history.md)
is on, the **Save point** button. You can hide the bar or the counts in
**Settings → Interface → Status bar**.

## Screens that replace the editor

Some screens take the place of the editor for a while: **Trash**, **Vault
health**, **History**, **Journal**, **Review** and the wide **Planner**.
Your tabs stay as they were; **Back to notes** returns to them.

## Floating windows

**Settings**, the **Resource manager** and the **Template manager** open as
windows that float over your notes. You can keep typing in a note while one is
open. Drag a window by its title bar, resize it from the corner, and press
`Esc` to close it. Each remembers where you left it.

## Keyboard

| Keys | What they do |
| --- | --- |
| `⌘K` | Open the command bar. |
| `⌘\` | Hide or show the left sidebar. |
| `⌘⇧\` | Hide or show the right sidebar. |

All shortcuts are in [Keyboard shortcuts](../settings-and-appearance/keyboard-shortcuts.md).

## Related

- [Command bar](command-bar.md)
- [Tabs, split view and workspaces](../organising/tabs-and-workspaces.md)
- [The Settings window](../settings-and-appearance/settings-window.md)
