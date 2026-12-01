---
title: Templates
summary: Save reusable starting points, insert them into notes, start new notes from them, and give folders a template.
section: organising
last_reviewed: 2026-12-01
related:
  - organising/template-placeholders.md
  - organising/note-types.md
  - editor/buttons-forms-and-kanban.md
sources:
  - src/app/TemplateManager.tsx
  - src/app/TemplatePicker.tsx
  - src/app/SaveTemplateDialog.tsx
  - src/app/TemplatePromptDialog.tsx
  - src/core/notes/templates.ts
  - src/core/notes/template-rules.ts
---

# Templates

A template is a note you reuse: a meeting agenda, a book review, a weekly plan.
You can insert it into a note, start a new note from it, or make it the
starting point for every new note in a folder. Templates can fill in dates and
ask you questions (see [Template placeholders](template-placeholders.md)).

Templates are kept in the vault, in `.vaultops/templates/`, so they don't clutter
your notes, search or tags.

## Make a template

From a note you already have:

1. Open the note.
2. Click **Note actions** (⋯) and choose **Save as template…**.
3. Type a **Template name** and click **Save**. If the name is taken, you can
   **Replace** that template or **Choose another name**.

Or in the Template manager (below), click **New template**.

## Insert a template into a note

1. On an empty line, type `/template` (or choose **Template** in the slash menu).
2. Pick a template from the list (**Search templates** to filter).
3. If the template asks questions, answer them and click **Continue**, or press
   `Enter`. `Esc` cancels and inserts nothing.

The template is inserted at your cursor, in place of the empty line.

## Start a new note from a template

- In the Template manager, select a template and click **New note from this
  template**. The note is named after the template and made where new notes go.
- A [button](../editor/buttons-forms-and-kanban.md#buttons) can make a note from a template.
- A [note type](note-types.md) can have its own template.

## Folder templates

Give a folder a template, and every new note made in that folder (or a folder
inside it) starts from it.

1. In the Template manager, select the template.
2. Open **Folder rules** and click **Assign template to folder**.
3. Pick the folder. **Include subfolders** is on by default.

The closest folder wins: a rule on `Meetings/1-1` beats one on `Meetings`. A
rule on the vault's top level applies everywhere that has no closer rule. Rules
keep working when you rename or move the folder or the template. If a rule's
template was deleted, you get a blank note and a short message.

## The Template manager

Open it from the vault menu (bottom of the left sidebar) or with **Template
manager** in the command bar. It opens as a window you can move and resize while
you keep working in your notes.

- **Left:** your templates as a tree. **New template** and **New folder** add
  one; right-click a template for **Rename**, **Duplicate** and **Delete**, or a
  folder for **New template here**, **New folder here**, **Rename** and **Delete**.
  The tree works from the keyboard: `↑` `↓` move, `←` `→` close and open
  folders, `Enter` picks, `⇧F10` opens a row's menu.
- **Middle:** the template's content, which you edit like a note. **Insert
  {{…}}** adds a placeholder at the cursor. Click **Save** when you're done; the
  manager asks before closing with unsaved changes.
- **Title pattern & properties** (folded away at first): the new note's title
  pattern, such as `Meeting with {{?Client}} {{date:today}}`, and the
  properties the note starts with.
- **Folder rules**: the folders that use this template.
- **Preview template**: fill in sample answers and see the title and text
  update. **Preview context** picks a note to preview against.
- **Blocks**: design and style reusable [custom blocks](../editor/text-blocks.md#custom-blocks).

Deleting a template or folder moves it to the vault's recovery folder; it is
never erased.

## Options and settings

- **Settings → Templates & Resources → Date format** and **Time format**: how
  `{{date}}` and `{{time}}` are written.
- **Settings → Shortcuts → Open Template manager** (no keys until you set them).
- Turn templates off in **Settings → Features → Templates**.

## Limits and known issues

- A template that is partly damaged, or was saved by a newer version of the
  app, shows as unusable and can't be edited, renamed or duplicated, so the
  file is never overwritten.
- "New note from this template" copies the template's content; properties come
  from its **Title pattern & properties** section.

## Related

- [Template placeholders](template-placeholders.md)
- [Note types](note-types.md)
- [Buttons, forms and quick kanban](../editor/buttons-forms-and-kanban.md)
