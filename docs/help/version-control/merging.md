---
title: Merging branches
summary: Bring another branch's work into the branch you're on, review what changes, and finish or cancel before anything is saved.
section: version-control
last_reviewed: 2026-12-01
related:
  - version-control/branches.md
  - your-data/trash-and-recovery.md
sources:
  - src/app/MergeReview.tsx
  - src/core/history/merge.ts
  - src/core/history/word-merge.ts
  - src/core/history/merge-run.ts
---

# Merging branches

Merging brings the work from another branch into the one you're on. VaultOps
combines notes block by block, so neither side's text is lost, and shows you a
review before anything is saved.

## Merge a branch

1. Make sure everything is in a save point.
2. Open the [History screen](history-screen.md) and the branch menu.
3. Beside the branch you want to bring in, click its merge button
   (**Merge** *try-out* **into** *main*).
4. Open notes are saved, and VaultOps combines the branches.
5. A review shows what will change: how many files, which were changed on both
   sides, and how many spots changed in two places.
6. Edit the description if you like, then click **Finish merge** to make the
   merge's save point. Or click **Cancel merge** to put every file back exactly
   as it was.

If there's nothing new on the other branch, it says "Nothing to merge".

## How notes are combined

| Situation | Result |
| --- | --- |
| A note changed on only one side | That side's version is used. |
| Both sides changed different blocks, or different things in one block | Both changes are kept. |
| Both sides changed different words in the same paragraph | The words are combined: "The **brown** fox jumps over the dog." and "The fox jumps over the **lazy** dog." become "The brown fox jumps over the lazy dog." |
| Both sides rewrote the same words | Your version stays, and theirs goes right under it in a yellow callout: "Also changed on *try-out*:". Tidy it up afterwards. |
| One side deleted a block the other edited | The block is kept. |
| Tags and other lists | Everything either side added or removed applies. |
| Two different values for the same property | Yours is kept, and the review mentions it. |
| A file that can't be combined (not a note, or unreadable) | Yours is kept, and the other branch's version is copied into the recovery folder. The review says where. |

## If a merge was left unfinished

If VaultOps closed in the middle of a merge, the History screen says "A merge
was left unfinished." and offers to cancel it.

## Limits and known issues

- A merge can't start while anything isn't in a save point, or while another
  merge is open.
- Word-by-word combining only happens in plain text. If bold, links or other
  formatting are involved, both versions are kept with the yellow callout.
- Edits right next to each other count as the same spot, so both versions are kept.
- While a merge is open, you can't save or discard a single block.

## Related

- [Branches](branches.md)
- [Trash and recovery](../your-data/trash-and-recovery.md)
