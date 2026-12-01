---
title: Headings, lists, callouts and other text blocks
summary: The everyday blocks: headings, lists, tasks, quotes, callouts, dropdowns, toggles, dividers, columns, dates, a table of contents and custom blocks.
section: editor
last_reviewed: 2026-12-01
related:
  - editor/slash-menu.md
  - editor/working-with-blocks.md
sources:
  - src/editor/slash-items.ts
  - src/editor/callout.tsx
  - src/editor/toggle.tsx
  - src/editor/switch.tsx
  - src/editor/divider.ts
  - src/editor/blockquote.ts
  - src/editor/columns.ts
  - src/editor/table-of-contents.ts
  - src/editor/task-block.ts
  - src/editor/date-chip.tsx
  - src/editor/custom-block.tsx
  - docs/note-format-additions.md
---

# Headings, lists, callouts and other text blocks

These are the blocks you'll use most. Insert any of them from the
[slash menu](slash-menu.md); many also have a [typing shortcut](formatting.md#typing-shortcuts).

## Headings

Six levels, **Heading 1** to **Heading 6**. Type `#` to `######` and a space at
the start of a line. Headings make up the note's **Outline** (right sidebar)
and can be [folded](working-with-blocks.md#fold-a-heading-or-a-list-item).

## Lists and tasks

- **Bulleted list** (`-` and a space) and **Numbered list** (`1.` and a space).
  Nest items with `Tab`; see [Working with blocks](working-with-blocks.md#nest-and-move-list-items).
- **Task** (`/task`): a line with a checkbox. Several tasks in a row make a
  checklist. Click the box to tick it.

> **Note:** A task block is a checkbox in a note. Tasks with due dates,
> reminders and a calendar live in the [Planner](../planner-and-journal/planner.md).

## Quotes

**Quote** (`>` and a space) sets text apart with a bar on its left. Click the
bar to give it a colour (red, orange, yellow, green, teal, blue, purple, pink
or gray), or **No colour**.

## Callouts

A callout is a tinted box for a note, tip or warning. The slash menu has five
presets: **Callout** (note), **Callout: info**, **Callout: tip**,
**Callout: warning** and **Callout: danger**.

To change a callout, click its icon. You can pick another **Preset**, another
**Icon** and another **Colour**. A callout can hold any blocks.

## Dropdowns

A **Dropdown** has a summary line that stays visible and a body that folds away.
Click the arrow to open or close it (**Expand toggle** / **Collapse toggle**).
Whether it's open is saved with the note.

**Toggle heading 1** and **Toggle heading 2** work the same way, with a heading
as the summary line. Press `Backspace` at the start of a toggle heading to turn
it back into a plain heading.

## Toggles

A **Toggle** is an on/off switch around one or more blocks. Click its switch
(**Turn block off** / **Turn block on**). When it's off, the blocks inside are
dimmed. It only changes how they look; nothing else about them changes. Use it
to mark something as done or not in use.

## Dividers

A **Divider** is a line across the note. Type `---` or choose **Divider**,
**Divider: dashed**, **Divider: dotted** or **Divider: thick**.

## Columns

**2 columns** and **3 columns** put blocks side by side. Drag blocks into a
column, or type in it. Columns can only be added on a line of the note itself,
not inside another block.

## Dates

**Date** (`/date`) adds today's date as a small chip inside the line. Click the
chip to pick another date.

## Table of contents

**Table of contents** (`/toc`) turns the note's headings into a nested
bulleted list at your cursor. It is an ordinary list: edit it freely.

- It doesn't update by itself. To refresh it, delete it and insert it again.
- The entries are plain text, not links to the headings.
- A note with no headings shows "No headings yet" and nothing is inserted.

## Custom blocks

A custom block has a visible edge and a title bar with a name and an icon. It
holds either collapsible **sections** (headings that fold, with grey hint text
that shows while a section is empty) or ordinary blocks, like a callout.

- The whole block drags, moves and is deleted as one piece.
- You can drag ordinary blocks into and out of its sections.
- Section titles stay out of the Outline and the table of contents.

> **Note:** There's no way to add a custom block from the slash menu yet, and
> custom blocks use a plain built-in look for now. Notes that already contain
> one show and edit it as described above.

## Related

- [Slash menu](slash-menu.md)
- [Working with blocks](working-with-blocks.md)
- [Formatting text](formatting.md)
