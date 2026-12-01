---
title: Review and flashcards
summary: Turn any block into a flashcard and review cards when they're due, with spaced repetition.
section: planner-and-journal
last_reviewed: 2026-12-01
related:
  - editor/working-with-blocks.md
  - editor/send-to.md
sources:
  - src/app/review/ReviewScreen.tsx
  - src/app/review/FlashcardCard.tsx
  - src/core/review/cards.ts
  - src/core/review/scheduler.ts
---

# Review and flashcards

Any block in a note can be a flashcard. The **Review** screen shows the cards
that are due, one at a time, and schedules each one again based on how well you
knew it.

## Make a flashcard

1. Point at a block and click its handle (⋮⋮).
2. Choose **Turn into flashcard**. A small card icon appears by the block.

What the question and answer are:

- A **Dropdown**: its summary line is the question; its body is the answer.
- A block with blocks inside it (for example a list item with items nested
  under it): the block is the question; what's inside is the answer.
- A paragraph or heading: write `Q: ` and the question, start a new line inside
  the same block with `⇧Enter`, then write `A: ` and the answer.
- Anything else shows its text as the question and "No answer written" on the back.

## Review your cards

1. Click **Review** in the left sidebar. The number beside it is how many cards are due.
2. The **Cards** tab shows the oldest due card first.
3. Click the card or press `Space` to flip it (**Show answer**).
4. Rate how well you knew it: **Again**, **Hard**, **Good** or **Easy** (keys
   `1` to `4`). The card is scheduled for later.
5. **Edit card** opens the note the card lives in, in a floating window.

When nothing is due, the screen says when the next card is due.

## Good to know

- Schedules are kept in `.vaultops/review.json`, by the block's identity, so a
  card keeps its schedule when you move it to another note.
- Turn review off in **Settings → Features → Review**. **Turn into flashcard**
  belongs to **Block actions** in the same list.

## Related

- [Working with blocks](../editor/working-with-blocks.md)
