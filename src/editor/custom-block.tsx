import { type Attributes, Node } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import { Fragment } from "@tiptap/pm/model";
import { Plugin, Selection, TextSelection } from "@tiptap/pm/state";
import {
	NodeViewContent,
	type NodeViewProps,
	NodeViewWrapper,
	ReactNodeViewRenderer,
} from "@tiptap/react";
import { Ellipsis, PanelsTopLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ICON_BY_NAME } from "../app/iconCatalog";
import {
	applyCustomBlockStyle,
	validCustomBlockCss,
	validCustomBlockStyle,
} from "../core/notes/custom-block-attrs";

// Preserve the typed values through Tiptap's HTML clipboard as well as JSON.
function jsonAttribute(name: string, valid: (value: unknown) => boolean) {
	const key = `data-cb-${name}`;
	return {
		default: null,
		parseHTML: (element: HTMLElement) => {
			const value = element.getAttribute(key);
			try {
				const parsed: unknown = value === null ? null : JSON.parse(value);
				return valid(parsed) ? parsed : null;
			} catch {
				return null;
			}
		},
		renderHTML: (attrs: Attributes) =>
			attrs[name] === null ? {} : { [key]: JSON.stringify(attrs[name]) },
	};
}

function CustomBlockView({ editor, node, getPos }: NodeViewProps) {
	const { id, name, icon, style, css } = node.attrs;
	const Icon =
		(typeof icon === "string" ? ICON_BY_NAME.get(icon) : undefined) ??
		PanelsTopLeft;
	const title = typeof name === "string" && name ? name : "Custom block";
	const stylesheet =
		typeof id === "string" ? applyCustomBlockStyle(id, style, css) : undefined;
	const sectioned = node.firstChild?.type.name === "customSection";

	const addSection = () => {
		const pos = getPos();
		const { state, view } = editor;
		if (pos === undefined || !editor.isEditable) return;
		const block = state.doc.nodeAt(pos);
		const headingType = state.schema.nodes.heading;
		const sectionType = state.schema.nodes.customSection;
		if (block?.type.name !== "customBlock" || !headingType || !sectionType)
			return;
		const hasSections = block.firstChild?.type === sectionType;
		const label = "Section";
		const heading = headingType.create({ level: 3 }, state.schema.text(label));
		const section = sectionType.create(
			{ open: true },
			Fragment.from(heading).append(
				hasSections ? Fragment.empty : block.content,
			),
		);
		const end = pos + block.nodeSize - 1;
		const start = hasSections ? end : pos + 1;
		const tr = state.tr.replaceWith(start, end, section);
		tr.setSelection(
			TextSelection.create(tr.doc, start + 2, start + 2 + label.length),
		);
		view.dispatch(tr.scrollIntoView());
		view.focus();
	};

	const addText = () => {
		const pos = getPos();
		const { state, view } = editor;
		const paragraph = state.schema.nodes.paragraph?.create();
		if (pos === undefined || !paragraph || !editor.isEditable) return;
		const block = state.doc.nodeAt(pos);
		if (block?.type.name !== "customBlock" || block.childCount !== 0) return;
		const tr = state.tr.insert(pos + 1, paragraph);
		tr.setSelection(TextSelection.create(tr.doc, pos + 2));
		view.dispatch(tr);
		view.focus();
	};

	const deleteBlock = () => {
		const pos = getPos();
		const { state, view } = editor;
		if (pos === undefined || !editor.isEditable) return;
		const block = state.doc.nodeAt(pos);
		if (block?.type.name !== "customBlock") return;
		const tr = closeHistory(state.tr).deleteRange(pos, pos + block.nodeSize);
		tr.setSelection(Selection.near(tr.doc.resolve(tr.mapping.map(pos))));
		view.dispatch(tr.scrollIntoView());
		view.focus();
	};

	return (
		<NodeViewWrapper className="custom-block" data-custom-block={id}>
			{stylesheet && <style contentEditable={false}>{stylesheet}</style>}
			<div className="cb-title" contentEditable={false}>
				<Icon size={16} aria-hidden="true" />
				<span>{title}</span>
				{editor.isEditable && (
					<DropdownMenu modal={false}>
						<DropdownMenuTrigger asChild>
							<Button
								type="button"
								variant="ghost"
								size="icon-sm"
								aria-label="Custom block actions"
							>
								<Ellipsis aria-hidden="true" />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent
							align="end"
							onCloseAutoFocus={(event) => event.preventDefault()}
						>
							<DropdownMenuItem onSelect={addSection}>
								Add section
							</DropdownMenuItem>
							<DropdownMenuItem variant="destructive" onSelect={deleteBlock}>
								Delete custom block
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				)}
			</div>
			<NodeViewContent className={sectioned ? undefined : "cb-body"} />
			{editor.isEditable && node.childCount === 0 && (
				<Button
					type="button"
					variant="ghost"
					size="sm"
					contentEditable={false}
					onClick={addText}
				>
					Add text
				</Button>
			)}
		</NodeViewWrapper>
	);
}

export const CustomBlock = Node.create({
	name: "customBlock",
	content: "customSection+ | block*",
	defining: true,
	isolating: true,

	addAttributes() {
		return {
			name: jsonAttribute("name", (value) => typeof value === "string"),
			icon: jsonAttribute("icon", (value) => typeof value === "string"),
			style: jsonAttribute("style", validCustomBlockStyle),
			css: jsonAttribute("css", validCustomBlockCss),
		};
	},

	parseHTML() {
		return [{ tag: 'div[data-type="customBlock"]' }];
	},

	renderHTML({ HTMLAttributes }) {
		return ["div", { ...HTMLAttributes, "data-type": "customBlock" }, 0];
	},

	addNodeView() {
		return ReactNodeViewRenderer(CustomBlockView);
	},

	addProseMirrorPlugins() {
		return [
			new Plugin({
				filterTransaction(tr) {
					if (!tr.docChanged) return true;
					// A direct heading toggle is reserved for sections in the file.
					// Prevent pasted or reformatted ordinary toggles from taking that shape.
					let ambiguous = false;
					tr.doc.descendants((node, _pos, parent) => {
						if (
							parent?.type.name === "customBlock" &&
							node.type.name === "toggle" &&
							node.firstChild?.type.name === "heading"
						)
							ambiguous = true;
						return !ambiguous;
					});
					return !ambiguous;
				},
			}),
		];
	},
});
