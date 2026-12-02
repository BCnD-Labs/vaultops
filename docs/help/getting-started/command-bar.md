---
title: Command bar
summary: Press ⌘K to find or create a note, search inside your notes, open resources and run commands.
section: getting-started
last_reviewed: 2026-12-02
related:
  - organising/search.md
  - settings-and-appearance/keyboard-shortcuts.md
sources:
  - src/app/CommandBar.tsx
  - src/app/commands.ts
  - src/core/search/index.ts
---

# Command bar

The command bar is a search box that floats over the window. From it you can
open any note, search inside notes, create a note, and run the app's commands.
Open it with `⌘K` or the search button at the top of the left sidebar.

<!-- TODO(screenshot): images/getting-started/command-bar-search.png
     The command bar with a query, showing Notes, In notes and Create rows. -->

## Open a note

1. Press `⌘K`.
2. Start typing the note's title.
3. Use `↑` `↓` to pick it and press `Enter`.

## Search inside notes

Keep typing: under **In notes**, the command bar lists notes whose text,
headings, properties or tags match, with a short snippet that highlights the
match. See [Search](../organising/search.md) for how matching works.

## Create a note

Type a title that doesn't exist yet and choose **Create note: …**. It's always
the last row, so `Enter` opens a matching note or runs a matching command
first; when nothing else matches, it's the only row and `Enter` creates the
note. The note is made where new notes go (see
[Notes and folders](../organising/notes-and-folders.md#where-new-notes-go)).

## Run a command

Commands are grouped under **Create**, **View** and **Go to**. Type part of a
command's name, or a related word (for example `deleted` finds **Open Trash**).

| Command | What it does |
| --- | --- |
| **New folder** | Makes a new folder. |
| **New canvas from template…** | Starts a [canvas](../canvas/canvases.md) from a mind map, flowchart, timeline or board. |
| **Send block to…** | Moves the block your cursor is in to another place. See [Send to](../editor/send-to.md). |
| **Move note to folder…** | Moves the open note. |
| **Pin note** / **Unpin note** | Pins or unpins the open note. |
| **Toggle left sidebar** / **Toggle right sidebar** | Hides or shows a sidebar. |
| **Toggle reading view** | Switches the open note between editing and reading. |
| **Open Trash** | Opens the [Trash](../your-data/trash-and-recovery.md). |
| **Template manager** | Opens the [Template manager](../organising/templates.md). |
| **Resource manager** | Opens the [Resource manager](../organising/resources.md). |
| **Focus Template manager window** / **Focus Resource manager window** / **Focus Settings window** | Brings that window to the front. |
| **Open History** | Opens the [History screen](../version-control/history-screen.md). With Git words: **Open Log**. |
| **Open Vault health** | Opens [Vault health](../your-data/vault-health.md). |
| **Save workspace as…**, and commands to switch, rename and delete workspaces | See [Tabs, split view and workspaces](../organising/tabs-and-workspaces.md). |

Under **New from a type**, the command bar also offers **New Book** (or any of
your [note types](../organising/note-types.md)). Under **Resources** it lists
matching cards from the [Resource manager](../organising/resources.md).

Commands only appear when they can run: for example, **Send block to…** needs a
note with your cursor in it, and commands that change things are hidden in a
read-only vault. Commands of a feature you switched off in
[Settings → Features](../settings-and-appearance/features.md) are hidden too.

## Options and settings

- Change the `⌘K` shortcut in **Settings → Shortcuts → Open the command bar**.

## Limits and known issues

- Opening a search result opens the note at the top, not at the matching paragraph.
- The command bar doesn't show each command's keyboard shortcut.

## Related

- [Search](../organising/search.md)
- [Keyboard shortcuts](../settings-and-appearance/keyboard-shortcuts.md)
