---
title: Branches
summary: Make a branch to try something without touching your main version, switch between branches, and rename or delete them.
section: version-control
last_reviewed: 2026-12-01
related:
  - version-control/merging.md
  - version-control/how-history-works.md
sources:
  - src/app/BranchMenu.tsx
  - src-tauri/src/vcs.rs
---

# Branches

A branch is a separate line of history. Use one to try something (rewrite an
essay, reorganise a folder) while your main version stays as it is. Each branch
keeps its own version of every note.

All branch actions are in the **branch menu** on the
[History screen](history-screen.md), next to the save point count. It shows the
branch you're on.

## Make a new branch

1. Open the branch menu.
2. Type a name in **New branch name** (for example `essay-v2`).
3. Click **Create and switch**.

The new branch starts from where you are now, and you're switched to it.

## Switch branches

1. Open the branch menu.
2. Under **Switch branch**, click the branch.

Every note becomes that branch's version. Switching back brings yours back.

To keep anything from getting lost or mixed between branches:

1. Open notes are saved to disk first.
2. If anything isn't in a save point yet, the switch is refused with "make a
   save point first". This includes app data and attachments, not just notes.
3. After the switch, the vault and open notes are read again, so no editor shows
   or saves the old branch's text.

## Rename the current branch

In the branch menu, type a new name under **Rename current branch** and confirm.
Names that are already taken are refused.

## Delete a branch

Click the delete button beside a branch (**Delete branch** *name*). A branch can
only be deleted when its work is already part of another branch; otherwise it's
kept and the menu says why. The branch you're on can't be deleted.

## Bring a branch's work back

See [Merging branches](merging.md).

## Related

- [Merging branches](merging.md)
- [How history works](how-history-works.md)
