---
title: Properties
summary: Add typed fields to a note, such as a date, a number, a status or a checkbox.
section: organising
last_reviewed: 2026-12-01
related:
  - organising/note-types.md
  - organising/live-views.md
  - editor/buttons-forms-and-kanban.md
sources:
  - src/app/PropertiesPanel.tsx
  - src/app/PropertiesBlock.tsx
  - src/app/PropertySettings.tsx
  - src/app/property-meta.ts
  - src/core/notes/properties.ts
---

# Properties

Properties are named fields on a note: a **Due** date, a **Status**, a number
of **Pages**. They show under the note's title and in the right sidebar's
**Properties** tab, and you can sort and filter notes by them in a
[live view](live-views.md).

## Property types

| Type | Holds |
| --- | --- |
| **Text** | A line of text. |
| **Number** | A number. |
| **Date** | A date, picked from a calendar. |
| **Checkbox** | Ticked or not. |
| **List** | Several short values. |
| **Select** | One choice from a list of options you define (a status, for example). |

## Add a property

1. Click **Add property** and pick a type.
2. The property is added straight away, named after its type (**Date**,
   **Date 2**, …), and its settings open.
3. Give it a **Name**. For a **Select**, add its **Options**.
4. Fill in the value.

## Change or remove a property

Click a property's icon (or the gear, **Property settings**, in the Properties
tab) to change its **Name**, **Type** or **Options**, or to **Remove** it.

- Changing a text property to **Select** keeps its value and adds it to the options.
- A select value that isn't one of the options is kept and shown as "not an option".

## Properties and types

If the note has a [type](note-types.md), the type's fields come first, in its
order, and the rest are under **Other properties**.

## Tips

- A [form](../editor/buttons-forms-and-kanban.md#forms) in "Fill this note" mode
  edits the same properties from inside the note.
- Edit properties of many notes at once from a [live view](live-views.md).

## Limits and known issues

- Tags are kept separately from properties; see [Tags](tags.md).
- Select options have no colours.
- Turn the Properties tab off in **Settings → Features → Properties tab**. The
  properties under the title still show.

## Related

- [Note types](note-types.md)
- [Live views](live-views.md)
