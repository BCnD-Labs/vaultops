---
title: Links, mentions and connections
summary: Link notes with [[, mention resources with @, preview and edit a linked note in a floating window, and see what links to a note.
section: editor
last_reviewed: 2026-12-01
related:
  - organising/resources.md
  - editor/send-to.md
sources:
  - src/editor/note-link.tsx
  - src/core/links/links.ts
  - src/core/links/mentions.ts
  - src/app/LinkedFromPanel.tsx
  - src/components/ui/floating-editor.tsx
  - src/app/FloatingNotes.tsx
---

# Links, mentions and connections

Links tie your notes together. A link points at the note itself, not at its
file name, so it keeps working when you rename or move the note.

## Link to a note or canvas

1. Type `[[` (or choose **Link** in the [slash menu](slash-menu.md)).
2. Start typing a title. The list shows notes, canvases and resources, grouped.
3. Pick one with `↑` `↓` and `Enter`, or click it.

The link shows the note's current title. If the note is deleted, the link shows
the name it had when you made it, struck through, with a hint.

## Mention a resource

Resources are cards for people, books, articles and the like (see
[Resource manager](../organising/resources.md)).

1. Type `@` (or choose **Mention a resource**).
2. The list shows your resource types first (Book, Contact, Article…) with how
   many of each you have, then the resources themselves.
3. Pick a resource, or pick a type to narrow the list to it. You can also type
   the type yourself: `@book/du` finds the book *Dune*. Capitals and a trailing
   "s" don't matter (`@BOOKS/` works too).

## Preview and edit a linked note

Point at a link for a moment, and a small floating window opens with that note,
live. With the keyboard, move to the link and press `⌥Enter`.

- **Edit there:** click into the window (or press `Enter` on the link). You're
  editing the real note, with its undo history.
- **Move and resize:** drag the window by its header, resize it from the corner.
- **Keep it open:** click **Pin window**. An unpinned window closes a moment
  after the pointer leaves it, but never while you're typing in it or dragging it.
- **Close:** press `Esc` or click its close button. Your cursor goes back to the
  link you came from.
- **Follow a link inside it:** opens another window on top, up to three.

Read-only notes are shown but can't be edited.

## The Connections tab

Open the right sidebar's **Connections** tab to see how the open note is
connected. It has three sections, each of which you can fold away:

- **Linked from**: notes and canvases that link to this note.
- **Mentions**: notes that name this note's title without linking to it, each
  with a short snippet. Matching ignores capitals and accents and only counts
  whole words. Titles shorter than three letters are skipped.
- **Graph**: a small map with this note in the middle, the notes it's connected
  to around it, and their neighbours in an outer ring (up to 30). Click a dot to
  open that note; point at one to highlight its lines.

Turn the tab off in **Settings → Features → Connections tab**.

## Tips

- A resource card in the Resource manager lists the notes and canvases that
  mention it, under **Mentioned in**.
- To move text into a linked note quickly, use [Send to](send-to.md).

## Limits and known issues

- Links point at notes, canvases and resources, not at a heading or a block
  inside a note.
- A mention can't be turned into a link with one click yet; open the other note
  and add the link there.
- Web addresses in note text aren't clickable links. A database's **URL** column
  holds web addresses.

## Related

- [Resource manager](../organising/resources.md)
- [Send to](send-to.md)
