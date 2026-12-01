---
title: Plain and Git words
summary: VaultOps can use everyday words or Git's words for version control. This table lists both.
section: version-control
last_reviewed: 2026-12-01
related:
  - version-control/how-history-works.md
  - glossary.md
sources:
  - src/core/history/words.ts
  - src/app/settings.ts
---

# Plain and Git words

VaultOps can describe version control in everyday words (**Plain**, the default)
or in the words Git uses (**Git**). Only the labels change; what the buttons do
is the same.

## Switch

1. Open **Settings → History**.
2. Set **Words** to **Plain** or **Git**.

Open screens change at once. The [command bar](../getting-started/command-bar.md)
understands both sets of words, so `log` and `history` both find **Open History**.
The Settings section itself is always called **History**, so you can find it in
either mode. Descriptions you wrote, and messages that come straight from Git,
are shown as they were written.

## The words side by side

| Plain | Git |
| --- | --- |
| history | log |
| History (tab and screen) | Log |
| Open History | Open Log |
| save point | commit |
| Save point (button) | Commit |
| Make save point | Commit |
| Save point made. | Commit created. |
| Nothing to save. | Nothing to commit. |
| unsaved changes | uncommitted changes |
| Everything is in history | All changes are committed |
| Save point description | Commit message |
| Describe this save point | Write a commit message |
| Include *file* in the save point | Stage *file* |
| Undo this save point | Revert commit |
| Turn on history | Initialize repository |
| History is on | Repository is initialized |
| History is off | Repository is not initialized |
| history folder | Git repository |
| Markers | Tags |
| Changes | Diff |
| Changes since then | Diff since then |
| Save this block | Commit this block |
| Not saved yet (on a block) | Not committed yet |
| Block history | Block log |
| Show in History | Show in Log |
| History unavailable | Log unavailable |
| Merge description | Merge commit message |
| kept in history | preserved in a commit |

These stay the same in both modes: **Changes** (the right sidebar tab),
**Discard**, **Branches**, **Switch branch**, **Create and switch**, **Merge**,
**Finish merge**, **Cancel merge**, **Restore vault**, **Restore this version**,
**Review change**, **Discard change**, **New block**, **Edited block**,
**Block deleted here**, **Compare with previous**, **Copy ID** and **Restore this block**.

## Related

- [How history works](how-history-works.md)
- [Glossary](../glossary.md)
