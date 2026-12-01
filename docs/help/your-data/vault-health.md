---
title: Vault health
summary: See notes that couldn't be read, were written by a newer version, or share an identity with another file, and what to do about each.
section: your-data
last_reviewed: 2026-12-01
related:
  - your-data/how-your-work-is-kept-safe.md
  - your-data/note-format.md
  - troubleshooting/common-problems.md
sources:
  - src/app/HealthScreen.tsx
  - src/core/notes/scan.ts
---

# Vault health

When a vault opens, VaultOps reads every note. **Vault health** lists the ones
that had a problem. Notes in the first four groups below open **read-only**, so
VaultOps never rewrites them. A block found in two places is only reported; both
notes stay editable.

## Open it

Choose **Open Vault health** in the [command bar](../getting-started/command-bar.md).
If everything is fine, it says **Every note loaded fine.**

## What it lists

| Group | What it means | What to do |
| --- | --- | --- |
| **Could not be read** | The file isn't a note VaultOps can read. | Open it to see what's there. Restore it from [history](../version-control/note-history.md) if you have it, or move it out of the vault. |
| **Partly unreadable (truncated)** | Part of the file can't be read. | As above. Don't edit the file by hand unless you know the format. |
| **Written by a newer version** | A newer VaultOps saved this note. | Update VaultOps. The note opens read-only until then. |
| **Same note id as another file** | Two files claim to be the same note, usually because a file was copied in Finder. | Keep one, and move the other out of the vault or to the Trash. The row names the other files. |
| **Block exists in two places** | The same block appears in two files (for example after copying a note in Finder, or after a block move that couldn't be undone cleanly). | Delete the extra copy from one of the files. The row names the other files. |

Click a file's name to open it.

## Related

- [How your work is kept safe](how-your-work-is-kept-safe.md)
- [The note file format](note-format.md)
- [Common problems](../troubleshooting/common-problems.md)
