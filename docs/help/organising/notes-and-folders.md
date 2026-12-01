---
title: Notes and folders
summary: Create, rename, move, duplicate, style and delete notes and folders, and choose where new notes go.
section: organising
last_reviewed: 2026-12-01
related:
  - getting-started/the-window.md
  - organising/pinned-notes.md
  - your-data/trash-and-recovery.md
sources:
  - src/app/NoteTree.tsx
  - src/app/Sidebar.tsx
  - src/app/NoteView.tsx
  - src/app/settings.ts
  - src/core/notes/duplicate.ts
  - src/core/notes/trash.ts
---

# Notes and folders

Your notes and canvases live in folders inside the vault, just like files in
Finder. The left sidebar shows them.

## Create a note, canvas or folder

- **New note**, **New canvas** and **New folder** are the icon buttons at the top
  of the left sidebar.
- Right-click a folder for **New note here**, **New canvas here**,
  **New canvas from template here**, **New folder here**, and **New Book** (or
  any of your [note types](note-types.md)).
- In the [command bar](../getting-started/command-bar.md), type a title and
  choose **Create note: …**.
- An empty tab (**+** in the tab bar) offers **Create a note**, **Create a
  canvas**, **Create a canvas from a template** and **Open a note or canvas**.

A new note is called "Untitled" until you type a title. If the folder has a
[folder template](templates.md#folder-templates), the note starts from it.

### Where new notes go

The **New note** button and `⌘K` put new notes in the place set in
**Settings → Files & Vault → Where new notes go**:

- **Selected folder** (default): the folder selected in the sidebar.
- **Vault root**: the top of the vault.
- **Folder below**: the folder named in **Folder for new notes**, for example
  `_Inbox`. If it doesn't exist, notes go in the vault root.

Right-clicking a folder and choosing **New note here** always uses that folder.

## Right-click menus

Right-click a row in the sidebar (or select it and press `⇧F10`) for its menu.

| On a note or canvas | On a folder |
| --- | --- |
| **Open** | **New note here**, **New canvas here**, **New canvas from template here**, **New** *type*, **New folder here** |
| **Pin note** / **Unpin note** | **Rename** |
| **Rename** | **Move to…** |
| **Duplicate** | **Icon and colour…** |
| **Move to…** | **Move to trash** |
| **Icon and colour…** | |
| **Move to trash** | |

## Rename

Rename a note by changing its title, or choose **Rename** in its right-click
menu. The file is renamed to match. Links to it keep working.

## Move

- Drag a note or folder onto another folder in the sidebar.
- Or choose **Move to…** (in the right-click menu, in the note's **Note
  actions** ⋯ menu, or **Move note to folder…** in the command bar) and pick a
  folder.

Open copies of moved notes follow them, including notes with unsaved edits.

## Duplicate

**Duplicate** makes a copy beside the original, titled "*title* (copy)". The
copy is a separate note with its own identity.

## Icon and colour

**Icon and colour…** styles a row in the sidebar: pick an icon and colours for
the icon, text, border and background. These styles are kept in the vault
(`.vaultops/appearance.json`). A note's own icon (see
[Images, covers and icons](../editor/images-covers-and-icons.md)) shows unless
you styled the row yourself.

## Delete

**Move to trash** moves a note, canvas or whole folder to the
[Trash](../your-data/trash-and-recovery.md). There's no question first, because
nothing is erased: the message that appears has **Undo**, and the Trash keeps
it until you restore it.

## Two views of the sidebar

The view button at the top of the left sidebar switches between:

- **Folder tree view**: one tree of folders and notes.
- **Notebook navigator view**: folders on one side, the selected folder's notes
  on the other, with **Search notes** and **Sort notes** (**Name (A to Z)** or
  **Name (Z to A)**). The two parts can be **Side by side** or **Stacked**.

## Tips

- Use the arrow keys to move around the tree, and `⇧F10` to open a row's menu.
- Pick a tag in the **Tags** tab to show only notes with that tag in the
  sidebar. Clear the filter with the button above the tree.

## Limits and known issues

- Notes don't record when they were created or edited, so there is no sort by
  date yet.
- Damaged notes, notes from a newer app version and notes that share an
  identity with another file are read-only; their menus only offer **Open** and
  **Move to trash**. See [Vault health](../your-data/vault-health.md).

## Related

- [Tabs, split view and workspaces](tabs-and-workspaces.md)
- [Pinned notes](pinned-notes.md)
- [Trash and recovery](../your-data/trash-and-recovery.md)
