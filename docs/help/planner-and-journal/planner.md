---
title: "Planner: tasks and events"
summary: Make tasks with due dates and events with times, see them in lists and a calendar, and reflect on finished tasks.
section: planner-and-journal
last_reviewed: 2026-12-01
related:
  - planner-and-journal/journal.md
  - planner-and-journal/check-ins.md
  - editor/send-to.md
sources:
  - src/app/planner/
  - src/core/planner/task-note.ts
  - src/core/planner/rules.ts
  - src/core/planner/reflection.ts
---

# Planner: tasks and events

The planner keeps your **tasks** (things to do, with an optional due date) and
**events** (things that happen at a time). Each task or event is an ordinary
note in the vault's `Planner` folder: its details are properties, and its body
is the description.

You can use the planner in two places:

- the right sidebar's **Planner** tab, a compact view next to your note;
- the wide **Planner** screen, with **Tasks**, **Calendar** and **Journal** tabs.
  Open it with **Open the wide planner** in the Planner tab.

<!-- TODO(screenshot): images/planner-and-journal/planner-sidebar.png
     The right sidebar's Planner tab with the calendar and a few tasks. -->

## Add a task or event

1. In the Planner tab, click **+** (**Add a task or event**) and choose
   **New task** or **New event**. In the wide planner, click **New**.
2. Give it a title and, if you like:
   - a **Description**;
   - a **Due date** and **Due time** (tasks), or a date and **Start time** (events);
   - a **Scheduled** date, to plan when you'll work on it without changing the deadline;
   - a **Priority** (None, Low, Medium or High);
   - a **Recurrence**: **Does not repeat**, **Every day**, **Every weekday**,
     **Every week**, **Every month** or **Every year**.
3. Save it.

For a quick task, type in **Add a task** at the top of the task list.

You can also turn any block in a note into a task with
[Send to](../editor/send-to.md) → **New planner task**.

## See your tasks

The task list has four tabs, each with a count:

| Tab | Shows |
| --- | --- |
| **Today** | Open tasks due today or earlier. |
| **Next** | Open tasks due after today. |
| **All** | Every open task, grouped as **Overdue**, **Today**, **Tomorrow**, **Next 7 days**, **Later** and **No date**. |
| **Done** | Finished tasks. |

- Tick a task's box to close it; tick again to reopen it.
- Search with the magnifier: by title, text, labels, or `#12` for task number 12.
- The star button shows **Starred only**.

## Task details

Click a task to open its details. There you can change any field, star it, and
plan time for it under **Calendar schedule** (**Planned date**, **Start time**
and **Duration**). Labels are the task note's [tags](../organising/tags.md).

## Reflect on a task

After finishing a task, click **Reflect** to note how it went. Every part is optional:

- **Difficulty**: Easy, Moderate or Hard.
- **Time spent**: from 5 min to 2 h+.
- **Help**: None, Reference, Another person or AI assistance.
- **Outcome**: As expected, Better than expected or Needs follow-up.
- **Blocker** and **Next time**: a line of text each.
- Free **Notes**, kept under a **Reflection** heading in the task.

A reflected task shows a small mark in the list. **Edit reflection** changes it.

## The calendar

- In the sidebar, the calendar sits above the tasks. Days with events show a
  dot; pick a day to see its events above its tasks.
- In the wide planner, the **Calendar** tab shows a day, week or month, with
  tasks, events and days that have a journal entry.

Where the calendar sits is up to you: **Settings → Interface → Calendar**
(**Title bar** or **Sidebar**), and **Sidebar calendar position** (**In the
planner** or **Below the tools**). The calendar's own **Calendar options** menu
can move it too.

## Options and settings

- **Settings → Planner & Logs → Week starts on**: Sunday or Monday.
- Turn the planner (and the journal) off in **Settings → Features → Planner**.

## Limits and known issues

- Tasks and events are notes in `Planner/`. Moving them to another folder takes
  them out of the planner's lists.
- The sidebar's Planner tab remembers whether you last looked at **Tasks** or **Log**.

## Related

- [Journal](journal.md)
- [Daily check-ins](check-ins.md)
- [Send to](../editor/send-to.md)
