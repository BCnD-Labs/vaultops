---
title: Slash menu
summary: Type / on a line to insert any kind of block. This page lists every item and the words that find it.
section: editor
last_reviewed: 2026-12-02
related:
  - editor/formatting.md
  - editor/text-blocks.md
  - settings-and-appearance/features.md
sources:
  - src/editor/slash-items.ts
  - src/editor/slash-menu.ts
  - src/app/SlashMenuSettings.tsx
---

# Slash menu

Type `/` in a note to open the slash menu. It lists every block you can insert,
grouped as **Write**, **Organise**, **Plan**, **Visual** and **Media**.

<!-- TODO(screenshot): images/editor/slash-menu.png
     The slash menu open on an empty line, showing Recent and Write. -->

## Insert a block

1. On an empty line (or anywhere in a line), type `/`.
2. Keep typing to filter, for example `/tab` for **Table**.
3. Use `↑` `↓` to pick, then press `Enter`. Or click an item.
4. Press `Esc` to close the menu without inserting anything.

## Choose and order what the menu shows

Too many blocks you never use? Open **Settings → Editor → Slash menu**.

- **Untick a block** to move it out of the main list. Unticked blocks wait
  under **Show more…** at the bottom of the menu: choose it (click, or `↓` to
  it and `Enter`) and they appear under **More**; the row then reads **Show
  less**. Each time you type `/` the menu starts folded again.
- **Typing still finds every block**, ticked or not: `/quote` finds **Quote**
  even when it's unticked.
- **Reorder** by dragging a block within its group, or with its ↑ ↓ arrows.
  The arrows beside a group's name move the whole group.
- **Reset order** puts everything back the way it was.

Blocks switched off in **Settings → Features** don't show in the menu at all;
the list marks them **Off in Features**. Your
[custom blocks](text-blocks.md#custom-blocks) always show after the built-in ones.

## How filtering works

- Capital letters and accents don't matter.
- The best match comes first: an exact name, then a name that starts with what
  you typed, then a word in the name, then a search word (listed below).
- It forgives skipped letters: `/cllt` finds **Callout**.
- With nothing typed after `/`, your five most recent picks show first under
  **Recent**. They also stay in their usual group.

## Every item

Items marked with a feature name disappear when that feature is switched off in
[Settings → Features](../settings-and-appearance/features.md). Notes that
already use them keep working.

### Write

| Item | What it inserts | Also found by | Typing shortcut |
| --- | --- | --- | --- |
| **Text** | A plain paragraph. | paragraph, plain | |
| **Heading 1** to **Heading 6** | A heading of that level. | h1 to h6, title, subtitle, subheading | `#` to `######` and a space |
| **Codeblock** | A [code block](code-math-and-plots.md). | snippet, pre | ` ``` ` |
| **Math block** (Math) | An [equation](code-math-and-plots.md#math-blocks). | math, equation, formula, latex, fraction | |
| **Quote** | A quote. | blockquote, cite | `>` and a space |
| **Callout**, **Callout: info**, **Callout: tip**, **Callout: warning**, **Callout: danger** | A [callout](text-blocks.md#callouts) box. | callout, box, admonition | |

### Organise

| Item | What it inserts | Also found by | Typing shortcut |
| --- | --- | --- | --- |
| **Bulleted list** | A bulleted list. | bullet, list, ul | `-` and a space |
| **Numbered list** | A numbered list. | number, list, ol | `1.` and a space |
| **Divider**, **Divider: dashed**, **Divider: dotted**, **Divider: thick** | A line across the note. | rule, line, hr, separator | `---` |
| **Dropdown** | A [block that folds open and closed](text-blocks.md#dropdowns). | collapse, expand, fold, details, accordion | |
| **Toggle heading 1**, **Toggle heading 2** | A heading that folds its content away. | collapse, fold, dropdown, heading | |
| **Toggle** | An [on/off switch](text-blocks.md#toggles) around blocks. | switch, on, off, dim, done | |
| **2 columns**, **3 columns** | [Columns](text-blocks.md#columns) side by side. | columns, layout, side by side | |
| **Link** | Types `[[` to [link a note](links-and-connections.md). | note, canvas, resource, reference, wiki | `[[` |
| **Mention a resource** | Types `@` to [mention a resource](links-and-connections.md#mention-a-resource). | contact, person, at, resource | `@` |
| **Frame** (Canvas) | A [canvas frame shown in the note](../canvas/frames-and-presenting.md#show-a-frame-in-a-note). | canvas, embed | |
| **Button** (Button blocks) | A [button](buttons-forms-and-kanban.md#buttons). | action, command | |
| **Live view** (Live views) | A [live view](../organising/live-views.md) of matching notes. | query, filter, collection, notes, dashboard | |
| **Template** (Templates) | Inserts a [template](../organising/templates.md). | insert, starter, snippet, boilerplate | |

### Plan

| Item | What it inserts | Also found by |
| --- | --- | --- |
| **Task** | A task line with a checkbox. | todo, checkbox, check |
| **Table** | A [simple table](tables-and-databases.md#simple-tables), 3 × 3 with a header row. | grid, rows, columns, spreadsheet |
| **Database** (Database blocks) | A [database block](tables-and-databases.md#database-blocks). | db, records, collection, properties |
| **Quick kanban** (Quick kanban) | A [kanban board](buttons-forms-and-kanban.md#quick-kanban). | board, cards, kanban |
| **Form** (Forms) | A [form](buttons-forms-and-kanban.md#forms). | fields, properties, input, questionnaire, create note |
| **Date** | Today's date as a small chip. | today, calendar, day |
| **Table of contents** | A [list of the note's headings](text-blocks.md#table-of-contents). | toc, contents, outline |

### Visual

| Item | What it inserts | Also found by |
| --- | --- | --- |
| **Flowchart**, **Sequence diagram**, **Mind map**, **Timeline**, **Gantt chart**, **Pie chart** (Diagrams) | A [Mermaid diagram](diagrams-and-music.md#diagrams) with a small working example. | mermaid, diagram |
| **Chart** (Charts) | A [chart](tables-and-databases.md#charts) from a database block in the note. | graph, bar, line, pie, visualize |
| **Function plot** (Function plots) | A [graph of a formula](code-math-and-plots.md#function-plots). | graph, plot, function, formula, equation, curve |

### Media

| Item | What it inserts | Also found by |
| --- | --- | --- |
| **Image** (Images) | Opens a file picker to [add a picture](images-covers-and-icons.md). | picture, photo, screenshot, attachment |
| **Guitar tab** (Music) | A [guitar tab block](diagrams-and-music.md#guitar-tab) with a short riff. | tab, guitar, bass, music, riff |
| **Sheet music** (Music) | A [sheet music block](diagrams-and-music.md#sheet-music) with a short tune. | abc, music, notation, score, staff, tune |

## Limits and known issues

- **2 columns** and **3 columns** only appear on a line of the note itself, not
  inside another block (a column, list, callout, table and so on).
- Some items are hidden where they can't work, for example inside a database
  row's page.
- A switch flipped in Settings → Features takes effect the next time the menu opens.

## Related

- [Formatting text](formatting.md)
- [Headings, lists, callouts and other text blocks](text-blocks.md)
- [Turn features on and off](../settings-and-appearance/features.md)
