---
title: Formatting text
summary: Make text bold, highlight it in colour, mark keys and code, and use typing shortcuts.
section: editor
last_reviewed: 2026-12-01
related:
  - editor/slash-menu.md
  - settings-and-appearance/keyboard-shortcuts.md
sources:
  - src/editor/FormatBar.tsx
  - src/core/settings/shortcuts.ts
  - src/editor/list-nesting.ts
  - src/editor/divider.ts
---

# Formatting text

Select some text and a small formatting bar appears above it. Every button
shows its shortcut when you point at it.

<!-- TODO(screenshot): images/editor/formatting-bar.png
     The formatting bar over selected text, with the highlight colour picker open. -->

## Format selected text

| Button | Shortcut | What it does |
| --- | --- | --- |
| **Bold** | `⌘B` | Bold text. |
| **Italic** | `⌘I` | Italic text. |
| **Underline** | `⌘U` | Underlined text. |
| **Strikethrough** | `⌘⇧S` (see known issues) | Struck-through text. |
| **Highlight** | `⌘⇧H` | A coloured background. |
| **Code** | `⌘E` | Inline code in a fixed-width font. |
| **Keyboard key** | `⌘⌥K` | Shows text as a key, like `Ctrl` or `Enter`. |
| **Subscript** | `⌘,` | Lowered small text, as in H₂O. |
| **Superscript** | `⌘.` | Raised small text, as in x². |

Press the same shortcut again to remove the formatting.

## Highlight in colour

Highlights come in six colours: yellow, green, blue, pink, orange and purple.

1. Select text.
2. Click **Highlight** for yellow, or open **Highlight colour** next to it and
   pick a colour.

Every highlight in the open note is listed in the right sidebar's
**Highlights** tab. Filter by colour there, and click one to jump to it. The
tab can be switched off in **Settings → Features → Highlights tab**.

## Typing shortcuts

Type these at the start of an empty line:

| Type | You get |
| --- | --- |
| `#` to `######` and a space | Heading 1 to 6 |
| `-`, `+` or `*` and a space | Bulleted list |
| `1.` and a space | Numbered list |
| `>` and a space | Quote |
| ` ``` ` | Code block |
| `---` | Divider |
| `[[` | Link to a note (anywhere in a line) |
| `@` | Mention a resource (anywhere in a line) |
| `/` | The [slash menu](slash-menu.md) (anywhere in a line) |

## Tips

- Everything the formatting bar can do also works from the keyboard, so you
  can format without leaving the keys.
- Colours of highlights follow your theme, so they stay readable in light and
  dark mode.

## Limits and known issues

- `⌘⇧S` is shown for **Strikethrough** in the formatting bar, but it is also
  the shortcut for **Send block to…** (see [Send to](send-to.md)). Until this
  is sorted out, use the formatting bar button for strikethrough.
- There is no link button in the formatting bar: links to notes are made with
  `[[`. Web addresses can't be turned into clickable links yet.

## Related

- [Slash menu](slash-menu.md)
- [Keyboard shortcuts](../settings-and-appearance/keyboard-shortcuts.md)
