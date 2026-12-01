import {
	type Block,
	describeSaveProblems,
	type Note,
	parseNote,
	prepareSave,
} from "../note-format";
import { diffNotes } from "./diff";

/** Read a complete version. Skipped or ambiguous lines cannot be partially saved. */
export function readBlockVersion(text: string): Note {
	const { note, problems } = parseNote(text);
	if (!note || problems.length || note.header.kind === "canvas")
		throw new Error(
			"This version of the note cannot be used for block changes.",
		);
	return note;
}

/** A block and all its descendants, in file order. */
export function blockTree(blocks: Block[], id: string): Block[] {
	const included = new Set([id]);
	return blocks.filter((block) => {
		if (!block.id) return false;
		if (!included.has(block.id) && !included.has(block.parent ?? ""))
			return false;
		included.add(block.id);
		return true;
	});
}

/** Replace one subtree, keeping the destination header and all unrelated blocks. */
export function replaceBlockVersion(
	target: Note,
	source: Note | null,
	id: string,
	moved: boolean,
): Note {
	if (source && target.header.noteId !== source.header.noteId)
		throw new Error("The saved file belongs to a different note.");

	const old = blockTree(target.blocks, id);
	const next = blockTree(source?.blocks ?? [], id);
	const oldIds = new Set(old.map((block) => block.id));
	const nextIds = new Set(next.map((block) => block.id));
	const rest = target.blocks.filter((block) => !oldIds.has(block.id));
	if (
		rest.some((block) => nextIds.has(block.id)) ||
		source?.blocks.some(
			(block) => oldIds.has(block.id) && !nextIds.has(block.id),
		)
	)
		throw new Error(
			"A nested block moved into or out of this block. Review the move separately.",
		);

	const root = next[0];
	if (!root) return { ...target, blocks: rest };
	const parent = root.parent;
	const parentIndex = rest.findIndex((block) => block.id === parent);
	if (parent !== null && parentIndex < 0)
		throw new Error("This block's parent is missing. Review its parent first.");

	const original = old[0];
	let at = original ? target.blocks.indexOf(original) : 0;
	if (!original || moved || original.parent !== parent) {
		// Find the nearest preceding sibling from the source that also sits
		// under this parent in the destination.
		const siblings = new Map(
			rest
				.filter((block) => block.parent === parent)
				.map((block) => [block.id, block]),
		);
		const preceding = (source?.blocks ?? []).slice(
			0,
			source?.blocks.indexOf(root),
		);
		const anchor = preceding.findLast(
			(block) => block.parent === parent && siblings.has(block.id),
		)?.id;
		at = parentIndex + 1;
		if (anchor) {
			const last = blockTree(rest, anchor).at(-1);
			if (last) at = rest.indexOf(last) + 1;
		}
	}
	return {
		...target,
		blocks: [...rest.slice(0, at), ...next, ...rest.slice(at)],
	};
}

/** Text for a save point containing just this block's change. */
export function saveBlockVersion(
	headText: string | null,
	currentText: string,
	id: string,
): string {
	const head = headText === null ? null : readBlockVersion(headText);
	const current = readBlockVersion(currentText);
	const base = head ?? { ...current, blocks: [] };
	const moved = diffNotes(head, current).blocks.some(
		(block) => block.id === id && block.moved,
	);
	const result = prepareSave(replaceBlockVersion(base, current, id, moved));
	if (!result.ok) throw new Error(describeSaveProblems(result.problems));
	return result.text;
}
