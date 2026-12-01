---
title: Writing and saving
summary: How notes save themselves, what the save status means, the reading view, word completion and undo.
section: editor
last_reviewed: 2026-12-01
related:
  - your-data/how-your-work-is-kept-safe.md
  - editor/formatting.md
  - troubleshooting/common-problems.md
sources:
  - src/editor/SaveStatus.tsx
  - src/editor/useAutosave.ts
  - src/core/notes/rename.ts
  - src/editor/word-complete.ts
  - src/core/settings/shortcuts.ts
---

# Writing and saving

You write straight into a note. There is no Save button to remember: VaultOps
saves each note a moment after you stop typing, and again when you switch
away, close the note or quit.

## The title

The first line of a note is its **title**. The note's file is named after it,
so renaming the title renames the file. Links to the note keep working, because
they point at the note itself, not its file name.

If the file can't be renamed (for example another file already has that name),
the new title is still saved and the file keeps its old name. A message says so.

## The save status

Next to the note, a short status tells you whether your text is safely on disk:

| Status | Meaning |
| --- | --- |
| **Saved** | Everything you see is on disk. |
| **Saving…** | A save is in progress. |
| **Unsaved changes** | You typed something that isn't saved yet. It will be in a moment. |
| **Not saved: …** with **Retry** | The save failed (for example the disk refused). Your text is kept; click **Retry**. |
| **Not saved: …** with **Load the disk version**, **Save mine as a copy** and **Keep editing** | The file changed on disk since you opened it (see below). |
| **Read-only** | This note can't be changed here. See [Vault health](../your-data/vault-health.md). |

## Save everything now

Press `⌘S` to save every open note at once. You rarely need it, but it is
handy before you copy the vault somewhere.

## When a note changes outside VaultOps

If you (or another app, or a sync tool) change a note's file while it's open:

- If you have no unsaved edits, the note simply reloads.
- If you do have unsaved edits, VaultOps keeps them and shows **Not saved: …**
  with three choices:
  - **Load the disk version**: throw away your edits and show the file on disk.
  - **Save mine as a copy**: keep your edits as a separate note and leave the file alone.
  - **Keep editing**: decide later.
- If the file was renamed elsewhere, VaultOps follows it to its new name when
  it's clearly the same note.

Nothing is overwritten without you choosing it.

## Reading view

The reading view shows a note without editing controls, so you can't change it
by accident.

1. Click **Note actions** (⋯) at the top right of the note.
2. Choose **Switch to reading view**. Choose **Switch to editing view** to go back.

You can also use **Toggle reading view** in the [command bar](../getting-started/command-bar.md).

## Word completion

While you type, a small list may offer ways to finish the current word, taken
from words and two-word phrases you've used in this note and across the vault,
and from note titles.

- Press `Tab` to accept the first suggestion.
- Use `↑` `↓` to pick another, then `Enter` or `Tab`. `Enter` only accepts a
  suggestion you picked with the arrows, so finishing a word and pressing
  `Enter` still starts a new line.
- Press `Esc`, or keep typing, to close the list.

Suggestions start after three letters and only offer words of four letters or
more. They never appear in code or math blocks, or right after `/`, `[[` or `@`.
Turn it off in **Settings → Features → Word completion**.

## Undo and redo

- `⌘Z` undoes, `⌘⇧Z` redoes.
- After you drag a block to another note or canvas, one `⌘Z` puts it back in
  both places. If you typed in either place since, that typing is undone first.
  See [Working with blocks](working-with-blocks.md).

## Word and character count

The status bar shows the open note's word and character count. Hide it in
**Settings → Interface → Status bar → Word and character count**.

## Options and settings

- **Settings → Editor**: editor font, line spacing, editor width, spellcheck,
  code block options and text sizes. See the
  [Settings reference](../settings-and-appearance/settings-reference.md).

## Limits and known issues

- Notes don't record when they were last edited, so "recently edited" only
  knows about notes saved since you opened the app.
- If a note was written by a newer version of VaultOps and has details this
  version doesn't know, it stays editable, but an edit that would drop one of
  those details is refused with a message asking you to undo it.

## Related

- [How your work is kept safe](../your-data/how-your-work-is-kept-safe.md)
- [Formatting text](formatting.md)
- [Common problems](../troubleshooting/common-problems.md)
