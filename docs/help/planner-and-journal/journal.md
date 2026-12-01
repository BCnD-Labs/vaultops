---
title: Journal
summary: Write a daily log, see your days as one stream with a calendar and "On this day", and get a weekly summary and gentle prompts.
section: planner-and-journal
last_reviewed: 2026-12-01
related:
  - planner-and-journal/check-ins.md
  - planner-and-journal/planner.md
  - editor/send-to.md
sources:
  - src/app/journal/JournalSpace.tsx
  - src/app/journal/JournalDigest.tsx
  - src/app/planner/DailyLog.tsx
  - src/core/planner/log.ts
  - src/core/planner/digest.ts
---

# Journal

The journal is one note per day, kept in the vault's `Journal` folder
(`Journal/2026-12-01.vnote` and so on). Each day has a **Date** property.

## Write in the journal

1. Click **Journal** in the left sidebar.
2. Your days appear as one stream, newest first, with today at the top.
3. Type into any day. Today's note is only made when you first type in it.

Each day is a normal note, so everything you can do in a note works here. You
can drag a paragraph from one day to another, with the usual one-step undo.

<!-- TODO(screenshot): images/planner-and-journal/journal-stream.png
     The Journal with two days, the calendar and "This week" on the right. -->

## Jump to a day

The calendar on the right (hidden when the window is narrow) marks days that
have an entry, or notes you edited that day. Click a day to jump to it. If it
has no entry yet, it's added to the stream and only saved once you write.

Below the calendar, **On this day** lists entries and notes from the same date
in earlier years. Click one to open it.

## Today, so far

Under each day's date, a short line lists what got done (tasks finished) and
what you worked on (notes saved that day). Click a title to open it.

## This week and Noticed

Beside the journal:

- **This week**: tasks done, notes saved, days written, and your average energy,
  mood and focus from [check-ins](check-ins.md), compared with last week.
- **Noticed**: short prompts drawn from your own data, for example a check-in
  scale dipping three days running, overdue tasks waiting, a tag used on three
  or more notes that you haven't touched in ten days, or a journaling streak.

## The daily log in the planner

The wide planner's **Journal** tab is a quicker way to add to a day:

1. Type a few lines in the box ("What happened? A few lines are enough.").
2. Use the prompt buttons (**+ Shipped**, **+ Learned**, **+ Blocked on**,
   **+ Tomorrow**) to start a line, **Link** to link a note or task, and
   **+ Section** to add a named section (up to three, for example "Evening").
3. Click **Save entry**.

The day's [check-ins](check-ins.md) are here too. Step between days with the
arrows.

## Options and settings

In **Settings → Planner & Logs**:

- **Journal**: switches for **Today, so far**, **Weekly review** and **Prompts**.
- **Journal prompts**: rewrite each prompt in your own words, using fill-ins such
  as `{tag}`, `{days}`, `{field}` and `{count}`. Leave one empty to go back to
  the default.
- **Week starts on**: Sunday or Monday.

Turn the journal off with the planner in **Settings → Features → Planner**.

## Tips

- Send a block straight to today's journal with [Send to](../editor/send-to.md)
  → **Today's journal**.

## Limits and known issues

- "Notes saved" counts notes whose *last* save was that day, so older days show fewer notes.
- Resources added aren't counted.
- The weekly review shows beside the journal; it doesn't write a "week note".
- While the journal shows a day, the planner's daily log controls for that day
  are read-only, so the day can't be written from two places at once.

## Related

- [Daily check-ins](check-ins.md)
- [Planner: tasks and events](planner.md)
