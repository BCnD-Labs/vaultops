---
title: How history works
summary: Save points, unsaved changes, branches and what history keeps, explained in plain words.
section: version-control
last_reviewed: 2026-12-01
related:
  - version-control/turn-on-history.md
  - version-control/plain-and-git-words.md
  - your-data/how-your-work-is-kept-safe.md
sources:
  - src-tauri/src/vcs.rs
  - src-tauri/src/git_ops.rs
  - src/core/history/
---

# How history works

**History** is a record of your vault over time. It is separate from saving:
your notes are always saved to disk as you type, but history only changes when
you make a **save point**.

## Save points

A **save point** (Git words: **commit**) is a snapshot of the whole vault at one
moment, with a short description such as "Edited Trip plan". You choose when to
make one, for example at the end of a writing session.

Once a version of a note is in a save point, you can always get it back, even
if you later change or delete the note.

## Unsaved changes

Everything you changed since the last save point is an **unsaved change**
(Git words: **uncommitted change**). Your edits are safe on disk; they're just
not in history yet. VaultOps shows them in three places:

- an orange **change dot** beside changed notes and folders in the sidebar;
- the **Changes** tab in the right sidebar;
- the number on the **Save point** button in the status bar.

## Branches

A **branch** is a separate line of history. Every vault starts on one branch.
Make a new branch to try something (a rewrite of an essay, a reorganised
folder) without touching your main version. Switch between branches at any
time; each one keeps its own version of every note. When you're happy, **merge**
the branch back.

## What history keeps

History keeps your notes, journal, canvases, attachments, templates, resources
and the trash. It leaves out the recovery folder (a local last resort), caches
and system files. These rules live in `.vaultops/.gitignore`.

## Where history lives

History is kept in a hidden `.git` folder inside your vault. Everything stays on
your Mac; nothing is uploaded. Copying the vault folder copies its history too.

## One change at a time

Save points, branch switches, merges, restores and undos wait for each other,
so two can never run at once and mix up files. If the app or the Mac stopped in
the middle of one, VaultOps cleans up what was left behind the next time (after
ten minutes it can be sure nothing else is working on it).

## Related

- [Turn on history](turn-on-history.md)
- [Plain and Git words](plain-and-git-words.md)
- [How your work is kept safe](../your-data/how-your-work-is-kept-safe.md)
