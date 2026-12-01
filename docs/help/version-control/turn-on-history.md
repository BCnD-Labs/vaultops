---
title: Turn on history
summary: Start keeping save points for a vault, from Settings → History.
section: version-control
last_reviewed: 2026-12-01
related:
  - version-control/how-history-works.md
  - version-control/save-points.md
  - troubleshooting/common-problems.md
sources:
  - src/app/HistorySection.tsx
  - src-tauri/src/vcs.rs
  - src-tauri/src/git_ops.rs
---

# Turn on history

History is off until you turn it on, once for each vault.

## Before you start

- VaultOps uses Git, which comes with Apple's free developer tools. If they
  aren't installed, VaultOps says so: open Terminal, run
  `xcode-select --install`, then reopen VaultOps.
- If you're trying it for the first time, use a test vault. There is no button
  to turn history off yet.

## Turn it on

1. Open **Settings → History**.
2. Under **Save points**, type **Your name**. It's shown on your save points.
3. Click **Turn on history** (Git words: **Initialize repository**).
4. VaultOps starts the vault's history and makes a first save point of everything.

Afterwards the section says **History is on**, which branch you're on, and
whether anything changed since the last save point.

<!-- TODO(screenshot): images/version-control/turn-on-history.png
     Settings → History before turning it on, with the name field filled in. -->

## What VaultOps checks first

| Situation | What happens |
| --- | --- |
| Git isn't installed | It explains how to install Apple's developer tools. |
| The vault folder is already a Git project made some other way | VaultOps leaves it alone and says so. |
| The vault is in iCloud Drive or Dropbox | It warns that their syncing can damage the history folder. A vault outside cloud folders is safer. |
| History is already on | Nothing changes. |

## Good to know

- Your name is used only for this vault's save points. Your Mac's own Git
  settings are never changed.
- The first save point of a very large vault can take a while (up to ten
  minutes before it gives up).
- In the same section, **Words** switches between Plain and Git words; see
  [Plain and Git words](plain-and-git-words.md).

## Related

- [How history works](how-history-works.md)
- [Save points](save-points.md)
