// @vitest-environment happy-dom
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Editor } from "@tiptap/core";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Note } from "../core/note-format";
import { blockDesign } from "../core/notes/block-designs";
import { createNote, loadNote } from "../core/notes/repository";
import { BLOCK_DESIGNS, saveTemplate } from "../core/notes/templates";
import { shortcutKey } from "../core/settings/shortcuts";
import { MemoryHost } from "../host/memory-host";
import { App } from "./App";
import { loadVault } from "./session";
import { settings } from "./settings";

const notify = vi.hoisted(() => vi.fn());
vi.mock("../ui/notify", () => ({ notify }));

beforeEach(() => {
	localStorage.setItem("vaultops:sidebar-mode", "navigator");
	(settings.set as (key: string, value: unknown) => unknown)(
		shortcutKey("open-templates"),
		"Ctrl+Alt+T",
	);
});
afterEach(() => {
	cleanup();
	localStorage.clear();
	notify.mockClear();
	(settings.set as (key: string, value: unknown) => unknown)(
		shortcutKey("open-templates"),
		"",
	);
});

const template: Note = {
	header: { format: "vaultops-note", v: 1, noteId: "t", title: "Meeting" },
	blocks: [
		{
			id: "a",
			type: "paragraph",
			parent: null,
			content: [{ type: "text", text: "Agenda for {{title}}" }],
		},
	],
};

async function openApp(folder: string, source = template) {
	const host = new MemoryHost();
	await loadVault(host);
	await host.makeFolder(folder);
	await createNote(host, folder, "Alpha");
	await saveTemplate(host, "Meeting", source);
	render(<App host={host} />);
	await screen.findByRole("textbox", { name: "Title" });
	act(() => {
		fireEvent.keyDown(window, {
			key: "T",
			code: "KeyT",
			ctrlKey: true,
			altKey: true,
		});
	});
	return host;
}

it("makes a note from a template in the current folder, opens it and closes the manager", async () => {
	const host = await openApp("Work");
	const u = userEvent.setup();
	const manager = await screen.findByRole("dialog", {
		name: "Template manager",
	});
	await u.click(
		await within(manager).findByRole("treeitem", { name: "Meeting" }),
	);
	await u.click(
		await within(manager).findByRole("button", {
			name: "New note from this template",
		}),
	);
	await waitFor(() =>
		expect(
			screen.queryByRole("dialog", { name: "Template manager" }),
		).toBeNull(),
	);
	await waitFor(() =>
		expect(notify).toHaveBeenCalledWith('Created "Meeting" from the template.'),
	);
	const { note } = await loadNote(host, "Work/Meeting.vnote");
	if (!note) throw new Error("note not readable");
	expect(note.header.title).toBe("Meeting");
	expect(note.blocks).toHaveLength(1);
	expect(note.blocks[0]?.content).toEqual([
		{ type: "text", text: "Agenda for Meeting" },
	]);
	// Fresh ids: the template's block id is not reused.
	expect(note.blocks[0]?.id).not.toBe("a");
	expect(
		(
			(await screen.findByRole("textbox", {
				name: "Title",
			})) as HTMLInputElement
		).value,
	).toBe("Meeting");
});

it("fills the title, body and properties, then opens the note at the cursor", async () => {
	const host = await openApp("Work", {
		header: {
			...template.header,
			titleTemplate: "Plan for {{?Client}}",
			props: { Client: { type: "text", value: "" } },
		},
		blocks: [
			{
				id: "a",
				type: "paragraph",
				parent: null,
				content: [
					{ type: "text", text: "{{prompt:Client|text|Ada}}" },
					{ type: "text", text: "{{cursor}}", marks: [{ type: "bold" }] },
					{ type: "text", text: "!" },
				],
			},
		],
	});
	const u = userEvent.setup();
	await u.click(await screen.findByRole("treeitem", { name: "Meeting" }));
	await u.click(
		screen.getByRole("button", { name: "New note from this template" }),
	);
	const input = await screen.findByRole<HTMLInputElement>("textbox", {
		name: "Client",
	});
	expect(input.value).toBe("Ada");
	expect(document.activeElement).toBe(input);
	await u.clear(input);
	await u.type(input, "Grace{Enter}");
	await waitFor(() => {
		const field = document.activeElement as
			| (HTMLElement & { editor?: Editor })
			| null;
		expect(field?.editor?.state.doc.textContent).toBe("Grace!");
		expect(field?.editor?.state.selection.$from.parentOffset).toBe(5);
	});
	const { note } = await loadNote(host, "Work/Plan for Grace.vnote");
	expect(note?.header.title).toBe("Plan for Grace");
	expect(note?.header.props).toEqual({
		Client: { type: "text", value: "Grace" },
	});
});

it("manages a block design and inserts independent copies through both entry points", async () => {
	const host = await openApp("Work");
	const u = userEvent.setup();
	const designPath = `${BLOCK_DESIGNS}/Writing/Essay outline.vnote`;
	const notePath = "Work/Essay outline.vnote";
	await u.click(await screen.findByRole("tab", { name: "Blocks" }));
	const manager = within(
		screen.getByRole("dialog", { name: "Template manager" }),
	);
	expect(await screen.findByText(/No block designs yet/)).toBeTruthy();
	expect(await host.kindOf(BLOCK_DESIGNS)).toBeNull();
	await u.click(manager.getByRole("button", { name: "New folder" }));
	await u.type(
		await screen.findByRole("textbox", { name: "Folder name" }),
		"Writing{Enter}",
	);
	await u.click(await screen.findByRole("treeitem", { name: "Writing" }));
	await u.click(screen.getByRole("button", { name: "New block design" }));
	await u.type(
		await screen.findByRole("textbox", { name: "Block design name" }),
		"Essay outline{Enter}",
	);
	expect(await screen.findByText("No sections (callout)")).toBeTruthy();
	const initial = await host.readText(designPath);
	expect((await loadVault(host)).notes.map(({ path }) => path)).toEqual([
		"Work/Alpha.vnote",
	]);

	await u.click(manager.getByRole("button", { name: "Add icon" }));
	await u.type(
		await screen.findByRole("searchbox", { name: "Search icons" }),
		"clipboard-list",
	);
	await u.click(
		await screen.findByRole("button", { name: "Icon clipboard-list" }),
	);
	for (const [index, title] of ["{{title}}", "Thesis", "Unused"].entries()) {
		await u.click(screen.getByRole("button", { name: "Add section" }));
		const input = screen.getByRole("textbox", {
			name: `Section ${index + 1} title`,
		});
		await u.clear(input);
		fireEvent.change(input, { target: { value: title } });
	}
	await u.click(screen.getByRole("button", { name: "Move section 2 up" }));
	await u.click(screen.getByRole("button", { name: "Remove section 3" }));
	await u.type(
		screen.getByRole("textbox", { name: "Section 1 hint" }),
		"State the main claim",
	);
	fireEvent.change(manager.getByRole("spinbutton", { name: "Padding (px)" }), {
		target: { value: "14" },
	});
	await u.click(manager.getByRole("button", { name: "Advanced" }));
	fireEvent.change(
		manager.getByRole("textbox", { name: "Title dark mode CSS" }),
		{
			target: { value: "color: rebeccapurple" },
		},
	);
	await u.click(manager.getByRole("button", { name: "Save" }));
	await waitFor(() => expect(screen.queryByText("Unsaved changes")).toBeNull());
	const { note: saved } = await loadNote(host, designPath);
	const structure = (note: Note | null) => {
		const design = blockDesign(note);
		return (
			design && {
				name: design.name,
				icon: design.icon,
				style: design.style,
				css: design.css,
				sections: design.sections.map(({ title, hint }) => ({ title, hint })),
			}
		);
	};
	expect(structure(saved)).toEqual({
		name: "Essay outline",
		icon: "clipboard-list",
		style: { padding: 14 },
		css: { dark: { title: "color: rebeccapurple" } },
		sections: [
			{ title: "Thesis", hint: "State the main claim" },
			{ title: "{{title}}", hint: "" },
		],
	});
	const [replacement] = await host.list(".vaultops/recovery");
	expect(
		await host.readText(
			`.vaultops/recovery/${replacement?.name}/blocks/Writing/Essay outline.vnote`,
		),
	).toBe(initial);

	await u.click(screen.getByRole("button", { name: "Use in new note" }));
	await waitFor(() =>
		expect(notify).toHaveBeenCalledWith(
			'Created "Essay outline" from the block design.',
		),
	);
	const { note: first } = await loadNote(host, notePath);
	expect(structure(first)).toEqual(structure(saved));
	expect(first?.header.noteId).not.toBe(saved?.header.noteId);
	if (!first || !saved) throw new Error("The note or design was not loaded");
	const firstBody = first.blocks.find((block) => block.type === "paragraph");
	const editor = await waitFor(() => {
		const field = document.querySelector<HTMLElement & { editor: Editor }>(
			".ProseMirror",
		);
		if (!field?.editor) throw new Error("The editor was not loaded");
		expect(document.activeElement).toBe(field);
		expect(field.editor.state.selection.$from.parent.attrs.id).toBe(
			firstBody?.id,
		);
		return field;
	});
	act(() => {
		editor.editor.commands.insertContentAt(
			editor.editor.state.doc.content.size,
			{
				type: "paragraph",
				content: [{ type: "text", text: "/Essay" }],
			},
		);
	});
	await screen.findByRole("option", { name: /^Essay outline/ });
	act(() => {
		editor.editor.commands.insertContent(" ");
	});
	act(() => {
		editor.editor.commands.insertContent("outline");
	});
	await waitFor(() => {
		const item = screen.getByRole("option", { name: /^Essay outline/ });
		expect(item.previousElementSibling?.textContent).toBe("Custom blocks");
	});
	act(() => {
		const view = editor.editor.view;
		view.someProp("handleKeyDown", (handle) =>
			handle(view, new KeyboardEvent("keydown", { key: "Enter" })),
		);
	});
	await waitFor(() =>
		expect(editor.querySelectorAll(".custom-block")).toHaveLength(2),
	);
	await waitFor(async () =>
		expect((await loadNote(host, notePath)).note?.blocks).toHaveLength(
			2 * first.blocks.length,
		),
	);
	const { note: both } = await loadNote(host, notePath);
	if (!both) throw new Error("The copies were not saved");
	expect(both.blocks.slice(0, first.blocks.length)).toEqual(first.blocks);
	expect(
		structure({ ...both, blocks: both.blocks.slice(first.blocks.length) }),
	).toEqual(structure(first));
	const ids = [...saved.blocks, ...both.blocks].map((block) => block.id);
	expect(new Set(ids).size).toBe(ids.length);

	fireEvent.keyDown(window, {
		key: "T",
		code: "KeyT",
		ctrlKey: true,
		altKey: true,
	});
	await u.click(await screen.findByRole("treeitem", { name: "Essay outline" }));
	await u.click(screen.getByRole("button", { name: "Rename" }));
	const name = await screen.findByRole("textbox", {
		name: "Block design name",
	});
	await u.clear(name);
	await u.type(name, "Speech outline{Enter}");
	await screen.findByRole("treeitem", { name: "Speech outline" });
	const renamed = `${BLOCK_DESIGNS}/Writing/Speech outline.vnote`;
	const renamedText = await host.readText(renamed);
	expect(blockDesign((await loadNote(host, renamed)).note)?.name).toBe(
		"Speech outline",
	);
	await u.click(
		screen.getByRole("button", { name: "Actions for Speech outline" }),
	);
	await u.click(await screen.findByRole("menuitem", { name: "Delete" }));
	await u.click(await screen.findByRole("button", { name: "Delete" }));
	await waitFor(() =>
		expect(
			screen.queryByRole("treeitem", { name: "Speech outline" }),
		).toBeNull(),
	);
	expect(await host.kindOf(renamed)).toBeNull();
	const recovery = await host.list(".vaultops/recovery");
	const files = await Promise.all(
		recovery.map(({ name }) =>
			host
				.readText(
					`.vaultops/recovery/${name}/blocks/Writing/Speech outline.vnote`,
				)
				.catch(() => null),
		),
	);
	expect(files).toContain(renamedText);
	expect((await loadNote(host, notePath)).note?.blocks).toEqual(both.blocks);
});
