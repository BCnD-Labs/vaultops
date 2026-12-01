---
title: Common problems
summary: Answers for the problems you're most likely to meet, grouped by where they happen.
section: troubleshooting
last_reviewed: 2026-12-01
related:
  - your-data/how-your-work-is-kept-safe.md
  - your-data/vault-health.md
  - version-control/turn-on-history.md
sources:
  - src/app/session.ts
  - src/editor/SaveStatus.tsx
  - src/core/history/words.ts
  - src/app/HistorySection.tsx
---

# Common problems

## Vaults and files

**"This folder already has files but isn't a vault."**
VaultOps only opens an empty folder (as a new vault) or an existing vault. Pick
an empty folder, or the folder that has `.vaultops` inside. See
[Create or open a vault](../getting-started/open-a-vault.md).

**"This vault was made by a newer version of the app. It's open read-only."**
Update VaultOps ([Install and update](../getting-started/install-and-update.md)).

**"This vault's settings are damaged, so it was not opened."**
Something is wrong with `.vaultops/config.json`. Restore the vault folder from a
backup, or ask for help; VaultOps won't change it.

**A note opens read-only.**
It was written by a newer version, part of it can't be read, or another file
claims the same identity. Open **Vault health** from the command bar to see
which. See [Vault health](../your-data/vault-health.md).

**The vault opened, but it asks me to open my vault again after an update.**
An app built with the install script keeps its own settings, separate from a
development copy. Open the same vault folder again; your notes aren't affected.

## Saving

**"Not saved: …" with Retry.**
The save failed, often because the disk is full or the folder became read-only.
Fix the cause and click **Retry**. Your text stays in the app meanwhile.

**"Not saved: …" with Load the disk version / Save mine as a copy.**
The file changed outside VaultOps while you had unsaved edits. Choose which
version to keep; see [Writing and saving](../editor/writing-and-saving.md#when-a-note-changes-outside-vaultops).

**"The title was saved, but the file could not be renamed."**
Another file has that name, or the name can't be used for a file. The note
keeps its old file name; links still work.

**VaultOps won't quit.**
A note couldn't be saved. Look for **Not saved** on the open notes. Quit again
to close anyway; VaultOps keeps a copy of the unsaved text (see
[How your work is kept safe](../your-data/how-your-work-is-kept-safe.md#when-a-save-fails)).

## Moving blocks

**"The document changed on disk before the block could be moved."**
Another app changed one of the notes. Nothing moved. Try again.

**After a move, VaultOps says to check two notes.**
Something went wrong halfway and VaultOps couldn't safely put things back. The
block may now be in both notes; delete the extra copy. Nothing is lost.

## History

**"History needs git." / "Install Apple's free developer tools…"**
Open Terminal, run `xcode-select --install`, follow the prompts, then reopen VaultOps.

**A warning about iCloud Drive or Dropbox.**
Their syncing can damage the history folder. Move the vault to a folder outside
them before turning history on.

**"Make a save point first: switching branches needs every change saved in history."**
Make a save point (or discard what you don't want), then switch. See [Branches](../version-control/branches.md).

**"History is busy: git is still working on this vault. Try again in a moment."**
Another history action is running, or a Git program outside VaultOps is using
the vault. Wait and try again. If VaultOps crashed during a save point, it clears
what was left behind once it's more than ten minutes old.

**"Later save points changed the same notes, so this one can't be undone automatically."**
Use the note's [History tab](../version-control/note-history.md) to restore the
notes you need instead.

**"A merge was left unfinished."**
VaultOps closed during a merge. Cancel it from the History screen, then merge again.

**A block can't be saved or discarded on its own.**
Finish or cancel a merge first. If the message says other changes are staged in
Git, something outside VaultOps chose files for the next save point; undo that first.

## Shortcuts

**`⌘⇧S` doesn't do strikethrough.**
`⌘⇧S` is also **Send block to…**. Use the formatting bar's **Strikethrough** button.

**A shortcut I set doesn't work.**
Shortcuts must include `⌘`, `⌃` or `⌥`. A shortcut that macOS or another app
already uses may never reach VaultOps; pick another in **Settings → Shortcuts**.

## Updating

**The update fails, or nothing happens.**
The status line in **Settings → General → Updates** shows the install script's
last line. The update needs the code folder the app was built from, with no
unsaved changes in it. If VaultOps doesn't quit when asked, save your work, quit
normally and run the install command again.

## Still stuck?

Check [Vault health](../your-data/vault-health.md), and remember that nothing
VaultOps removes is erased: look in the [Trash and the recovery folder](../your-data/trash-and-recovery.md),
and, if history is on, in the [History screen](../version-control/history-screen.md).

## Related

- [How your work is kept safe](../your-data/how-your-work-is-kept-safe.md)
- [Vault health](../your-data/vault-health.md)
