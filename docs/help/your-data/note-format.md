---
title: The note file format
summary: What a .vnote file looks like inside, in plain words, and why it is built that way.
section: your-data
last_reviewed: 2026-12-01
related:
  - your-data/where-your-notes-live.md
  - your-data/vault-health.md
sources:
  - src/core/note-format/note-format.ts
  - docs/note-format-additions.md
---

# The note file format

Every note and canvas is a text file ending in `.vnote`. You don't need to know
what's inside to use VaultOps; this page is for the curious, and for anyone who
wants to be sure their notes aren't locked in.

## What's inside

A `.vnote` file is plain text, one line per item:

- **The first line** is the note's **header**: the format name and version, the
  note's permanent identity (`noteId`), its title, tags, properties, icon, cover,
  and, for a canvas, `"kind":"canvas"`.
- **Every other line is one block**: its own identity, its kind (`paragraph`,
  `heading`, `callout`…), which block it sits inside (`parent`), its settings,
  and its text.

A short example:

```
{"format":"vaultops-note","v":1,"noteId":"links-1"}
{"id":"p1","type":"paragraph","parent":null,"content":[{"text":"Call ","type":"text"}, …]}
```

Each line is a small piece of JSON, a common text format that many tools can read.

## Why it's built this way

- **Every block has its own identity.** That's what lets VaultOps move a block
  between notes and canvases, undo the move in both places, keep a flashcard's
  schedule when it moves, and show history block by block.
- **Links point at identities, not file names.** Renaming or moving a note never
  breaks a link to it.
- **One block per line** keeps changes small and easy to compare, which suits
  version control.
- **Readable text.** Even equations are stored as plain LaTeX, and diagrams,
  guitar tab and sheet music as the text you typed.

## Newer and older versions of VaultOps

Every addition to the format is optional: a note that doesn't use a new kind of
block never contains it. When an older version of VaultOps meets something it
doesn't know, it opens the note **read-only** and never rewrites it, so nothing
is lost. The one exception is small extra details inside a line of text (on a
date, a link or some formatting): the note stays editable, those details are
kept when you save, and an edit that would drop one is refused with a message.

## Related

- [Where your notes live](where-your-notes-live.md)
- [Vault health](vault-health.md)
- The full technical description: `docs/note-format-additions.md` in the repository
