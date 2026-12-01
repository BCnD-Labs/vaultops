---
title: Images, covers and icons
summary: Add pictures to notes, give a note a cover banner, and give notes and canvases an icon.
section: editor
last_reviewed: 2026-12-01
related:
  - your-data/where-your-notes-live.md
  - organising/notes-and-folders.md
sources:
  - src/editor/image-block.tsx
  - src/app/NoteCover.tsx
  - src/app/NoteIconPicker.tsx
  - src/core/images/attachments.ts
  - src/core/images/display-copy.ts
---

# Images, covers and icons

## Add a picture to a note

Any of these works:

- Choose **Image** in the [slash menu](slash-menu.md) and pick a file.
- Paste a picture.
- Drag picture files from Finder onto the note. Other kinds of file are ignored.

The original picture is copied, unchanged, into the vault's `attachments/`
folder (made the first time it's needed). If a file with the same name is
already there, the copy gets `-2`, `-3` and so on; nothing is overwritten.

Then:

- **Caption:** type under the picture (**Add a caption**).
- **Resize:** drag the bottom-right corner (**Drag to resize**). It snaps to a
  quarter, half, three quarters or the full width.
- **Larger view:** click the picture.

## Give a note a cover

A cover is a picture shown as a banner above the title.

1. Point at the note's title and click **Add cover**.
2. Pick a PNG, JPEG, GIF or WebP picture.

Point at the banner for **Change cover** and **Remove cover**. Removing a cover
never deletes the picture. Canvases don't have covers.

## Give a note or canvas an icon

1. Point at the title and click **Add icon**.
2. Pick an icon.

The icon shows large by the title, and small in the note tree and on the tab.
Click it to change or remove it. Folders get icons and colours from their
right-click menu (**Icon and colour…**); see
[Notes and folders](../organising/notes-and-folders.md).

## How pictures stay small

VaultOps never shows the full-size original in a note. It makes a smaller copy
sized for where the picture appears, keeps it in `.vaultops/cache/images/`, and
reuses it. Your original in `attachments/` is never touched. The cache can be
deleted at any time; it is rebuilt when needed.

## Limits and known issues

- Pictures over 25 MB are refused. When you add one this way, it is skipped
  without a message.
- Captions aren't searchable yet.
- Pictures inside a database row's page show as missing.
- On a canvas card, a picture shows as the word "image".
- A missing picture shows its path and a **Remove** button; a missing cover
  shows "Cover unavailable".
- Turn adding images off in **Settings → Features → Images**. Pictures already
  in notes still show.

## Related

- [Where your notes live](../your-data/where-your-notes-live.md)
- [Notes and folders](../organising/notes-and-folders.md)
