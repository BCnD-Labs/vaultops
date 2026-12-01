---
title: Code, math and function plots
summary: Code blocks with line numbers and highlights, equations you edit visually, and graphs of formulas.
section: editor
last_reviewed: 2026-12-01
related:
  - editor/diagrams-and-music.md
  - settings-and-appearance/settings-reference.md
sources:
  - src/editor/code-language.ts
  - src/editor/code-highlight.ts
  - src/editor/math-block.tsx
  - src/editor/plot-block.tsx
  - src/core/plot/
---

# Code, math and function plots

## Code blocks

Insert **Codeblock** from the [slash menu](slash-menu.md), or type ` ``` `.

- **Language:** pick one from the block's language menu: Plain text, Bash, C,
  C++, CSS, Go, HTML, Java, JavaScript, JSON, Markdown, Python, Rust, SQL,
  TypeScript or YAML. The code is coloured to match.
- **Copy:** point at the block and click **Copy** to copy the code. Line numbers
  are never copied.
- **Wrap:** click **Wrap** to wrap long lines instead of scrolling sideways. The
  choice is saved with the block.
- **Line numbers:** shown beside each line.
- **Highlight lines:** click a line's number to highlight that line; click again
  to clear it. `⇧`-click highlights every line from the last one you clicked.
  Highlights are saved with the note.

Each of the last three can be turned off in **Settings → Editor → Code blocks**
(**Line numbers in code blocks**, **Wrap option in code blocks**, **Line
highlight in code blocks**). Turning them off hides them without changing your notes.

> **Note:** Highlights stay on line *numbers*. If you add a line above a
> highlighted line, the highlight stays on the same number. Highlights for lines
> that no longer exist are removed when you edit the code.

Mermaid diagrams, guitar tab and sheet music are special kinds of code block;
see [Diagrams and music](diagrams-and-music.md).

## Math blocks

Insert **Math block** from the slash menu (or search `equation`, `formula`,
`latex`).

1. The block opens for editing. Type your equation with the visual math editor
   (fractions, roots and symbols are laid out as you type), or type LaTeX.
2. Press `Esc`, or arrow out of either edge, to leave the block.
3. Click it again to edit.

The equation is saved in the note as plain LaTeX text, so the file stays
readable. `Backspace` in an empty math block removes it. While you're inside
the equation, `⌘Z` undoes within it.

Turn math blocks off in **Settings → Features → Math**.

## Function plots

Insert **Function plot** from the slash menu (or type `/plot`).

1. Type a formula, such as `y = x^2` or `sin(x)`.
2. Add up to four formulas, separated by `;` or new lines.
3. Change the left and right ends of the x range if you want (−10 to 10 by default).

A typo shows a plain message, such as "I don't know 'foo'", and the last good
graph stays on screen.

How formulas are read:

- `2x`, `x(x+1)` and `2pi` multiply.
- Functions need brackets: `sin(x)`, not `sin x`.
- `1e3` means 1000.
- A backwards or empty range goes back to −10 to 10.

The note keeps only the formula and the range, never the drawn graph. Turn
plots off in **Settings → Features → Function plots**.

## Limits and known issues

- Very long math (over 10,000 characters) is shown as plain text and kept as it is.
- A function plot's formula isn't searchable yet.
- On a canvas, code cards show the first 100 lines of a long code block and say
  how many more there are.

## Related

- [Diagrams and music](diagrams-and-music.md)
- [Settings reference](../settings-and-appearance/settings-reference.md)
