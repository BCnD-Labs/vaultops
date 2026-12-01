---
title: Create or open a vault
summary: Pick the folder that holds your notes, start a new vault, or switch to another one.
section: getting-started
last_reviewed: 2026-12-01
related:
  - your-data/where-your-notes-live.md
  - getting-started/quick-start.md
sources:
  - src/app/VaultMenu.tsx
  - src/app/session.ts
  - src/core/vault/vault.ts
---

# Create or open a vault

A **vault** is an ordinary folder on your Mac that holds your notes. VaultOps
works with one vault at a time. Inside the vault, VaultOps keeps a hidden
`.vaultops` folder with its own files (templates, trash, settings for the vault).

## Start a new vault

1. Make a new, empty folder in Finder, for example `Documents/Notes`.
2. In VaultOps, click the vault menu at the bottom of the left sidebar.
3. Choose **Open a vault…** (or **Change vault…** if one is already open).
4. Pick the empty folder. VaultOps turns it into a vault and opens it.

## Open an existing vault

1. Click the vault menu at the bottom of the left sidebar.
2. Choose **Change vault…**.
3. Pick a folder you used as a vault before (it has a `.vaultops` folder inside).

VaultOps remembers the last vault and opens it the next time you start the app.

## What VaultOps will and won't open

| You pick | What happens |
| --- | --- |
| An empty folder | It becomes a new vault. |
| A folder that is already a vault | It opens. |
| A folder with other files that isn't a vault | It is not opened: "This folder already has files but isn't a vault. Choose an empty folder or an existing vault." |
| A vault made by a newer version of VaultOps | It opens **read-only**, so nothing the newer version wrote can be lost. |
| A vault whose settings are damaged | It is not opened, and the reason is shown in the sidebar. |

> **Tip:** Finder's own hidden files (like `.DS_Store`) don't count, so a
> folder that only has those still counts as empty.

## Tips

- Keep your vault outside iCloud Drive and Dropbox if you plan to
  [turn on history](../version-control/turn-on-history.md): their syncing can
  damage the history folder. VaultOps warns you when it sees one.
- The vault menu is also where you open the **Resource manager**, the
  **Template manager** and the **Trash**.

## Limits and known issues

- There is no list of recent vaults yet; use **Change vault…** to switch.
- VaultOps can't import notes from other apps yet. A folder of other files
  can't be opened as a vault.

## Related

- [Where your notes live](../your-data/where-your-notes-live.md)
- [Quick start](quick-start.md)
