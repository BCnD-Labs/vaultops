import type {
	Node as ProseMirrorNode,
	ResolvedPos,
	Slice,
} from "@tiptap/pm/model";
import { dropPoint } from "@tiptap/pm/transform";
import type { Placement } from "../core/notes/block-move";

export type DocumentDrop = (
	destinationId: string,
	blockId: string,
	sourceId: string,
	placement: Placement,
	copy?: boolean,
) => Promise<void>;

export const BLOCK_DRAG_TYPE = "application/x-vaultops-block";

/** The note a VaultOps block drag started in, local drags included. */
export function blockDragNote(transfer: DataTransfer): string | null {
	if (!transfer.types.includes(BLOCK_DRAG_TYPE)) return null;
	try {
		const data = JSON.parse(transfer.getData(BLOCK_DRAG_TYPE));
		return typeof data?.noteId === "string" ? data.noteId : null;
	} catch {
		return null;
	}
}

/**
 * The block a drag carries to another note or a canvas. List items and
 * custom sections stay in the source note.
 */
export function blockDragData(transfer: DataTransfer): {
	noteId: string;
	blockId: string;
} | null {
	if (!transfer.types.includes(BLOCK_DRAG_TYPE)) return null;
	try {
		const data = JSON.parse(transfer.getData(BLOCK_DRAG_TYPE));
		if (data?.local === true) return null;
		return typeof data?.noteId === "string" &&
			data.noteId &&
			typeof data?.blockId === "string" &&
			data.blockId
			? { noteId: data.noteId, blockId: data.blockId }
			: null;
	} catch {
		return null;
	}
}

/** Only identifiers cross the drag boundary. The receiver reads saved blocks. */
export function setDragEffect(
	transfer: DataTransfer,
	field: "effectAllowed" | "dropEffect",
	value: "move" | "copy" | "none" | "copyMove",
) {
	try {
		if (field === "effectAllowed") transfer.effectAllowed = value;
		else if (value !== "copyMove") transfer.dropEffect = value;
	} catch {
		/* Synthetic test events may define read-only DataTransfer properties. */
	}
}

const SCROLL_EDGE = 48;
const SCROLL_STEP = 16;

/** Scroll a note pane up or down when a dragged block is near its top or bottom edge. */
export function autoScrollOnDrag(
	scroller: HTMLElement,
	clientY: number,
): number {
	const bounds = scroller.getBoundingClientRect();
	if (bounds.height <= 0) return 0;
	const fromTop = clientY - bounds.top;
	const fromBottom = bounds.bottom - clientY;
	let delta = 0;
	if (fromTop >= 0 && fromTop < SCROLL_EDGE)
		delta = -Math.ceil(((SCROLL_EDGE - fromTop) / SCROLL_EDGE) * SCROLL_STEP);
	else if (fromBottom >= 0 && fromBottom < SCROLL_EDGE)
		delta = Math.ceil(((SCROLL_EDGE - fromBottom) / SCROLL_EDGE) * SCROLL_STEP);
	if (delta !== 0) scroller.scrollTop = Math.max(0, scroller.scrollTop + delta);
	return delta;
}

export function setBlockDragImage(
	transfer: DataTransfer,
	element: HTMLElement,
) {
	try {
		transfer.setDragImage?.(element, 0, 0);
	} catch {
		/* Happy DOM's DataTransfer.setDragImage throws Not implemented. */
	}
}

export function setBlockDragData(
	transfer: DataTransfer,
	noteId: string,
	block: ProseMirrorNode,
): string | null {
	const blockId = block.attrs.id;
	if (typeof blockId !== "string" || blockId === "") return null;
	let first = block;
	while (!first.isTextblock && first.firstChild) first = first.firstChild;
	const firstLine =
		first.textContent.split(/\r?\n/, 1)[0]?.trim() || block.type.name;
	// These nodes need a compatible container in the source document.
	const local =
		block.type.name === "listItem" || block.type.name === "customSection";
	transfer.setData(
		BLOCK_DRAG_TYPE,
		JSON.stringify({ noteId, blockId, ...(local ? { local } : {}) }),
	);
	transfer.setData("text/plain", firstLine);
	setDragEffect(transfer, "effectAllowed", local ? "move" : "copyMove");
	return firstLine;
}

function ancestorDepth(at: ResolvedPos, name: string) {
	for (let depth = at.depth; depth > 0; depth--) {
		if (at.node(depth).type.name === name) return depth;
	}
	return 0;
}

/**
 * An exact gap for drops involving a custom block. Null refuses the drop;
 * undefined leaves unrelated drops to ProseMirror.
 */
export function customBlockDropPoint(
	doc: ProseMirrorNode,
	hit: { pos: number; inside: number },
	slice: Slice,
	sourcePos?: number,
): number | null | undefined {
	if (slice.openStart || slice.openEnd || slice.content.childCount !== 1)
		return undefined;
	const name = slice.content.firstChild?.type.name;
	const cursor = doc.resolve(hit.pos);
	const inside = hit.inside >= 0 ? doc.resolve(hit.inside + 1) : cursor;
	const blockDepth = ancestorDepth(cursor, "customBlock");
	const inBlock = blockDepth > 0 || ancestorDepth(inside, "customBlock") > 0;
	const fromBlock =
		sourcePos !== undefined &&
		sourcePos <= doc.content.size &&
		ancestorDepth(doc.resolve(sourcePos), "customBlock") > 0;

	if (name === "customBlock" && inBlock) return null;
	if (
		!inBlock &&
		(!fromBlock || name === "listItem") &&
		name !== "customBlock" &&
		name !== "customSection"
	)
		return undefined;

	let pos = dropPoint(doc, hit.pos, slice);
	const sectionDepth = ancestorDepth(cursor, "customSection");
	if (sectionDepth && name !== "customSection") {
		const section = cursor.node(sectionDepth);
		if (section.attrs.open !== true) return null;
		const bodyStart =
			cursor.start(sectionDepth) + (section.firstChild?.nodeSize ?? 0);
		if (pos === null || pos < bodyStart || pos > cursor.end(sectionDepth))
			pos = bodyStart;
	}

	if (pos === null) return null;
	const target = doc.resolve(pos);
	// dropPoint is allowed to find a wrapper or move up out of a container.
	// A custom-block drop must fit the intended gap without either adjustment.
	if (!target.parent.canReplace(target.index(), target.index(), slice.content))
		return null;
	if (inBlock && !ancestorDepth(target, "customBlock")) return null;
	if (
		name === "toggle" &&
		target.parent.type.name === "customBlock" &&
		slice.content.firstChild?.firstChild?.type.name === "heading"
	)
		return null;
	return pos;
}

export function findBlockDropTarget(
	editorDom: Element,
	doc: ProseMirrorNode | readonly (string | undefined)[],
	clientY: number,
	container?: Element | null,
): {
	index: number;
	after: string | null;
	/** Blocks above the slot, nearest first, for when `after` is not saved yet. */
	near: string[];
	/** The slot is above the first block. */
	start: boolean;
	top: number;
} {
	// The open gap is not a block, and it must not count as one.
	const children = Array.from(editorDom.children).filter(
		(child) => !child.matches(".block-drop-slot, .block-drop-indicator"),
	);
	let index = 0;
	const above: string[] = [];
	// Anywhere in a block's top half is the slot above it, the bottom half the
	// slot below it, so the whole height of the page is a target.
	const count = "childCount" in doc ? doc.childCount : doc.length;
	for (; index < count; index++) {
		const bounds = children[index]?.getBoundingClientRect();
		if (bounds && clientY < bounds.top + bounds.height / 2) break;
		const id = "childCount" in doc ? doc.child(index).attrs.id : doc[index];
		if (typeof id === "string") above.unshift(id);
	}
	const after = above[0] ?? null;
	const origin = (container ?? editorDom).getBoundingClientRect().top;
	const beforeRect =
		index > 0 ? children[index - 1]?.getBoundingClientRect() : undefined;
	const afterRect =
		index < children.length
			? children[index]?.getBoundingClientRect()
			: undefined;
	const edge =
		beforeRect && afterRect
			? (beforeRect.bottom + afterRect.top) / 2
			: afterRect
				? afterRect.top
				: beforeRect
					? beforeRect.bottom
					: origin;
	return {
		index,
		after,
		near: above.slice(1),
		start: index === 0,
		top: edge - origin,
	};
}
