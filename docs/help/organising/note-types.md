---
title: Note types
summary: Give a note a type such as Book or Person, with its own fields, folder and template.
section: organising
last_reviewed: 2026-12-01
related:
  - organising/properties.md
  - organising/resources.md
  - organising/templates.md
sources:
  - src/app/TypeRow.tsx
  - src/core/types/apply.ts
  - src/core/types/new-note.ts
  - src/core/resources/resources.ts
---

# Note types

A **type** describes a kind of note: a Book has an Author and a Status, a
Person has a Phone. Types are shared with the [Resource manager](resources.md):
the same Book type is used for book cards and for book notes.

## Give a note a type

1. In the note's properties, use the type chip (**Note type**; it says
   **No type** until you pick one).
2. Pick a type.

The type's fields are added as [properties](properties.md), first and in the
type's order. Only missing fields are added: a value you already have is never
overwritten, and the note's text isn't touched. If a property with the same
name holds a different kind of value, it's kept and marked as not matching the type.

To remove the type, use the same chip. All the values stay as ordinary properties.

## Make a new note of a type

- Right-click a folder and choose **New Book** (or any type), or
- in the [command bar](../getting-started/command-bar.md), under **New from a
  type**, choose **New Book**.

A short dialog asks for the type's fields. The note is made in the type's own
folder if it has one (otherwise the folder you right-clicked), starts from the
type's template if it has one, and is called "Untitled Book" unless the
template sets a title.

## Add the type's template to an existing note

Click **Insert the type's template** to add the template's content to a note
that already has the type. Only what's missing is added.

## Create and edit types

Types are made and edited in the [Resource manager](resources.md): add a type,
add or remove fields, and choose each field's kind (Text, Long text, Date,
Link, Number, Select, Checkbox or List).

## Limits and known issues

- Type choices in live view conditions show the type's id for now, not its name.
- A type can have an icon, a home folder and a template, but the Resource manager
  doesn't have controls for these yet.
- Setting the type of many notes at once isn't possible yet.

## Related

- [Properties](properties.md)
- [Resource manager](resources.md)
- [Templates](templates.md)
