---
title: Send to
summary: Move a block to another note, a heading, a canvas, today's journal, a new note or a new planner task, without dragging.
section: editor
last_reviewed: 2026-12-01
related:
  - editor/working-with-blocks.md
  - planner-and-journal/review-and-flashcards.md
  - planner-and-journal/journal.md
sources:
  - src/app/SendToDialog.tsx
  - src/core/notes/send-to.ts
  - src/core/notes/inbox.ts
  - src/core/settings/shortcuts.ts
---

# Send to

**Send to…** moves a block out of the note you're in and puts it somewhere else.
It's made for clearing out a brain dump: jot everything in one place, then send
each item where it belongs.

## Send a block

1. Put your cursor in the block, or point at it.
2. Open **Send to…** in one of these ways:
   - click the block's handle (⋮⋮) and choose **Send to…**;
   - press `⌘⇧S`;
   - choose **Send block to…** in the [command bar](../getting-started/command-bar.md).
3. Pick a destination. **Suggestions** come first: notes the block links to,
   notes with the same tags, and places you sent things recently. Type to search
   all your notes.
4. The block moves straight away. Any open copy of either note updates.

Press `⌘Z` (or **Undo** in the message) to put it back. One undo restores both notes.

## Destinations

| Destination | What happens |
| --- | --- |
| A note | The block goes to the end of the note. |
| A heading in a note | The block goes into that section (**Into this section**). |
| A canvas | The block becomes a card on the canvas. |
| **Today's journal** | The block goes into today's [journal](../planner-and-journal/journal.md) day, which is made if needed. |
| **New note** | A new note named after the block's first line, holding the block. |
| **New note and leave a link** | As above, and a link to the new note is left where the block was. |
| **New planner task** | A [planner task](../planner-and-journal/planner.md) whose description is the block. |

## Brain dumps and the Processed date

A heading called **Brain dump** or **Inbox** marks a brain-dump section. When
the last item is sent out of it, the note gets a **Processed** date property.
If something new lands in the section later, the date is removed again.

## Turn a block into a flashcard

In the same handle menu, **Turn into flashcard** marks the block as a flashcard
for [Review](../planner-and-journal/review-and-flashcards.md).

## Options and settings

- Change the shortcut in **Settings → Shortcuts → Send block to…**.
- Turn this feature off in **Settings → Features → Block actions**. That also
  hides **Turn into flashcard**.
- Recent destinations are remembered on this Mac, for each vault.

## Limits and known issues

- A single list item can't be sent on its own yet.
- A note that would open read-only can't be a destination.
- If a send fails after a new note was already made, the message names that
  note, so nothing is left behind unnoticed.
- `⌘⇧S` is also shown as the Strikethrough shortcut in the formatting bar.

## Related

- [Working with blocks](working-with-blocks.md)
- [Journal](../planner-and-journal/journal.md)
- [Review and flashcards](../planner-and-journal/review-and-flashcards.md)
