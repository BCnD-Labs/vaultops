// @vitest-environment happy-dom

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from "@testing-library/react";
import type { JSONContent } from "@tiptap/core";
import { NodeSelection } from "@tiptap/pm/state";
import { type Editor, EditorContent, useEditor } from "@tiptap/react";
import { afterEach, expect, it, vi } from "vitest";
import {
	type Block,
	type JsonValue,
	parseNote,
	serializeNote,
} from "../core/note-format";
import { outlineOf } from "../core/notes/outline";
import { blocksToDoc, checkBlocks, docToBlocks } from "./doc-blocks";
import { createExtensions } from "./extensions";
import { findMovable, moveOut } from "./move-out";

const original = readFileSync(
	resolve("test-fixtures/custom-block.vnote"),
	"utf8",
);
const note = parseNote(original).note;
if (!note) throw new Error("missing custom block fixture");
const doc = blocksToDoc(note.blocks);

let current: Editor | null = null;

function Harness({ content }: { content: JSONContent }) {
	const editor = useEditor({ content, extensions: createExtensions() });
	current = editor;
	return <EditorContent editor={editor} />;
}

function open(content = doc) {
	render(<Harness content={content} />);
	if (!current) throw new Error("editor did not start");
	return current;
}

afterEach(() => {
	cleanup();
	current = null;
});

function position(editor: Editor, id: string): number {
	let found = -1;
	editor.state.doc.descendants((node, pos) => {
		if (node.attrs.id === id) found = pos;
	});
	if (found < 0) throw new Error(`no block ${id}`);
	return found;
}

function parentOf(editor: Editor, id: string): string | null {
	return (
		docToBlocks(editor.getJSON()).find((block) => block.id === id)?.parent ??
		null
	);
}

function drop(
	editor: Editor,
	id: string,
	hit: { pos: number; inside: number },
) {
	const { view } = editor;
	const source = NodeSelection.create(editor.state.doc, position(editor, id));
	const coords = vi.spyOn(view, "posAtCoords").mockReturnValue(hit);
	act(() => {
		view.dispatch(editor.state.tr.setSelection(source));
		view.dragging = { slice: source.content(), move: true };
		fireEvent.drop(view.dom, { dataTransfer: new DataTransfer() });
	});
	coords.mockRestore();
}

async function menu(trigger: HTMLElement, action: string) {
	fireEvent.keyDown(trigger, { key: "Enter", code: "Enter" });
	fireEvent.click(await screen.findByRole("menuitem", { name: action }));
}

it("previews both modes and applies one undoable style change to one block", async () => {
	const editor = open();
	const before = editor.getJSON();
	const [actions] = await screen.findAllByRole("button", {
		name: "Custom block actions",
	});
	if (!actions) throw new Error("missing custom block menu");
	await menu(actions, "Edit style");
	const dialog = within(
		await screen.findByRole("dialog", { name: "Edit style" }),
	);
	const padding = dialog.getByRole("spinbutton", { name: "Padding (px)" });
	fireEvent.change(padding, { target: { value: "14" } });
	const light = dialog.getByRole("region", { name: "Light preview" });
	const dark = dialog.getByRole("region", { name: "Dark preview" });
	expect(within(light).getAllByText("Sample text")).toHaveLength(2);
	expect(within(dark).getByRole("heading", { name: "Evidence" })).toBeTruthy();
	expect(light.querySelector("style")?.textContent).toContain("padding: 14px");
	expect(dark.querySelector("style")?.textContent).toContain("padding: 14px");
	expect(light.querySelector("style")?.textContent).not.toContain(".cb-title");
	expect(dark.querySelector("style")?.textContent).toContain(".cb-title");

	fireEvent.click(dialog.getByRole("button", { name: "Advanced" }));
	const bodyCss = dialog.getByRole("textbox", {
		name: "Section body dark mode CSS",
	});
	const warnings = document.getElementById(
		bodyCss.getAttribute("aria-describedby") ?? "",
	);
	if (!warnings) throw new Error("missing CSS diagnostics");
	fireEvent.change(bodyCss, { target: { value: ".other { color: red; }" } });
	expect(warnings.textContent).toContain("ignored: .other");
	const apply = dialog.getByRole<HTMLButtonElement>("button", {
		name: "Apply",
	});
	expect(apply.disabled).toBe(true);
	fireEvent.change(bodyCss, {
		target: { value: "position: fixed; font-style: italic" },
	});
	expect(warnings.textContent).toContain("ignored: position: fixed");
	expect(dark.querySelector("style")?.textContent).toContain(
		"font-style: italic",
	);
	expect(dark.querySelector("style")?.textContent).not.toContain(
		"position: fixed",
	);
	expect(light.querySelector("style")?.textContent).not.toContain(
		"font-style: italic",
	);
	expect(editor.getJSON()).toEqual(before);

	const updates = vi.fn();
	editor.on("update", updates);
	fireEvent.click(apply);
	expect(updates).toHaveBeenCalledTimes(1);
	await waitFor(() => expect(document.activeElement).toBe(editor.view.dom));
	const after = editor.getJSON();
	expect(
		editor.state.doc.nodeAt(position(editor, "outline"))?.attrs,
	).toMatchObject({
		style: { padding: 14 },
		css: { dark: { body: "position: fixed; font-style: italic" } },
	});
	expect(docToBlocks(after).filter(({ id }) => id !== "outline")).toEqual(
		docToBlocks(before).filter(({ id }) => id !== "outline"),
	);
	act(() => {
		expect(editor.commands.undo()).toBe(true);
	});
	expect(editor.getJSON()).toEqual(before);
	act(() => {
		expect(editor.commands.redo()).toBe(true);
	});
	expect(editor.getJSON()).toEqual(after);
});

it("opens and saves the fixture byte for byte, excluding only section titles from the outline", async () => {
	expect(checkBlocks(note.blocks)).toEqual({ ok: true });
	const editor = open();
	expect(
		serializeNote({
			header: note.header,
			blocks: docToBlocks(editor.getJSON()),
		}),
	).toBe(original);
	expect(outlineOf(editor.getJSON()).map((heading) => heading.text)).toEqual([
		"Essay",
		"Sources",
	]);
	expect(
		(await screen.findByText("Essay outline"))
			.closest("[data-custom-block]")
			?.getAttribute("data-custom-block"),
	).toBe("outline");
	expect(
		screen.getByText("Check the sources").closest(".cb-body"),
	).not.toBeNull();
});

it("reports illegal nesting, mixed layouts and malformed attribute values", () => {
	const badBlocks: Block[] = [
		{ id: "nested", type: "customBlock", parent: "section-a" },
		{ id: "nested", type: "customBlock", parent: "aside" },
		{ id: "mixed", type: "paragraph", parent: "outline" },
		{ id: "bad", type: "customBlock", parent: null, attrs: { name: 42 } },
		{
			id: "bad",
			type: "customBlock",
			parent: null,
			attrs: { icon: "NotAKebabName" },
		},
		{
			id: "bad",
			type: "customBlock",
			parent: null,
			attrs: { style: { border: "beige" } },
		},
		{
			id: "bad",
			type: "customBlock",
			parent: null,
			attrs: { css: { dark: { body: true } } },
		},
		{
			id: "bad",
			type: "customBlock",
			parent: null,
			attrs: { css: { body: "p { color: red; }" } },
		},
		{ id: "bad", type: "toggle", parent: null, attrs: { hint: "outside" } },
	];
	for (const block of badBlocks) {
		expect(checkBlocks([...note.blocks, block])).toMatchObject({
			ok: false,
			reason: expect.any(String),
		});
	}
	const badSectionAttrs: JsonValue[] = [{ hint: 12 }, { open: "true" }];
	for (const attrs of badSectionAttrs)
		expect(
			checkBlocks(
				note.blocks.map((block) =>
					block.id === "section-a" ? { ...block, attrs } : block,
				),
			),
		).toMatchObject({ ok: false });
});

it("saves collapse state and hides the hint as soon as the body has content", async () => {
	const editor = open();
	await screen.findByText("State your main claim");
	const title = screen.getByRole("heading", { name: "Thesis" });
	expect(title.classList.contains("cb-heading")).toBe(true);
	const section = title.closest<HTMLElement>(".custom-section");
	if (!section) throw new Error("section missing");
	fireEvent.click(
		within(section).getByRole("button", { name: "Collapse toggle" }),
	);
	expect(
		docToBlocks(editor.getJSON()).find((block) => block.id === "section-a")
			?.attrs,
	).toEqual({ hint: "State your main claim" });
	fireEvent.click(
		await within(section).findByRole("button", { name: "Expand toggle" }),
	);
	expect(screen.getByText("State your main claim")).toBeTruthy();
	act(() =>
		editor.view.dispatch(
			editor.state.tr.insertText(
				"My claim",
				position(editor, "section-a-body") + 1,
			),
		),
	);
	await waitFor(() =>
		expect(screen.queryByText("State your main claim")).toBeNull(),
	);
	expect(screen.getByText("My claim").classList.contains("cb-body")).toBe(true);
});

it("adds and removes sections, preserving the original body when adding the first", async () => {
	const editor = open();
	await screen.findByText("Essay outline");
	const aside = screen
		.getByText("Check the sources")
		.closest<HTMLElement>(".custom-block");
	if (!aside) throw new Error("aside missing");
	await menu(
		within(aside).getByRole("button", { name: "Custom block actions" }),
		"Add section",
	);
	expect(screen.getByRole("heading", { name: "Section" })).toBeTruthy();
	const sectionId = editor.state.doc.nodeAt(position(editor, "aside"))
		?.firstChild?.attrs.id;
	expect(typeof sectionId).toBe("string");
	expect(parentOf(editor, "aside-body")).toBe(sectionId);
	const first = screen
		.getByRole("heading", { name: "Thesis" })
		.closest<HTMLElement>(".custom-section");
	if (!first) throw new Error("section missing");
	await menu(
		within(first).getByRole("button", { name: "Section actions" }),
		"Move section down",
	);
	expect(
		docToBlocks(editor.getJSON())
			.filter((block) => block.parent === "outline")
			.map((block) => block.id),
	).toEqual(["section-b", "section-a"]);
	await menu(
		within(aside).getByRole("button", { name: "Section actions" }),
		"Delete section and contents",
	);
	expect(screen.queryByText("Check the sources")).toBeNull();
	fireEvent.click(within(aside).getByRole("button", { name: "Add text" }));
	expect(
		editor.state.doc.nodeAt(position(editor, "aside"))?.firstChild?.type.name,
	).toBe("paragraph");
});

it("undoes deletion of the whole custom block with its sections and attributes", async () => {
	const editor = open();
	const outline = (
		await screen.findByText("Essay outline")
	).closest<HTMLElement>(".custom-block");
	if (!outline) throw new Error("outline missing");
	await menu(
		within(outline).getByRole("button", { name: "Custom block actions" }),
		"Delete custom block",
	);
	expect(screen.queryByText("Thesis")).toBeNull();
	act(() => {
		expect(editor.commands.undo()).toBe(true);
	});
	expect(
		serializeNote({
			header: note.header,
			blocks: docToBlocks(editor.getJSON()),
		}),
	).toBe(original);
});

it("drops a paragraph into an open section and drags it back out", () => {
	const editor = open();
	const heading = position(editor, "section-a-title");
	drop(editor, "right-body", { pos: heading + 1, inside: heading });
	expect(parentOf(editor, "right-body")).toBe("section-a");
	drop(editor, "right-body", { pos: 0, inside: -1 });
	expect(parentOf(editor, "right-body")).toBeNull();
	editor.state.doc.check();
});

it("reorders sections by dragging and refuses a custom block inside another", () => {
	const editor = open();
	const section = position(editor, "section-a");
	drop(editor, "section-b", { pos: section, inside: section });
	const outline = editor.state.doc.nodeAt(position(editor, "outline"));
	expect(outline?.firstChild?.attrs.id).toBe("section-b");
	const target = position(editor, "section-a-body");
	const before = editor.state.doc;
	drop(editor, "aside", { pos: target + 1, inside: target });
	expect(editor.state.doc.eq(before)).toBe(true);
});

it("drags a custom block as one subtree with the same ids and attributes", () => {
	const editor = open();
	const before = editor.state.doc.nodeAt(position(editor, "outline"));
	drop(editor, "outline", { pos: 0, inside: -1 });
	expect(editor.state.doc.firstChild?.eq(before ?? editor.state.doc)).toBe(
		true,
	);
});

it("moves a body block out through the existing Move out command", () => {
	const editor = open();
	const pos = position(editor, "section-a-body");
	expect(findMovable(editor.state.doc, pos + 1)?.from).toBe("section");
	act(() => {
		expect(moveOut(editor, pos)).toBe(true);
	});
	expect(parentOf(editor, "section-a-body")).toBeNull();
	editor.state.doc.check();
});

it("renders a stylesheet scoped to a styled custom block's id and none for an unstyled block", async () => {
	open();
	const styled = (await screen.findByText("Essay outline")).closest(
		"[data-custom-block]",
	);
	const styleEl = styled?.querySelector("style");
	const css = styleEl?.textContent ?? "";
	expect(css).toContain('[data-custom-block="outline"] {');
	expect(css).toContain("border-color: var(--tone-blue);");
	expect(css).toContain("border-style: dashed;");
	expect(css).toContain('[data-custom-block="outline"] .cb-heading {');
	expect(css).toContain(
		'[data-mode="dark"] [data-custom-block="outline"] .cb-title {',
	);
	expect(css).not.toContain('[data-custom-block="aside"]');

	const unstyled = screen
		.getByText("Check the sources")
		.closest("[data-custom-block]");
	expect(unstyled?.querySelector("style")).toBeNull();
});
