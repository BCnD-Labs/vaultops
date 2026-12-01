---
title: Where your notes live
summary: Your vault is a folder of ordinary files. This page lists every folder and file VaultOps makes in it.
section: your-data
last_reviewed: 2026-12-01
related:
  - your-data/note-format.md
  - your-data/trash-and-recovery.md
  - version-control/how-history-works.md
sources:
  - src/core/vault/vault.ts
  - src/core/planner/task-note.ts
  - src/core/images/attachments.ts
  - docs/note-format-additions.md
---

# Where your notes live

Your vault is a normal folder on your Mac. Every note and canvas is one file
ending in `.vnote`, in the folders you made. You can back the vault up, copy it
to another Mac, or look inside it in Finder like any other folder.

## What's in a vault

```
My Vault/
  Some folder/Some note.vnote   your notes and canvases, in your folders
  Journal/2026-12-01.vnote      one journal note per day
  Planner/                      planner tasks and events, one note each
  attachments/                  pictures and covers you added
  .vaultops/                    VaultOps's own files (hidden)
  .git/                         the vault's history (hidden; only once history is on)
```

`Journal/`, `Planner/` and `attachments/` are made the first time they're needed.

## Inside `.vaultops`

The `.vaultops` folder is hidden in Finder (press `⌘⇧.` in Finder to show hidden
files). It holds:

| Path | What it is |
| --- | --- |
| `config.json` | Marks the folder as a vault, with the vault format version. |
| `trash/` | The [Trash](trash-and-recovery.md). Deleted notes wait here, in a folder per deletion. |
| `recovery/` | A last resort: anything removed from the trash, discarded, replaced or set aside during a merge. VaultOps doesn't open it; the files are ordinary notes. |
| `templates/` | Your [templates](../organising/templates.md), and `rules.json` for folder templates. |
| `resources/` | `types.json` (resource and note types) and `cards/` (one file per [resource card](../organising/resources.md)). |
| `pinned.json` | Your [pinned notes](../organising/pinned-notes.md). |
| `appearance.json` | Icons and colours you gave sidebar rows. |
| `review.json` | [Flashcard](../planner-and-journal/review-and-flashcards.md) schedules. |
| `cache/images/` | Small copies of pictures for display. Safe to delete; rebuilt when needed. |
| `.gitignore` | What [history](../version-control/how-history-works.md) leaves out (the recovery folder and caches). |
| `history/`, `archive/`, `index/` | Reserved folders, made with every vault. |

## Kept on this Mac, not in the vault

Some things belong to the app on this Mac rather than to the vault:

- your [settings](../settings-and-appearance/settings-window.md), themes and shortcuts;
- your open tabs and [saved workspaces](../organising/tabs-and-workspaces.md);
- recent [Send to](../editor/send-to.md) destinations;
- a few small files of its own: text kept when the window closed with unsaved
  edits (`unsaved-recovery.txt`), and the last crash report.

## Tips

- To back up a vault, copy the whole folder, including the hidden `.vaultops`
  (and `.git`, if history is on). A copy made while VaultOps is closed is the safest.
- Don't edit files inside `.vaultops` by hand unless you know what you're doing.
  VaultOps refuses to overwrite a file it can't read, but it can't fix one either.
- Keep the vault outside iCloud Drive and Dropbox if history is on; their syncing
  can damage the history folder.

## Related

- [The note file format](note-format.md)
- [Trash and recovery](trash-and-recovery.md)
- [How history works](../version-control/how-history-works.md)
