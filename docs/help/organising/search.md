---
title: Search
summary: Find any note by words in its title, text, headings, properties or tags.
section: organising
last_reviewed: 2026-12-01
related:
  - getting-started/command-bar.md
  - organising/tags.md
  - organising/live-views.md
sources:
  - src/core/search/index.ts
  - src/app/CommandBar.tsx
  - src/core/notes/list.ts
  - docs/stopgaps.md
---

# Search

The main search is in the [command bar](../getting-started/command-bar.md):
press `⌘K` and type.

## Search inside notes

The command bar's **In notes** results look through each note's title,
headings, text, property values and tags. Each result shows a short snippet
with the matching words highlighted. Pick one to open the note.

How words match:

- Capital letters and accents don't matter.
- A word matches the start of words in the note: `plan` finds "planning".
- One typo is forgiven in longer words.
- Words can be in any order, and spread over the title, tags and text.
- Put a phrase in quotes, `"weekly review"`, to match it exactly.

## Other ways to find notes

- **By title:** the command bar's **Notes** results.
- **In one folder:** in the notebook navigator view, the **Search notes** box
  filters the folder's notes by title, preview text and tags.
- **By tag:** pick a tag in the **Tags** tab to filter the sidebar. See [Tags](tags.md).
- **By property:** build a [live view](live-views.md).
- **Resources:** the command bar's **Resources** results, or the Resource
  manager's **Search resources**.

## Limits and known issues

- Search looks at up to the first 20,000 characters of each note.
- Opening a result opens the note at the top, not at the match.
- Notes don't record when they were edited, so "most recent first" only knows
  about notes saved since you opened the app.
- The search is rebuilt in memory each time a vault opens. It is fast for
  everyday vaults; very large vaults haven't been measured yet.
- Templates and things in the trash aren't searched.

## Related

- [Command bar](../getting-started/command-bar.md)
- [Tags](tags.md)
- [Live views](live-views.md)
