---
title: Template placeholders
summary: Every {{…}} a template understands, from today's date to questions with a type and a default.
section: organising
last_reviewed: 2026-12-01
related:
  - organising/templates.md
  - settings-and-appearance/settings-reference.md
sources:
  - src/core/notes/templates.ts
  - src/core/notes/template-dates.ts
  - src/core/notes/template-prompts.ts
  - src/app/TemplateManager.tsx
---

# Template placeholders

Placeholders are words in double braces, such as `{{date}}`, that are filled in
when a template is used. The template itself never changes. Anything in braces
VaultOps doesn't understand is left exactly as you typed it.

In the Template manager, **Insert {{…}}** adds the common ones for you.

## The basics

| Placeholder | Becomes |
| --- | --- |
| `{{title}}` | The new note's title. |
| `{{date}}` | Today's date, in the format set in **Settings → Templates & Resources → Date format** (default `YYYY-MM-DD`). |
| `{{time}}` | The time now, in 24-hour (14:05) or 12-hour (2:05 PM) form, as set in **Time format**. |
| `{{cursor}}` | Where your cursor lands after the template is used. |
| `{{selection}}` | The text you had selected when you inserted the template. That text is replaced by the filled-in template, which contains it. |

## Dates

Write `{{date:` followed by a day, an optional amount to add or take away, and
an optional `|` with a format.

| Example | Gives |
| --- | --- |
| `{{date:today}}`, `{{date:tomorrow}}`, `{{date:yesterday}}` | That day. |
| `{{date:next Monday}}` | The coming Monday, never today. |
| `{{date:last Friday}}`, `{{date:this Friday}}` | That weekday before, or in this week. |
| `{{date:start of week}}`, `{{date:end of month}}`, `{{date:start of year}}` | The first or last day of the week, month or year. |
| `{{date:today + 3 days}}`, `{{date:today - 1 week}}` | Days (`d`), weeks (`w`), months or years (`y`) added or taken away. |
| `{{date:start of month + 1 week}}` | A boundary plus an amount. |
| `{{date:start of week\|ddd, MMM D}}` | The same date, written in that format. |
| `{{date\|DD/MM/YYYY}}` | Today, written in that format. |

Format letters: `YYYY` year; `MM` month number, `MMM` short month name; `D` or
`DD` day; `ddd` short weekday, `dddd` full weekday.

Weeks start on the day set in **Settings → Planner & Logs → Week starts on**.
Adding a month to the 31st lands on the last day of the next month.

## Times

| Example | Gives |
| --- | --- |
| `{{time}}` | The time now. |
| `{{time:+30m}}` | 30 minutes from now. |
| `{{time:+2h}}` | Two hours from now. |

## Questions

A template can ask questions when it's used. A small dialog asks them, with the
right kind of field for each, and the answers go into the text, the
properties and the title pattern.

| Write | Asks for |
| --- | --- |
| `{{?Client}}` | A line of text called Client. |
| `{{prompt:Client}}` | The same, written out. |
| `{{prompt:Count\|number}}` | A number. |
| `{{prompt:Count\|number\|1}}` | A number, starting at 1. |
| `{{prompt:Due\|date}}` | A date. |
| `{{prompt:Paid\|checkbox\|true}}` | A checkbox, ticked to start with. |
| `{{prompt:People\|list\|A, B}}` | A list, starting with A and B. |
| `{{prompt:Priority\|select\|Low, Medium, High\|Medium}}` | A choice of Low, Medium or High, with Medium picked. |

The types are `text`, `number`, `date`, `checkbox`, `list` and `select`.

- The same question asked twice (capitals ignored) is asked once.
- An unanswered question uses its default, or stays empty. An unanswered
  checkbox counts as unticked.
- A title pattern that comes out blank falls back to the template's name.

## Related

- [Templates](templates.md)
- [Settings reference](../settings-and-appearance/settings-reference.md)
