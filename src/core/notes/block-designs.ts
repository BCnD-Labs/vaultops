import {
	type Block,
	NOTE_FORMAT,
	NOTE_FORMAT_VERSION,
	type Note,
} from "../note-format";
import { cloneBlock } from "./block-move";
import { attrsOf } from "./canvas-ops";
import {
	type CustomBlockAppearance,
	validCustomBlockCss,
	validCustomBlockStyle,
} from "./custom-block-attrs";

export interface DesignSection {
	id: string;
	title: string;
	hint: string;
}

export interface BlockDesign extends CustomBlockAppearance {
	root: Block & { id: string };
	name: string;
	icon: string | undefined;
	sections: DesignSection[];
}

const emptyParagraph = (block: Block | undefined) =>
	block?.type === "paragraph" &&
	!block.attrs &&
	(block.content === undefined ||
		(Array.isArray(block.content) && block.content.length === 0));

/** Designs contain one custom block and only the empty structure it starts with. */
export function blockDesign(note: Note | null): BlockDesign | null {
	const root = note?.blocks[0];
	if (
		!note ||
		note.header.kind === "canvas" ||
		root?.type !== "customBlock" ||
		root.parent !== null ||
		!root.id
	)
		return null;
	const children = new Map<string, Block[]>();
	for (const block of note.blocks.slice(1)) {
		if (!block.id || block.parent === null) return null;
		const siblings = children.get(block.parent) ?? [];
		siblings.push(block);
		children.set(block.parent, siblings);
	}
	const sections: DesignSection[] = [];
	const direct = children.get(root.id) ?? [];
	let count = 1;
	if (direct.length === 1 && emptyParagraph(direct[0])) count++;
	else
		for (const section of direct) {
			if (section.type !== "toggle" || !section.id) return null;
			const blocks = children.get(section.id) ?? [];
			const [heading, body] = blocks;
			if (
				heading?.type !== "heading" ||
				blocks.length > 2 ||
				(body && !emptyParagraph(body))
			)
				return null;
			const inline = heading.content ?? [];
			if (!Array.isArray(inline)) return null;
			let title = "";
			for (const node of inline) {
				if (
					!node ||
					typeof node !== "object" ||
					Array.isArray(node) ||
					node.type !== "text" ||
					typeof node.text !== "string" ||
					node.marks
				)
					return null;
				title += node.text;
			}
			const { hint } = attrsOf(section);
			sections.push({
				id: section.id,
				title,
				hint: typeof hint === "string" ? hint : "",
			});
			count += 1 + blocks.length;
		}
	if (count !== note.blocks.length) return null;
	const { name, icon, style, css } = attrsOf(root);
	return {
		root: { ...root, id: root.id },
		name:
			typeof name === "string"
				? name
				: typeof note.header.title === "string"
					? note.header.title
					: "",
		icon: typeof icon === "string" ? icon : undefined,
		style: validCustomBlockStyle(style) ? style : undefined,
		css: validCustomBlockCss(css) ? css : undefined,
		sections,
	};
}

export function designBlocks({
	root,
	name,
	icon,
	style,
	css,
	sections,
}: BlockDesign): Block[] {
	const attrs = { ...attrsOf(root) };
	attrs.name = name;
	if (icon) attrs.icon = icon;
	else delete attrs.icon;
	if (style) attrs.style = { ...style };
	else delete attrs.style;
	if (css) attrs.css = { ...css };
	else delete attrs.css;
	const paragraph = (parent: string): Block => ({
		id: crypto.randomUUID(),
		type: "paragraph",
		parent,
	});
	return [
		{ ...root, attrs },
		...(sections.length === 0
			? [paragraph(root.id)]
			: sections.flatMap(({ id, title, hint }): Block[] => [
					{
						id,
						type: "toggle",
						parent: root.id,
						attrs: { open: true, ...(hint ? { hint } : {}) },
					},
					{
						id: crypto.randomUUID(),
						type: "heading",
						parent: id,
						attrs: { level: 3 },
						...(title ? { content: [{ type: "text", text: title }] } : {}),
					},
					paragraph(id),
				])),
	];
}

export function newBlockDesign(name: string): Note {
	return {
		header: {
			format: NOTE_FORMAT,
			v: NOTE_FORMAT_VERSION,
			noteId: crypto.randomUUID(),
			title: name,
		},
		blocks: designBlocks({
			root: { id: crypto.randomUUID(), parent: null, type: "customBlock" },
			name,
			icon: undefined,
			sections: [],
		}),
	};
}

/** Copy the design literally, including style, section titles and hints. */
export function copyBlockDesign(note: Note): Block[] {
	const design = blockDesign(note);
	return design ? structuredClone(cloneBlock(note, design.root.id)) : [];
}
