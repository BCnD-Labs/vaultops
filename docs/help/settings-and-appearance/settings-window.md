---
title: The Settings window
summary: Open Settings, find a setting by searching, and export or import your settings.
section: settings-and-appearance
last_reviewed: 2026-12-01
related:
  - settings-and-appearance/settings-reference.md
  - settings-and-appearance/keyboard-shortcuts.md
sources:
  - src/app/SettingsScreen.tsx
  - src/core/settings/registry.ts
---

# The Settings window

Settings opens as a window that floats beside your notes. It doesn't block
anything: keep it open, change a setting and see the change straight away.

## Open Settings

- Click the gear (**Settings**) at the bottom of the left sidebar, or
- choose **Focus Settings window** in the [command bar](../getting-started/command-bar.md).

Drag the window by its title bar and resize it from the corner; it remembers
where you left it. Press `Esc` to close it.

## Find a setting

- Pick a section on the left: **General**, **Editor**, **Appearance**,
  **Interface**, **Features**, **Themes**, **Canvas**, **Planner & Logs**,
  **Templates & Resources**, **Shortcuts**, **Files & Vault**, **History**,
  **Advanced**.
- Or type in **Search settings**. Every word you type must appear in the
  setting's name, description or section. Search also finds shortcuts.

Every change is saved the moment you make it. Values that aren't allowed are
never stored; the setting keeps its default instead.

## Export and import settings

In **Settings → Advanced → Export and import**:

- **Export settings** copies your settings as text (JSON) to the clipboard, and
  shows them in the box below in case copying isn't possible.
- To import, paste settings into the box and click **Import settings**, or
  **Choose a settings file**. Each setting is checked; anything unknown or not
  allowed is skipped, and VaultOps lists what it skipped and why.

## Good to know

- Settings are kept on this Mac, for VaultOps, not inside your vault. A few
  things that belong to the vault (pinned notes, row styles, template rules)
  are kept in the vault instead.
- An app installed with the install script keeps its own settings, separate
  from a development copy.

## Related

- [Settings reference](settings-reference.md)
- [Keyboard shortcuts](keyboard-shortcuts.md)
