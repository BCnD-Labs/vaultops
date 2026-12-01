import type { Editor } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import type { Node } from "@tiptap/pm/model";
import { withChildren } from "../core/history/restore";
import type { Note } from "../core/note-format";
import {
	blocksToDoc,
	checkBlocks,
	docToBlocks,
	inlinePreservationProblem,
} from "./doc-blocks";

export function blockPositions(doc: Node) {
	const blocks = new Map<string, { node: Node; pos: number }>();
	doc.descendants((node, pos) => {
		if (!node.isInline && typeof node.attrs.id === "string")
			blocks.set(node.attrs.id, { node, pos });
	});
	return blocks;
}

/** Restore in place, keeping live child blocks, or reinsert a missing subtree
 * at its saved gap. The replacement is one isolated editor undo step. */
export function restoreHistoryBlock(editor: Editor, version: Note, id: string) {
	if (editor.isDestroyed || !editor.isEditable) return false;
	const { state, view } = editor;
	const positions = blockPositions(state.doc);
	const current = positions.get(id);
	const saved = withChildren(version.blocks, id);
	const root = saved[0];
	if (!root) return false;
	const live =
		current && docToBlocks({ type: "doc", content: [current.node.toJSON()] });
	const replacement = [
		{ ...root, parent: null },
		...(live ? live.slice(1) : saved.slice(1)),
	];
	if (!live && replacement.some((block) => block.id && positions.has(block.id)))
		return false;
	if (!checkBlocks(replacement).ok) return false;
	const node = state.schema.nodeFromJSON(blocksToDoc(replacement)).firstChild;
	if (!node) return false;
	const roundTrip = docToBlocks({ type: "doc", content: [node.toJSON()] });
	if (
		inlinePreservationProblem(replacement, roundTrip) ||
		(live && inlinePreservationProblem(live, roundTrip))
	)
		return false;

	let from: number;
	if (current) from = current.pos;
	else {
		const parent = root.parent ? positions.get(root.parent) : undefined;
		if (root.parent && !parent) return false;
		const siblings = version.blocks.filter(
			(block) => block.parent === root.parent,
		);
		const savedIndex = siblings.findIndex((block) => block.id === id);
		const anchor = (block: (typeof siblings)[number]) => {
			const match = block.id ? positions.get(block.id) : undefined;
			return match &&
				state.doc.resolve(match.pos).parent === (parent?.node ?? state.doc)
				? match
				: undefined;
		};
		const next = siblings
			.slice(savedIndex + 1)
			.map(anchor)
			.find(Boolean);
		const previous = siblings
			.slice(0, savedIndex)
			.reverse()
			.map(anchor)
			.find(Boolean);
		from =
			next?.pos ??
			(previous
				? previous.pos + previous.node.nodeSize
				: parent
					? parent.pos + 1
					: 0);
	}
	const to = current ? from + current.node.nodeSize : from;
	const place = state.doc.resolve(from);
	if (
		!place.parent.canReplaceWith(
			place.index(),
			place.index() + Number(!!current),
			node.type,
		)
	)
		return false;
	if (current?.node.eq(node)) return true;
	view.dispatch(closeHistory(state.tr).replaceWith(from, to, node));
	view.dispatch(closeHistory(editor.state.tr));
	return true;
}
