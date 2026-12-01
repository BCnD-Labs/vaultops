# Writing guide for the VaultOps help pages

This guide is for anyone, person or agent, who adds or updates a page in
`docs/help/`. Read it once before your first change. The help describes the app
as it is on `main`, for people who don't read code.

## The rules in one minute

1. **Only describe what is built and merged on `main`.** Planned work goes in
   `roadmap.md`, in one line, marked as not built.
2. **Check every label, menu and key against the code** before you write it.
   The sources of truth are listed below. If you can't confirm a detail, leave
   it out and say so in your pull request.
3. **One feature, one page**, using the page template (`_meta/page-template.md`).
4. **Add the page to `nav.json`** and to its section's `README.md`.
5. **Update `last_reviewed`** in the front matter of every page you check or
   change, even if you only confirmed that it is still right.

## Where things live

```
docs/help/
  README.md                  home page: what VaultOps is, where to start, map
  nav.json                   the only place that defines sections and page order
  glossary.md                terms, plain words first, Git words noted
  roadmap.md                 one paragraph on what's planned (not built)
  _meta/                     this guide, the page template, research notes
  images/                    screenshots (see "Screenshots" below)
  <section>/README.md        the section's overview: one line per page
  <section>/<page>.md        one page per feature
```

Sections are folders. A page's file name is short, lowercase, with hyphens:
`tags.md`, `turn-on-history.md`. Don't rename a page once it's linked from
elsewhere; if you must, search `docs/help` for the old name and fix every link.

## `nav.json`

`nav.json` lists the sections in order and, in each section, the pages in
order. It is the single source for navigation: a future site generator or an
in-app Help screen reads it, and section overviews follow the same order.

```json
{
  "id": "organising",
  "title": "Organising",
  "overview": "organising/README.md",
  "pages": [
    { "path": "organising/notes-and-folders.md", "title": "Notes and folders" }
  ]
}
```

- `title` in `nav.json` must match the page's front matter `title`.
- Paths are relative to `docs/help/`.
- `planned` lists features that are merged soon or in review but not documented
  yet, with the issue or pull request that tracks them. When one merges, write
  its page, add it under `pages` and remove it from `planned`.

## Page front matter

Every page starts with YAML front matter:

```yaml
---
title: Tags
summary: Label notes with tags, nest them, and rename or merge a tag across the vault.
section: organising
last_reviewed: 2026-12-01
related:
  - organising/properties.md
  - organising/search.md
sources:
  - src/app/TagBrowser.tsx
  - src/core/notes/tag-tree.ts
---
```

- `title`: the feature's name as the app shows it, in sentence case.
- `summary`: one sentence, used in section overviews and search results.
- `section`: the folder name.
- `last_reviewed`: the date someone last checked the page against `main`.
- `related`: other help pages, paths relative to `docs/help/`.
- `sources`: the code files that decide what the page says. When one of these
  files changes in a pull request, this page probably needs a look.

## Page shape

Use the template in `_meta/page-template.md`. The order is fixed so readers
always know where to look:

1. **Title and a one-paragraph intro**: what it is, in plain words.
2. **When to use it** (skip it for pure reference pages).
3. **How to** sections: one `##` per task, written as numbered steps.
4. **Options and settings**: what can be changed, and where.
5. **Tips** (optional).
6. **Limits and known issues**: what it doesn't do, honestly.
7. **Related**: links to other pages.

Concept pages (for example "How history works") explain an idea and link to
the how-to pages. Reference pages (for example "Slash menu" or "Keyboard
shortcuts") are tables. Keep the three kinds apart: don't bury steps inside a
concept page, and don't explain concepts inside a reference table.

## Voice

- Write to the reader as "you". Short sentences, plain words, active voice.
- Say what happens, not how it's built. "Your note is saved" rather than
  "the autosave flushes the draft".
- No marketing words ("powerful", "seamless", "effortless"). No promises about
  future work outside `roadmap.md`.
- Be honest about limits. If something isn't possible, say so in
  **Limits and known issues**.
- British or American spelling: follow what the app shows on screen (the app
  mixes "colour" and "color"; quote labels exactly as they appear).

## Formatting conventions

| What | How to write it | Example |
| --- | --- | --- |
| A button, menu item, tab or field label | **Bold**, exactly as on screen | Click **Make save point**. |
| A path through menus | **Bold** with → | **Settings → Editor → Code blocks** |
| Keys | Backticks, Mac symbols, as Settings → Shortcuts shows them | `⌘K`, `⌘⇧S`, `⌥`-drag |
| Something the reader types | Backticks | Type `/toc`. |
| A file or folder in the vault | Backticks | `.vaultops/templates/` |
| A placeholder in a template | Backticks | `{{date:next Monday}}` |

Key symbols: `⌘` Command, `⇧` Shift, `⌥` Option, `⌃` Control, `↑ ↓ ← →`
arrows, `Esc` Escape. Spell a key out in words the first time a page uses a
rare one.

Callouts use a bold lead-in on its own paragraph, so they read well as plain
Markdown and in any renderer:

> **Note:** For side information.
>
> **Tip:** For a faster way.
>
> **Warning:** Only when data could be lost or something can't be undone.

## Terminology

Use the app's plain words for notes. The rules below keep pages consistent.

- **Vault**: the folder that holds your notes. Not "workspace", "library" or "notebook".
- **Note**, **canvas**, **block**, **property**, **tag**, **template**,
  **resource** (a card in the Resource manager), **type** (a note type).
- **Left sidebar** and **right sidebar**. The right sidebar has **tabs**
  (Properties, Outline, Highlights, Connections, Tags, History, Changes, Planner).
- **Command bar** (opened with `⌘K`). Not "command palette" or "quick switcher".
- **Slash menu** (the `/` menu).
- **Trash** (inside the app) and **recovery folder** (`.vaultops/recovery/`, a
  last resort outside the app).

### Version control words

The app has a **Words** switch (**Settings → History → Words**) with two
vocabularies, **Plain** (the default) and **Git**. Pages use the Plain words.
Where a page names one of these labels, add the Git word in brackets the first
time it appears on that page, for example: "click **Make save point** (Git
words: **Commit**)". The full list is in
`version-control/plain-and-git-words.md`; its source is
`src/core/history/words.ts`. If that file changes, update the list.

## Screenshots

- Screenshots live in `docs/help/images/<section>/<page>-<what>.png`, for
  example `images/version-control/changes-panel-tick-boxes.png`.
- Take them in the default theme (**Mac flat**), light mode, with a test vault
  that holds no personal notes. Crop to the part that matters.
- Use `alt` text that says what the picture shows.
- **Never add a fake or made-up image.** Until a real screenshot exists, leave a
  clearly marked placeholder in the page:

  ```markdown
  <!-- TODO(screenshot): images/version-control/changes-panel-tick-boxes.png
       The Changes tab with two notes ticked and the Save point box below. -->
  ```

  A placeholder is an HTML comment, so it doesn't show in rendered pages.

## How to add a page

1. Copy `_meta/page-template.md` into the right section folder.
2. Fill in the front matter, including `sources`.
3. Write the page, checking each label and key in the code.
4. Add the page to `nav.json` in the right place, with the same `title`.
5. Add a one-line entry to the section's `README.md`, in the same order as `nav.json`.
6. Link to it from at least one related page, and list related pages under **Related**.
7. If it adds a term, add it to `glossary.md`.

## How to update a page

1. Read the pull request or code change and find every help page that lists
   the changed files under `sources`, or that names the feature.
2. Change only what is now wrong or missing. Keep the page shape.
3. Update `last_reviewed`.
4. If a feature was removed, delete its page, its `nav.json` entry and its
   section line, and search `docs/help` for links to it.

## Checklist: a feature pull request updates its help page

Copy this into the pull request when a change is visible to users.

- [ ] The help page for this feature exists, or this pull request adds it.
- [ ] Steps, labels, menu names and shortcuts match the new code.
- [ ] New settings are in `settings-and-appearance/settings-reference.md`.
- [ ] New shortcuts are in `settings-and-appearance/keyboard-shortcuts.md`.
- [ ] New slash menu items are in `editor/slash-menu.md`.
- [ ] New Features switches are in `settings-and-appearance/features.md`.
- [ ] New version control labels have both Plain and Git words in
      `version-control/plain-and-git-words.md`.
- [ ] New files or folders in the vault are in `your-data/where-your-notes-live.md`.
- [ ] `nav.json` and the section `README.md` list any new page.
- [ ] `last_reviewed` is updated on every page touched.
- [ ] Anything the help doesn't cover yet is listed under **Not tested** or
      **Decision needed** in the pull request, not guessed in the page.

## Sources of truth

When you check a page, these are the places that decide what is true:

| Topic | Where to look |
| --- | --- |
| Command bar commands | `src/app/commands.ts`, `src/app/CommandBar.tsx` |
| Settings and their labels | `src/app/settings.ts`, `src/core/settings/registry.ts`, `src/app/SettingsScreen.tsx` |
| Keyboard shortcuts | `src/core/settings/shortcuts.ts`, `src/editor/FormatBar.tsx` |
| Features switches | `src/core/features/registry.ts` |
| Slash menu | `src/editor/slash-items.ts` |
| Version control words | `src/core/history/words.ts` |
| File format and vault folders | `docs/note-format-additions.md`, `src/core/vault/vault.ts` |
| Merged features in plain words | the merged pull request descriptions (`gh pr list --state merged`) |
