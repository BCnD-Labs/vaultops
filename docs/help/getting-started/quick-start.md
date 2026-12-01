---
title: Quick start
summary: Open a vault and write your first note in five minutes.
section: getting-started
last_reviewed: 2026-12-01
related:
  - getting-started/open-a-vault.md
  - getting-started/the-window.md
  - editor/slash-menu.md
sources:
  - src/app/App.tsx
  - src/app/VaultMenu.tsx
  - src/app/Sidebar.tsx
---

# Quick start

This page takes you from an empty app to a note with a few blocks in it. It
assumes VaultOps is already installed (see
[Install and update VaultOps](install-and-update.md)).

## 1. Open a vault

A vault is the folder that holds your notes.

1. At the bottom of the left sidebar, click the vault menu (it says **No vault**
   until one is open).
2. Choose **Open a vault…**.
3. Pick an **empty folder** to start a new vault, or a folder you used as a
   vault before. VaultOps adds a hidden `.vaultops` folder to it.

More on this in [Create or open a vault](open-a-vault.md).

## 2. Make a note

1. In the row of icons at the top of the left sidebar, click **New note**.
2. Type a title. The note is saved as you type; you never need a Save button.
3. Press `Enter` to move into the body.

## 3. Add some blocks

Everything in a note is a **block**: a paragraph, a heading, a list, a table.

1. On an empty line, type `/` to open the [slash menu](../editor/slash-menu.md).
2. Type `head` and press `Enter` to add a heading.
3. On a new line, type `- ` (a dash and a space) to start a bulleted list.
4. Select some text and use the formatting bar to make it **bold**, or press `⌘B`.

## 4. Link two notes

1. Make a second note.
2. In the first note, type `[[` and start typing the second note's title.
3. Pick it from the list. The link keeps working if you rename or move the note.

## 5. Find things again

- Press `⌘K` to open the [command bar](command-bar.md). Type a few words to
  find a note by its title or by text inside it.
- Press `⌘\` to hide or show the left sidebar, and `⌘⇧\` for the right sidebar.

## Where to go next

- [A tour of the window](the-window.md)
- [Working with blocks](../editor/working-with-blocks.md)
- [Tags](../organising/tags.md) and [properties](../organising/properties.md)
- [Turn on history](../version-control/turn-on-history.md) to keep save points of your vault

## Related

- [Create or open a vault](open-a-vault.md)
- [Writing and saving](../editor/writing-and-saving.md)
