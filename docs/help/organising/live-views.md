---
title: Live views
summary: Insert a table of the notes that match a rule (a folder, a tag, a type or a property) that updates by itself and can be edited in place.
section: organising
last_reviewed: 2026-12-01
related:
  - organising/properties.md
  - organising/tags.md
  - editor/tables-and-databases.md
sources:
  - src/editor/live-view/live-view.tsx
  - src/editor/live-view/rule-editor.tsx
  - src/core/views/
---

# Live views

A live view is a table inside a note that lists *other* notes: every note in a
folder, every note tagged `book`, every task whose Status is Open. It updates by
itself as notes are added or changed.

> **Tip:** A [database block](../editor/tables-and-databases.md#database-blocks)
> is a table whose rows live inside one note. A live view is a table of separate
> notes.

## Add a live view

1. Type `/view` (or choose **Live view** in the [slash menu](../editor/slash-menu.md)).
2. A table appears, showing the notes in the same folder as this note, sorted
   by title, with a Tags column.
3. Click the view's name (**View name**) to rename it.

Click a note's name in the table to open it.

## Choose which notes it shows

Click **Edit view**. Everything is chosen from menus; there's no query language
to learn.

1. Under **Show notes**, click **Add condition** and pick one:
   - **Folder** (with **Include subfolders**),
   - **Has tag** or **Does not have tag** (with **Include sub-tags**),
   - **Type**,
   - **Links to** or **Linked from** a note,
   - or any property, with choices that suit its kind: text that contains or is
     a value, numbers less or greater than a value, dates before or after a day
     or within today, this week or the next few days, a ticked checkbox, a choice
     that is one of several, or empty and not empty.
2. Set **Match** to **all** (every condition must be true) or **any**.
3. Under **Sort**, choose **Sort by** and, if you like, **Then by**, each
   **Ascending** or **Descending**.
4. Under **Group and layout**, choose **Group by** (tag, type or a property).
   The table then shows a heading and a count for each group.
5. Under **Columns**, tick the properties to show.

Every change can be undone and is saved like any other edit.

## Edit notes from the view

Click a cell to change that note's property. The change is saved to the note
at once, and its Properties panel updates if it's open. Filling an empty cell
adds that property to the note. If a change can't be saved, the old value comes
back with a short "Not changed: …" message.

## Good to know

- The view never lists the note it's in, or anything hidden (the trash, templates).
- Sorting ignores capitals and accents and puts numbers in order ("Note 9"
  before "Note 10"). Empty values go last.
- A note without a property counts as empty for it; a missing checkbox counts as unticked.
- Past 200 notes, a **Show more** button appears.
- A condition still waiting for a value shows "Needs a value" and is ignored
  until you fill it in. A condition on a property no note has shows "Property
  missing" and matches nothing.

## Limits and known issues

- Only the **Table** layout is built. **Board**, **Gallery** and **Calendar**
  are listed in **Layout** and show as a table for now.
- The first rule is fixed to the folder the note was in when you made the view;
  moving the note doesn't change it. Use **Edit view** to change it.
- Read-only notes and the Type column can't be edited from the view.
- Type choices show the type's id rather than its name.
- Select and list values show as plain grey chips.
- Turn live views off in **Settings → Features → Live views**.

## Related

- [Properties](properties.md)
- [Tags](tags.md)
- [Tables, databases and charts](../editor/tables-and-databases.md)
