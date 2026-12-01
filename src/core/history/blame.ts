import type { Block, Note } from "../note-format";
import { type BlockChange, diffBlocks } from "./diff";

export const BLAME_LIMIT = 100;

export interface BlockBlame<Entry> {
	entry: Entry;
	change: BlockChange;
}

/** Walk newest first, attributing each block at HEAD at most once. The last
 * supplied version is only compared with an empty note if history ends there.
 * A different note at a reused path ends the history of this note. */
export async function* blameBlocks<Entry>(
	head: Note,
	history: AsyncIterable<{ entry: Entry; note: Note | null }>,
	hasMore: boolean,
): AsyncGenerator<BlockBlame<Entry>[], "older" | "unavailable"> {
	const pending = new Set(head.blocks.flatMap((block) => block.id ?? []));
	const blame = (version: Note, entry: Entry, before: Note | null) =>
		diffBlocks(before?.blocks ?? [], version.blocks).flatMap((change) =>
			change.kind !== "removed" && pending.delete(change.id)
				? [{ entry, change }]
				: [],
		);
	let newer: { entry: Entry; note: Note } | undefined;
	for await (const { entry, note } of history) {
		const sameNote = note?.header.noteId === head.header.noteId ? note : null;
		if (newer) {
			const matches = blame(newer.note, newer.entry, sameNote);
			if (matches.length) yield matches;
		} else if (sameNote) {
			// A simplified file log can omit a merge. Don't guess the source of
			// blocks whose version at HEAD is ahead of the newest file entry.
			for (const change of diffBlocks(sameNote.blocks, head.blocks))
				pending.delete(change.id);
		}
		if (!pending.size || !sameNote) return "unavailable";
		newer = { entry, note: sameNote };
	}
	if (newer && !hasMore) {
		const matches = blame(newer.note, newer.entry, null);
		if (matches.length) yield matches;
	}
	return hasMore && pending.size ? "older" : "unavailable";
}

export type DeletedGap = {
	anchor: string | null;
	after: boolean;
	ids: string[];
};

/** A removed run marks the nearest surviving block in the saved order.
 * A removed container represents its deleted descendants as well. */
export function deletedGaps(
	saved: Block[],
	changes: BlockChange[],
): DeletedGap[] {
	const removed = new Set(
		changes.filter((change) => change.kind === "removed").map(({ id }) => id),
	);
	const gaps: DeletedGap[] = [];
	let ids: string[] = [];
	let previous = null;
	for (const block of saved) {
		if (!block.id) continue;
		if (removed.has(block.id)) {
			if (!block.parent || !removed.has(block.parent)) ids.push(block.id);
		} else {
			if (ids.length) gaps.push({ anchor: block.id, after: false, ids });
			ids = [];
			previous = block.id;
		}
	}
	if (ids.length) gaps.push({ anchor: previous, after: true, ids });
	return gaps;
}
