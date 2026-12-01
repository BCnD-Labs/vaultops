---
title: Resource manager
summary: Keep cards for people, books, articles and anything else, with their own types and fields, and mention them in notes with @.
section: organising
last_reviewed: 2026-12-01
related:
  - organising/note-types.md
  - editor/links-and-connections.md
sources:
  - src/app/ResourceManager.tsx
  - src/app/resources/
  - src/core/resources/resources.ts
  - docs/note-format-additions.md
---

# Resource manager

The Resource manager holds **cards**: short records for the people, books,
articles and other things your notes refer to. Each card has a **type**
(Contact, Book, Article, or your own) with fields such as Phone or Author.

> **Note:** Cards are not notes. They stay out of the note tree, so a long list
> of contacts doesn't crowd your folders. Mention them in notes with `@`.

## Open it

- In the vault menu at the bottom of the left sidebar, choose **Resource manager**, or
- choose **Resource manager** in the [command bar](../getting-started/command-bar.md).

It opens as a window you can move and resize while you keep working.

<!-- TODO(screenshot): images/organising/resources-manager.png
     The Resource manager with the type list, a few cards and one card open. -->

## Add a card

1. Click **New resource**.
2. Under **What are you adding?**, pick a type.
3. Fill in the fields. Required fields must be filled before you can save, and
   link fields must hold a valid web address.
4. Click **Save card**.

## Find and open cards

- The left list has **All**, **Recent**, **No type** and each of your types.
- **Search resources** filters the cards.
- Click a card to see it. **Edit** changes it; **Save changes** saves.
- A card lists the notes and canvases that mention it under **Mentioned in**,
  and any values that don't match its type under **Extra properties**.
- In the list, `↑` `↓` move between rows, `Home` and `End` jump to the ends, and
  `Enter` or `Space` opens one.

## Mention a card in a note

Type `@` in a note. Your types are listed first; pick one (or type
`@book/`) to narrow the list, then pick the card. See
[Links, mentions and connections](../editor/links-and-connections.md#mention-a-resource).

## Types and fields

VaultOps starts with three types: **Contact**, **Book** and **Article**.

- **Add type**: give it a **Type name**, say what each card is called
  (**What do you call each card?**, for example "Title" for a book), and pick
  optional fields to start with.
- **Add field**: give it a **Field name** and a **Kind**: Text, Long text, Date,
  Link, Number, Select (with **Options, separated by commas**), Checkbox or List.
  Mark it **Required** or **Optional**.
- **Remove field**: choose what happens to the values. **Keep the values as
  extra properties** (they stay searchable), or **Remove the values too** (a
  copy of each card goes to the recovery folder first).
- **Delete type**: choose **Keep the cards without a type** or **Move the cards
  to another type** (values with a matching field name move into that field).

The same types are used for [note types](note-types.md).

## Remove a card

Open the card and click **Remove card**. The card is moved to the vault's
recovery folder, not erased.

## Options and settings

- **Settings → Shortcuts → Open Resource manager** (no keys until you set them).
- Turn it off in **Settings → Features → Resource manager**.

## Limits and known issues

- Cards are kept in `.vaultops/resources/`. If the types file can't be read or
  was written by a newer version of VaultOps, the manager is view-only until
  it's fixed; it never overwrites it.
- Resources added aren't counted in the journal's daily summary yet.
- The card form edits Select, Checkbox and List fields as plain text.

## Related

- [Note types](note-types.md)
- [Links, mentions and connections](../editor/links-and-connections.md)
