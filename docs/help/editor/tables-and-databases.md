---
title: Tables, databases and charts
summary: Simple tables for text, database blocks with typed columns and row pages, and charts drawn from a database's numbers.
section: editor
last_reviewed: 2026-12-01
related:
  - organising/live-views.md
  - organising/properties.md
sources:
  - src/editor/table-controls.ts
  - src/editor/TableControls.tsx
  - src/editor/database/database.tsx
  - src/editor/database/model.ts
  - src/editor/database/RowPeek.tsx
  - src/editor/chart-block.tsx
  - src/core/charts/data.ts
---

# Tables, databases and charts

VaultOps has two kinds of table inside a note:

- A **Table** is a simple grid of text, like in a word processor.
- A **Database** is a table whose columns have types (number, date, checkbox
  and so on), whose rows each have their own page, and which you can sort.

A **Chart** draws a bar or pie chart from a database's numbers.

> **Tip:** To see a table of *other notes* (for example every note tagged
> `book`), use a [live view](../organising/live-views.md) instead.

## Simple tables

Insert one with **Table** in the [slash menu](slash-menu.md). It starts with
three rows and three columns, the first row as headers.

- Click **Add row** or **Add column** at the table's edges to grow it.
- Right-click a cell for **Insert row above**, **Insert row below**,
  **Insert column left**, **Insert column right**, **Delete row**,
  **Delete column**, **Toggle header row** and **Delete table**.

## Database blocks

Insert one with **Database** in the slash menu.

<!-- TODO(screenshot): images/editor/tables-and-databases-database.png
     A database block with a few typed columns and one row page open. -->

### Add columns and rows

1. Click **Property** at the end of the header row and pick a type:
   **Text**, **Number**, **Select**, **Multi-select**, **Date**, **Checkbox**,
   **URL**, **Status** or **Progress**. The first column is always the row's name.
2. Click **New row** to add a row.
3. Click a cell to fill it in.

### Change a column

Click a column's header for its menu: rename it, change its **Type**,
**Sort ascending**, **Sort descending**, **Move left**, **Move right** or
**Delete column**. Clear a sort with **Clear sort**.

### Open a row's page

Every row has a page for longer notes.

1. Click the row's **Row menu** (⋯) and choose **Open**.
2. The row's page opens beside the table. It shows the row's values and a space
   to write. Close it with its close button or `Esc`.

Choose **Delete row** in the same menu to remove the row.

### Turn a row into a note

1. Open the row's page.
2. Click **Turn into note**.

A note is made next to the note that holds the database, with the row's name as
its title and the row's page as its content. The row stays in the table, with
a small note icon, and its page now says which note it is, with **Open note**
and **Unlink**. The row's name and the note's title stay the same from then on:
rename either and the other follows.

If the note is deleted or in the trash, the row says **Note not found** and can
be unlinked. Restoring the note brings the link back.

## Charts

1. Add a database block with some numbers to the note.
2. Insert **Chart** from the slash menu (Visual).
3. Choose the **Table**, the column with the **Labels**, and the column or
   columns with numbers.
4. Pick **Bar chart** or **Pie chart**.
5. If labels repeat, choose how to **Combine** them: add up, average, or count.

The chart redraws as the table changes and follows your theme. Point at a bar
or slice to see its value.

## Limits and known issues

- Databases and columns can only be at the top level of a note, not inside
  another block.
- A database block can be sorted but has no filter. Use a
  [live view](../organising/live-views.md) to filter notes by their properties.
- A row's page can't hold columns or another database.
- Only the name is shared between a row and its note, not its other values.
- Charts have no line chart yet. A pie chart uses the first number column and
  groups anything past eight slices into "Other".
- If the chart's table is deleted, the chart shows "This chart's table is gone".
- Turn database blocks or charts off in
  [Settings → Features](../settings-and-appearance/features.md); existing ones still show.

## Related

- [Live views](../organising/live-views.md)
- [Properties](../organising/properties.md)
