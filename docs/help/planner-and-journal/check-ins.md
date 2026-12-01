---
title: Daily check-ins
summary: Rate your energy, mood and focus up to three times a day, with an optional note, and see the averages in the journal.
section: planner-and-journal
last_reviewed: 2026-12-01
related:
  - planner-and-journal/journal.md
sources:
  - src/app/planner/CheckIns.tsx
  - src/core/planner/check-in.ts
  - src/app/settings.ts
---

# Daily check-ins

A check-in is a quick note to yourself about how the day is going: **Energy**
(Drained to Charged), **Mood** (Low to Great) and **Focus** (Scattered to
Sharp), each from 1 to 5, plus an optional one-line note.

There are up to three check-ins a day: **Morning**, **Afternoon** and **Evening**.

## Check in

1. Open the daily log: the wide planner's **Journal** tab, or **Log** in the
   sidebar's Planner tab.
2. Under **Check-ins**, find the current one (marked **Now**). Check-ins you
   haven't done say **Not done**.
3. Pick a number for each scale and, if you like, type a note ("Optional, one line").

Every part is optional. Check-ins are saved on that day's journal note, as
properties such as `Morning energy` and `Evening note`.

## Options and settings

In **Settings → Planner & Logs → Daily check-ins**:

- **Morning check-in**, **Afternoon check-in**, **Evening check-in**: show or hide each one.
- **Morning starts at**, **Afternoon starts at**, **Evening starts at**: when
  each one becomes the current one.

## Where they show up

The journal's **This week** compares your average energy, mood and focus with
last week, and **Noticed** points out a scale dipping three days running. See
[Journal](journal.md).

## Limits and known issues

- A note is at most 200 characters.
- Check-ins aren't shown in the Journal stream itself yet; use the daily log.

## Related

- [Journal](journal.md)
