# What these help pages borrow from other help sites

Studied on 2026-12-01 for structure and tone only. No text was copied.

## AFFiNE docs (docs.affine.pro)

What it does: a short home page that points to a "Core concepts" chapter, then
self-hosting and developer chapters. Concept pages open with a one-line
definition, and feature lists carry a status mark (shipped, in progress,
planned). Each chapter's index gives one line per child page, and pages show a
last-updated date.

What we adopted:

- **Section overview pages** (`<section>/README.md`) with one line per page.
- **A clear "built or not" line**: only built features get pages; planned work
  sits in one place (`roadmap.md`, and `planned` in `nav.json`).
- **A last-reviewed date** on every page (`last_reviewed` in the front matter).
- **Concept pages that start with a definition**, such as
  `version-control/how-history-works.md`.

What we avoided: promotional wording, and one word ("database") meaning several
things. Our glossary pins each term to one meaning.

## Obsidian Help (obsidian.md/help)

What it does: the home page is a hub of grouped links, each with a one-line
description, starting with a numbered "get started" path. Pages open with a
short concept paragraph, then task sections with numbered steps, then reference
tables (for example property types, hotkeys). Menu paths are written in bold
with arrows; it is candid about limits and about what won't work outside the app.

What we adopted:

- **Home page as a hub** with a "start here" path and a map of sections.
- **Fixed page shape**: intro, when to use it, numbered steps, options, tips,
  limits, related (`_meta/page-template.md`).
- **Bold labels and → menu paths**, and one consistent key notation (Obsidian's
  own pages mix two; our writing guide picks one).
- **Reference pages as tables**: slash menu, shortcuts, settings, Plain and Git words.
- **Honest limits** sections on every feature page.

## SiYuan user guide

The web guide is rendered by JavaScript, so it was read from its source (the
guide notebooks in the SiYuan repository). It opens with a "please start here"
page: a short quick start, then core concepts, then editing, search, common
features, customisation and help. It has a glossary that gives each term's
general meaning first and then its meaning in the app, and a separate data
security page that is frank about what is and isn't protected.

What we adopted:

- **Concepts before features** in the "Getting started" section (a quick start
  and a tour of the window come first).
- **A glossary** that explains each term in plain words, with the Git word noted
  where the app's Words switch applies.
- **A "Your data" section** that says plainly where files live, what the app
  writes, how deleting and recovery work, and what is local-only.

What we avoided: very long single pages and emoji section headings, which age
badly in plain Markdown.
