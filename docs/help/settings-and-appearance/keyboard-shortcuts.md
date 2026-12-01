---
title: Keyboard shortcuts
summary: Every keyboard shortcut in VaultOps, and how to change the ones that can be changed.
section: settings-and-appearance
last_reviewed: 2026-12-01
related:
  - editor/formatting.md
  - getting-started/command-bar.md
sources:
  - src/core/settings/shortcuts.ts
  - src/app/ShortcutsSection.tsx
  - src/editor/FormatBar.tsx
---

# Keyboard shortcuts

Keys are written the way Settings shows them: `⌘` Command, `⇧` Shift,
`⌥` Option, `⌃` Control, `Esc` Escape.

## App shortcuts (you can change these)

| Shortcut | What it does | Where it works |
| --- | --- | --- |
| `⌘K` | Open the command bar | Anywhere |
| `⌘\` | Toggle the left sidebar | Anywhere, even in the editor |
| `⌘⇧\` | Toggle the right sidebar | Anywhere, even in the editor |
| none | Open Template manager | Anywhere, once a vault is open |
| none | Open Resource manager | Anywhere, once a vault is open |
| `⌘⇧S` | Send block to… | In a writable note |
| `⌘S` | Save open notes now | Anywhere |
| `⌘⇧G` | Frame selection | In a canvas with items selected |
| `⌘⇧P` | Present canvas frames | In a canvas |

Maintainer builds also have `⌘⇧D` to open the maintainer panel.

## Change a shortcut

1. Open **Settings → Shortcuts**.
2. Click the shortcut you want to change.
3. Press the new keys. `Esc` cancels; `Backspace` clears the shortcut.

Rules:

- A shortcut must include `⌘`, `⌃` or `⌥` (or be a function key), so typing
  still works.
- Two commands can't share a shortcut. If the keys are taken, VaultOps says
  which command has them; change or clear that one first.
- Each shortcut has a reset button to go back to its default.

Your shortcuts are part of the settings you can
[export and import](settings-window.md#export-and-import-settings).

## Editor shortcuts (fixed)

| Shortcut | What it does |
| --- | --- |
| `⌘B` | Bold |
| `⌘I` | Italic |
| `⌘U` | Underline |
| `⌘⇧H` | Highlight |
| `⌘E` | Inline code |
| `⌘⌥K` | Keyboard key |
| `⌘,` | Subscript |
| `⌘.` | Superscript |
| `Tab` | Nest a list item under the one above |
| `⇧Tab` | Move a list item out a level |
| `⌘⇧↑` / `⌘⇧↓` | Move a list item up or down |
| `⌘⌥←` | Move a block out of its parent |
| `⌘Z` | Undo |
| `⌘⇧Z` | Redo |

## Other keys worth knowing

| Keys | Where | What they do |
| --- | --- | --- |
| `/` | In a note | Open the [slash menu](../editor/slash-menu.md) |
| `[[` | In a note | Link a note |
| `@` | In a note | Mention a resource |
| `Tab` | While a word suggestion shows | Accept it |
| `⌥Enter` | On a note link | Open the floating preview |
| `⌘Enter` | In the Save point box | Make the save point |
| `⇧F10` | On a sidebar row or template | Open its menu |
| `←` `→` | On a tab | Move between tabs |
| `⌥⇧↑` / `⌥⇧↓` | On a pinned note | Move it up or down |
| `⌥` + arrows | On a kanban card | Move the card |
| `Space`, `1` to `4` | In Review | Flip a card, then rate it |
| `→` `Space` / `←` `⇧Space`, `Esc` | While presenting a canvas | Next, previous, stop |
| `Esc` | Menus, windows, pickers | Close |

## Limits and known issues

- `⌘⇧S` is also shown as the Strikethrough shortcut in the formatting bar. Use
  the formatting bar button for strikethrough.
- The command bar doesn't show each command's shortcut yet.

## Related

- [Formatting text](../editor/formatting.md)
- [Command bar](../getting-started/command-bar.md)
