---
title: Themes and appearance
summary: Choose a theme and light or dark mode, set an accent colour and fonts, fine-tune every part of the theme, or add your own CSS.
section: settings-and-appearance
last_reviewed: 2026-12-01
related:
  - settings-and-appearance/settings-reference.md
sources:
  - src/ui/themes/index.ts
  - src/app/SettingsScreen.tsx
  - src/app/settings.ts
  - src/ui/style-tokens.ts
  - docs/theming.md
---

# Themes and appearance

## Choose a theme

1. Open **Settings → Themes**.
2. Pick a **Theme** from the list. Each shows a small colour swatch.
3. Next to it, choose **Light**, **Dark** or **System** (follow macOS).

| Theme | What it's like |
| --- | --- |
| **Mac flat** | The default: flat, with a blue accent. |
| **Graphite** | Warm greys with a neutral grey accent. |
| **Refined** | Raised panels and cards with soft depth, sunken inputs, and a Google-style blue accent. |
| **High contrast** | Near-black and white, thick borders and focus rings, with at least 7:1 text contrast. |
| **Daylight** | For a screen in bright sun: mid-dark grey surfaces, near-white text, clear borders, a strong blue accent. |
| **Cards**, **Clean**, **Glass**, **Cosmos**, **Arcade** | More looks to try; pick one and see. |

Every theme has a light and a dark mode.

<!-- TODO(screenshot): images/settings-and-appearance/themes-picker.png
     Settings → Themes with the theme list open. -->

## Accent colour, mode and fonts

In **Settings → Appearance**:

- **Mode**: Light, Dark or System.
- **Accent color**: the colour of buttons, focus rings and highlights. Leave it
  empty to use the theme's. If your colour would be hard to see in the current
  mode, VaultOps shows a lighter or darker shade of it and says so; your saved
  colour doesn't change.
- **Interface text size** and **Titles, tags and headings** (font).
- **Reduce motion**: turns off animations. VaultOps also follows macOS's own
  Reduce motion setting.

The editor's font, line spacing, width and text sizes are in **Settings → Editor**.

## Fine-tune the theme

**Settings → Themes** lets you change almost every part of the current theme:
corner roundness, spacing, row height, list indents, quote and callout bars,
code text size, and the colour of each part of the editor. See the
[Settings reference](settings-reference.md#themes) for the full list.

- Colours are set separately for light and dark mode: the ones shown are for the
  mode you're in.
- **Reset** *mode* **colors** puts that mode's colours back to the theme's.

## Custom CSS

**Settings → Themes → Custom CSS** applies your own CSS on top of the theme and
all the settings above. It can change any theme variable, for example:

```css
:root { --primary: tomato; }
```

Links to the internet (`@import`, `url()`) are left out, so a theme can never
load anything from the web.

## Limits and known issues

- Themes can't be imported from a file yet. Adding a new built-in theme is a
  code change (see `docs/theming.md` in the repository).

## Related

- [Settings reference](settings-reference.md)
