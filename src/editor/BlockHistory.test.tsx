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
import type { DragHandleProps } from "@tiptap/extension-drag-handle-react";
import { afterEach, expect, it, vi } from "vitest";
import { TooltipProvider } from "@/components/ui/tooltip";
import { settings } from "../app/settings";
import { diffNotes } from "../core/history/diff";
import { type Note, parseNote, serializeNote } from "../core/note-format";
import { MemoryHost } from "../host/memory-host";
import { reviewBlockChange } from "./BlockHistory";
import { blocksToDoc } from "./doc-blocks";
import { NoteEditor, type NoteEditorSlot } from "./NoteEditor";

vi.mock("@tiptap/extension-drag-handle-react", () => ({
	default: (props: DragHandleProps) => {
		props.onNodeChange?.({
			node: props.editor.state.doc.firstChild,
			editor: props.editor,
			pos: 0,
		});
		return props.children;
	},
}));

const path = "Note.vnote";
const header: Note["header"] = {
	format: "vaultops-note",
	v: 1,
	noteId: "note-1",
};
const note = (first: string, second: string): Note => ({
	header,
	blocks: [
		{
			id: "a",
			type: "paragraph",
			parent: null,
			content: [{ type: "text", text: first }],
		},
		{
			id: "b",
			type: "paragraph",
			parent: null,
			content: [{ type: "text", text: second }],
		},
	],
});
const base = note("Old first", "Old second");
const edited = note("New first", "New second");

async function setup(history: "on" | "off" | "merge" = "on") {
	const host = new MemoryHost();
	await host.writeTextAtomic(path, serializeNote(base));
	if (history !== "off") await host.vcs.enable("Sam");
	await host.writeTextAtomic(path, serializeNote(edited));
	if (history === "merge") {
		const status = await host.vcs.status();
		vi.spyOn(host.vcs, "status").mockResolvedValue({
			...status,
			merging: true,
		});
	}
	const slot: NoteEditorSlot = {};
	const onChange = vi.fn();
	const view = render(
		<TooltipProvider>
			<NoteEditor
				doc={blocksToDoc(edited.blocks)}
				history={{ host, path, header }}
				noteId={header.noteId}
				onChange={onChange}
				slot={slot}
			/>
		</TooltipProvider>,
	);
	const editor = slot.editor;
	if (!editor) throw new Error("No editor mounted");
	if (history !== "off")
		await screen.findByRole("button", { name: "Block actions" });
	return { host, editor, onChange, view };
}

afterEach(() => {
	cleanup();
	settings.reset("history.words");
});

it("opens from the grip, saves one word change, then navigates the remaining change", async () => {
	const { host, editor, view, onChange } = await setup();
	const file = await host.readText(path);
	fireEvent.click(screen.getByRole("button", { name: "Block actions" }));
	fireEvent.click(
		await screen.findByRole("menuitem", { name: "Review change" }),
	);
	const peek = await screen.findByRole("region", { name: "Block change" });
	expect(peek.closest(".ProseMirror")).toBe(editor.view.dom);
	expect(
		view.container.querySelector(".ProseMirror > p")?.nextElementSibling,
	).toBe(peek.parentElement);
	expect(peek.querySelector("del")?.textContent?.trim()).toBe("Old");
	expect(peek.querySelector("ins")?.textContent?.trim()).toBe("New");
	fireEvent.click(
		within(peek).getByRole("button", { name: "Next changed block" }),
	);
	expect(peek.textContent).toContain("second");
	fireEvent.click(
		within(peek).getByRole("button", { name: "Previous changed block" }),
	);
	fireEvent.click(
		within(peek).getByRole("button", { name: "Save this block…" }),
	);
	fireEvent.change(
		screen.getByRole("textbox", { name: "Save point description" }),
		{ target: { value: "First block" } },
	);
	fireEvent.click(screen.getByRole("button", { name: "Make save point" }));

	await waitFor(() => expect(host.historyLog.at(-1)).toBe("First block"));
	const head = (await host.vcs.log({ skip: 0, limit: 1 })).entries[0];
	const saved = parseNote(await host.vcs.show(head?.id ?? "", path)).note;
	expect(diffNotes(base, saved).blocks.map((block) => block.id)).toEqual(["a"]);
	expect(diffNotes(saved, edited).blocks.map((block) => block.id)).toEqual([
		"b",
	]);
	expect(await host.readText(path)).toBe(file);
	expect(onChange).not.toHaveBeenCalled();
	await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
	act(() => reviewBlockChange(editor, "b"));
	expect(
		(await screen.findByRole("region", { name: "Block change" })).textContent,
	).toContain("second");
});

it("confirms discard, keeps the other edit, and restores the edit with one undo", async () => {
	const { editor, onChange } = await setup();
	act(() => reviewBlockChange(editor, "a"));
	const peek = await screen.findByRole("region", { name: "Block change" });
	fireEvent.click(within(peek).getByRole("button", { name: "Discard" }));
	expect(editor.getText()).toContain("New first");
	fireEvent.click(screen.getByRole("button", { name: "Discard change" }));
	await screen.findByText(/Use Undo to bring it back/);
	expect(editor.getText()).toBe("Old first\n\nNew second");
	expect(onChange).toHaveBeenCalledTimes(1);
	act(() => {
		editor.commands.undo();
	});
	expect(editor.getText()).toBe("New first\n\nNew second");
});

it("hides review when history is off and explains disabled actions during a merge", async () => {
	const { editor, view } = await setup("off");
	act(() => reviewBlockChange(editor, "a"));
	expect(screen.queryByRole("region", { name: "Block change" })).toBeNull();
	view.unmount();
	const merging = await setup("merge");
	act(() => reviewBlockChange(merging.editor, "a"));
	const peek = await screen.findByRole("region", { name: "Block change" });
	await within(peek).findByText(/Finish or cancel the merge/);
	expect(
		within(peek).getByRole<HTMLButtonElement>("button", { name: "Discard" })
			.disabled,
	).toBe(true);
	expect(
		within(peek).getByRole<HTMLButtonElement>("button", {
			name: "Save this block…",
		}).disabled,
	).toBe(true);
});

it("updates the active peek and save dialog when Git words are selected", async () => {
	const { editor } = await setup();
	act(() => reviewBlockChange(editor, "a"));
	const peek = await screen.findByRole("region", { name: "Block change" });
	act(() => settings.set("history.words", "git"));
	fireEvent.click(
		within(peek).getByRole("button", { name: "Commit this block…" }),
	);
	const dialog = screen.getByRole("dialog", { name: "Commit this block" });
	expect(
		within(dialog).getByRole("textbox", { name: "Commit message" }),
	).toBeTruthy();
	expect(within(dialog).getByRole("button", { name: "Commit" })).toBeTruthy();
});

it("keeps the note quiet by default and opens a block's history from the grip", async () => {
	localStorage.clear();
	const { editor, view } = await setup();
	act(() => editor.view.dom.focus());
	// Off by default: no margin markers and no byline under the block.
	await waitFor(() =>
		expect(view.container.querySelector(".block-history-gutter")).toBeTruthy(),
	);
	expect(
		view.container.querySelector(".block-history-gutter button"),
	).toBeNull();
	expect(
		view.container.querySelector(".block-history-inline button"),
	).toBeNull();

	fireEvent.click(screen.getByRole("button", { name: "Block actions" }));
	fireEvent.click(
		await screen.findByRole("menuitem", { name: "Last change…" }),
	);
	const card = await screen.findByRole("dialog", { name: "Block history" });
	expect(card.textContent).toContain("Sam");
	expect(
		within(card).getByRole("button", { name: "Review change" }),
	).toBeTruthy();
	const byline = view.container.querySelector(".block-history-inline");
	expect(byline?.closest(".ProseMirror > p")).toBeTruthy();

	fireEvent.keyDown(card, { key: "Escape" });
	await waitFor(() =>
		expect(screen.queryByRole("dialog", { name: "Block history" })).toBeNull(),
	);
	expect(
		view.container.querySelector(".block-history-inline button"),
	).toBeNull();
});

it("shows the markers and the byline when they are switched on", async () => {
	settings.set("editor.changeMarkers", true);
	settings.set("editor.blockByline", true);
	const { editor } = await setup();
	act(() => editor.view.dom.focus());
	expect(
		await screen.findByRole("button", { name: "Not saved yet" }),
	).toBeTruthy();
	localStorage.clear();
});
