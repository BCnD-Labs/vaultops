---
title: Install and update VaultOps
summary: Build VaultOps on your Mac, keep it up to date from Settings, and roll back if you need to.
section: getting-started
last_reviewed: 2026-12-01
related:
  - getting-started/open-a-vault.md
  - troubleshooting/common-problems.md
sources:
  - docs/install-on-mac.md
  - scripts/install-vaultops.sh
  - src/app/UpdateSection.tsx
  - docs/stopgaps.md
---

# Install and update VaultOps

VaultOps is not in the App Store and has no download yet. You build it on your
Mac from the VaultOps code folder with an install script. The same script
updates it, and Settings has buttons that run the script for you.

> **Note:** This way of installing is temporary. It will be replaced by signed
> releases with a built-in updater (see the [roadmap](../roadmap.md)).

## Before you start

- A Mac, and a copy of the VaultOps code folder (a "checkout" of its repository).
- The tools the build needs (Node.js and Rust), as described in the
  repository's `README.md` and `CONTRIBUTING.md`.
- The first build takes several minutes.

## Install

1. Open Terminal and go to the VaultOps code folder.
2. Run:

   ```bash
   bash scripts/install-vaultops.sh
   ```

3. Wait for the build. The script installs **VaultOps.app** in `/Applications`
   (or `~/Applications`) and prints the version it installed.
4. Open VaultOps from your Applications folder.

The script updates the code folder to the newest `main` first when it can. If
you are offline, or the folder has local changes or is on another branch, it
builds the folder as it is. To skip the update check, run
`bash scripts/install-vaultops.sh --no-pull`.

## Update from inside the app

1. Open **Settings → General**. The **Updates** part shows which version is
   **Running now** (Main or Development, its short code and when it was built).
2. It checks for new versions by itself. Click **Check for updates** to check again.
3. Each of the two rows, **Main** and **Development**, shows a status:
   **Up to date**, **Update available**, **Not installed** or **Not set up yet**.
4. Click **Update** on the row you're running, or **Switch to Development** /
   **Switch to Main** on the other row. VaultOps asks first.
5. You can keep working while it builds. When it's ready, VaultOps saves your
   open notes, quits, installs the new version and opens again.

If the build fails, the status line shows the script's last line and the
installed app is left as it was.

## Roll back to the previous version

Each successful update keeps one previous copy.

1. Quit VaultOps normally.
2. In your Applications folder, rename `VaultOps.app` to `VaultOps (new).app`.
3. Rename `VaultOps (previous).app` to `VaultOps.app` and open it.

## Limits and known issues

- The update buttons only work for an app built by the install script from a
  code folder that is still in the same place.
- If the code folder has unsaved changes, nothing is built.
- The check for updates has no time limit; on a very slow network it may keep
  saying "Checking…".
- An app you build with the script has its own settings, separate from a
  development copy. On its first launch it may ask you to open your vault again.
  Your vault and notes are never changed by installing.

## Related

- [Create or open a vault](open-a-vault.md)
- [Settings reference](../settings-and-appearance/settings-reference.md)
- The full technical guide: `docs/install-on-mac.md` in the repository
