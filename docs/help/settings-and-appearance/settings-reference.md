---
title: Settings reference
summary: Every setting in the Settings window, section by section, with its choices and default.
section: settings-and-appearance
last_reviewed: 2026-12-01
related:
  - settings-and-appearance/settings-window.md
  - settings-and-appearance/features.md
  - settings-and-appearance/themes-and-appearance.md
sources:
  - src/app/settings.ts
  - src/core/settings/registry.ts
  - src/app/SettingsScreen.tsx
  - src/ui/style-tokens.ts
  - src/ui/appearance.ts
  - src/ui/fonts.ts
---

# Settings reference

The sections below follow the order of the Settings window. Defaults are in
*italics*. Choices that say **Theme** or **Match theme** use the current theme's
own value.

## General

- **Version**: the build this copy of VaultOps came from.
- **Updates**: see [Install and update VaultOps](../getting-started/install-and-update.md).

## Editor

| Setting | Choices |
| --- | --- |
| **Editor font** | *Match theme*, Atkinson Hyperlegible |
| **Line spacing** | *Theme*, Compact, Comfortable, Roomy |
| **Editor width** | *Match theme*, Narrow, Standard, Wide, Extra wide |
| **Spellcheck** | *On*: underline misspelled words with the Mac's spellchecker |
| **Line numbers in code blocks** | *On* |
| **Wrap option in code blocks** | *On*: a Wrap button on each code block |
| **Line highlight in code blocks** | *On*: click a line number to highlight it |
| **Text size** | Pixel sizes for **Body** and **Heading 1** to **Heading 6** (8 to 96). Empty uses the theme's. |

## Appearance

| Setting | Choices |
| --- | --- |
| **Mode** | Light, Dark, *System* |
| **Accent color** | Any colour, or *empty* for the theme's. If your colour is hard to see in the current mode, VaultOps shows a lighter or darker shade of it and says so. |
| **Reduce motion** | *Off*. On turns off animations such as menus and folders sliding open. |
| **Interface text size** | *Theme*, Small, Medium, Large, Larger |
| **Titles, tags and headings** | *Match theme*, Inter, Sora |

## Interface

| Setting | Choices |
| --- | --- |
| **Show status bar** | *On* |
| **Word and character count** | *On*, in the status bar |
| **Calendar** | *Title bar*, Sidebar |
| **Sidebar calendar position** | *In the planner*, Below the tools (when the calendar is in the sidebar) |

## Features

A switch for each optional part of VaultOps. See
[Turn features on and off](features.md).

## Themes

- **Theme** and **Mode**: see [Themes and appearance](themes-and-appearance.md).
- **Shape and spacing**: **Corner roundness**, **Gap between panels**, **Button
  and field height**.
- **Window and sidebars**: **Row height**, **Uppercase section labels**, and the
  **Background (frame and side panels)** colour.
- **Editor**: **Space between blocks**, and colours for the editor background,
  text, bold, italic, highlighted text and text selection.
- **Headings**: **Heading weight** and heading colour.
- **Lists**: **Indent per level**, **Space between items**, **Indent guides**,
  and colours for bullets and guides.
- **Quotes**: **Bar width** and colours for quote text, bar and background.
- **Callouts**: **Bar width**, **Tinted background**, and a colour for each callout kind.
- **Code**: **Code text size** and colours for code background and text.
- **Custom CSS**: your own CSS on top of everything.

Each choice starts at **Theme**. Colours apply to the mode you're in; switch
mode under Appearance to set the other one. **Reset** *mode* **colors** puts
that mode's colours back to the theme's.

## Canvas

| Setting | Choices |
| --- | --- |
| **Snap** | *Off*, Grid, Other cards, Both. The canvas toolbar changes the same setting. |

## Planner & Logs

| Setting | Choices |
| --- | --- |
| **Week starts on** | *Sunday*, Monday |
| **Morning check-in**, **Afternoon check-in**, **Evening check-in** | *On* |
| **Morning starts at**, **Afternoon starts at**, **Evening starts at** | A time |
| **Today, so far** | *On* |
| **Weekly review** | *On* |
| **Prompts** | *On* |
| **A scale dipping**, **A tag left alone**, **Overdue tasks**, **Journaling streak** | Your own wording for each journal prompt. *Empty* uses the default. |

See [Journal](../planner-and-journal/journal.md) and
[Daily check-ins](../planner-and-journal/check-ins.md).

## Templates & Resources

| Setting | Choices |
| --- | --- |
| **Date format** (for `{{date}}`) | *YYYY-MM-DD*, DD MMM YYYY, MMM D, YYYY, MM/DD/YYYY, DD/MM/YYYY |
| **Time format** (for `{{time}}`) | *24-hour (14:05)*, 12-hour (2:05 PM) |

## Shortcuts

Every rebindable shortcut. See [Keyboard shortcuts](keyboard-shortcuts.md).

## Files & Vault

| Setting | Choices |
| --- | --- |
| **Where new notes go** | *Selected folder*, Vault root, Folder below |
| **Folder for new notes** | A folder name, for example `_Inbox`. Used with **Folder below**. If it doesn't exist, notes go in the vault root. |

## History

| Setting | Choices |
| --- | --- |
| **Words** | *Plain*, Git. See [Plain and Git words](../version-control/plain-and-git-words.md). |
| **Save points** | **Turn on history** for this vault. See [Turn on history](../version-control/turn-on-history.md). |

## Advanced

- **Export and import**: see [The Settings window](settings-window.md#export-and-import-settings).

## Related

- [The Settings window](settings-window.md)
- [Turn features on and off](features.md)
- [Themes and appearance](themes-and-appearance.md)
