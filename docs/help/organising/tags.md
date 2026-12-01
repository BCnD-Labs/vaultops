---
title: Tags
summary: Label notes with tags, nest them with slashes, filter the sidebar by tag, and rename or merge a tag across the vault.
section: organising
last_reviewed: 2026-12-01
related:
  - organising/properties.md
  - organising/search.md
  - organising/live-views.md
sources:
  - src/app/TagChips.tsx
  - src/app/TagBrowser.tsx
  - src/core/notes/tags.ts
  - src/core/notes/tag-tree.ts
  - src/core/notes/tag-suggest.ts
  - src/core/notes/tag-rename.ts
---

# Tags

Tags are short labels on a note, such as `reading` or `work/clients`. A note
can have any number of tags. They're kept in the note's tag list (shown with
its properties), not typed as `#words` in the text.

## Add a tag

1. In the note's properties (under the title, or in the right sidebar's
   **Properties** tab), click **Add tag**.
2. Type the tag. A list suggests tags you already use, with how many notes use
   each. Capitals, dashes and spaces don't count when matching, so `School`
   finds `school` and `add 103` finds `ADD-103`.
3. Press `Enter` or `Tab` to take the highlighted suggestion.
   - To keep your own spelling instead, pick **Add … as a new tag**, or press
     `Esc` and then `Enter`.

Press `Backspace` in the empty field to remove the last tag. Click a tag's
**×** to remove it.

## Nested tags

Put a `/` in a tag to give it levels: `work/clients/acme`. In the **Tags** tab
it shows as a tree (work → clients → acme). Spaces and stray slashes are tidied
up, so ` work / clients ` becomes `work/clients`.

## Browse and filter by tag

Open the right sidebar's **Tags** tab.

- Each level shows how many notes are under it (a note counts once, even with
  several tags below that level).
- Click a tag to show only its notes in the left sidebar. A parent tag includes
  everything below it: `work` matches `work/clients`, but not `workshop`.
- Clear the filter with the button above the sidebar's note list.
- Move around the tree with the arrow keys; `←` and `→` close and open levels.

## Rename or merge a tag

1. In the **Tags** tab, pick the tag.
2. Choose **Rename or merge #tag…**.
3. Type the new name. VaultOps tells you how many notes will change before it
   does anything.
4. Confirm.

- Renaming a parent renames everything under it: `work/clients` → `clients`
  also turns `work/clients/acme` into `clients/acme`.
- Renaming to a tag that already exists merges the two, with no duplicates.

## Limits and known issues

- A rename is refused if an affected note is open in a way that can't be
  changed safely (open as a canvas, open in both panes, or read-only). The
  message names the note to close.
- Read-only notes are left as they are and counted in the confirmation. Notes
  that can't be read are skipped and listed afterwards.
- Renaming isn't offered in a read-only vault.

## Related

- [Properties](properties.md)
- [Search](search.md)
- [Live views](live-views.md)
