---
title: Buttons, forms and quick kanban
summary: Blocks that do something: buttons that run commands or templates, forms that fill properties or create notes, and a kanban board inside a note.
section: editor
last_reviewed: 2026-12-01
related:
  - organising/templates.md
  - organising/properties.md
  - planner-and-journal/planner.md
sources:
  - src/editor/button-block.tsx
  - src/core/buttons.ts
  - src/editor/form-block.tsx
  - src/core/notes/forms.ts
  - src/editor/kanban-block.tsx
  - src/core/kanban.ts
---

# Buttons, forms and quick kanban

## Buttons

A button block does one thing when you click it, and never on its own (not when
a note opens or is pasted).

1. Insert **Button** from the [slash menu](slash-menu.md).
2. Type its label.
3. Click its gear (**Edit button**) and choose what it does:
   - **Run a command**: one of the app's commands that makes sense from a note
     (for example **Open History** or **Toggle reading view**).
   - **Insert a template**: inserts the chosen [template](../organising/templates.md)
     right below the button.
   - **New note from a template**: makes a note from the chosen template and opens it.

If its command or template is removed later, the button says so instead of
doing nothing. In a read-only note, **Insert a template** is disabled.

Turn buttons off in **Settings → Features → Button blocks**.

## Forms

A form is a small set of fields. It works in one of two modes.

1. Insert **Form** from the slash menu.
2. Click its gear (**Form settings**), choose a **Mode** and add fields. A field
   can be text, number, date, a choice (**Select**), a checkbox or a list.

### Fill this note

The fields *are* the note's own [properties](../organising/properties.md).
Filling the form fills the Properties panel, and changing the Properties panel
changes the form. Nothing is stored twice.

### Create a note

Pick a **Template** and a **Folder**. Fill in the fields and press **Create**: a
new note is made from the template, with your answers as its properties, and
the form clears. If creating fails, your answers stay.

The new note's title comes from the template's title pattern, or else a field
called "Title" or "Name", or else the first text answer.

Turn forms off in **Settings → Features → Forms**.

## Quick kanban

A quick kanban is a board of cards in columns, saved inside the note.

1. Insert **Quick kanban** from the slash menu (under **Plan**).
2. **Columns:** add one with **Add column**; rename it by clicking its title;
   drag to reorder; delete it with **Delete column** (only when it's empty, so
   no card is lost by accident).
3. **Cards:** add one with **Add card**; click to edit its text; give it a
   colour (**Card colour**); drag it within or between columns; delete it with
   **Delete card**.

From the keyboard: with a card selected, `⌥` and an arrow key moves the card,
and `Delete` deletes it. Undo works as normal.

Turn it off in **Settings → Features → Quick kanban**.

> **Note:** A quick kanban's cards live inside the note. To see other notes as
> cards or rows, use a [live view](../organising/live-views.md). For tasks with
> due dates, use the [Planner](../planner-and-journal/planner.md).

## Limits and known issues

- On a canvas card, a form shows a note saying forms work in a note's own page.
- Create mode only puts notes in a folder that already exists.

## Related

- [Templates](../organising/templates.md)
- [Properties](../organising/properties.md)
- [Live views](../organising/live-views.md)
