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
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { TooltipProvider } from "@/components/ui/tooltip";
import { historyChanged } from "../app/change-dots";
import { settings } from "../app/settings";
import { type Note, serializeNote } from "../core/note-format";
import type { VcsLogEntry } from "../host/host";
import { MemoryHost } from "../host/memory-host";
import { blocksToDoc, docToBlocks } from "./doc-blocks";
import { NoteEditor, type NoteEditorSlot } from "./NoteEditor";

const path = "Trip.vnote";
const before = "Before.vnote";
const note = (a = "Saved text", b = "Second block"): Note => ({
	header: { format: "vaultops-note", v: 1, noteId: "n" },
	blocks: [a, b].map((text, i) => ({
		id: i === 0 ? "a" : "b",
		parent: null,
		type: "paragraph",
		content: [{ type: "text", text }],
	})),
});

function show(host: MemoryHost, onShowHistory = vi.fn()) {
	const slot: NoteEditorSlot = {};
	render(
		<TooltipProvider>
			<NoteEditor
				doc={blocksToDoc(note().blocks)}
				slot={slot}
				noteId="n"
				history={{ host, path, header: note().header, onShowHistory }}
				onChange={() => {}}
			/>
		</TooltipProvider>,
	);
	const editor = slot.editor;
	if (!editor) throw new Error("Editor did not mount.");
	act(() => editor.view.dom.focus());
	return editor;
}

// Most tests here cover the markers and the byline, which are off by default.
beforeEach(() => {
	settings.set("editor.changeMarkers", true);
	settings.set("editor.blockByline", true);
});

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	localStorage.clear();
});

it("hides history controls when history is off", async () => {
	const host = new MemoryHost();
	const status = vi.spyOn(host.vcs, "status");
	const log = vi.spyOn(host.vcs, "log");
	show(host);
	await waitFor(() => expect(status).toHaveBeenCalled());
	expect(document.querySelector(".block-history-gutter")).toBeNull();
	expect(log).not.toHaveBeenCalled();
});

it("attributes a focused block through a rename and offers the saved word diff", async () => {
	const user = userEvent.setup();
	const host = new MemoryHost();
	await host.writeTextAtomic(path, serializeNote(note()));
	await host.vcs.enable("Sam");
	await host.writeTextAtomic(path, serializeNote(note("Other text")));
	await host.vcs.savePoint("Unrelated edit");
	const baseLog = await host.vcs.log({ skip: 0, limit: 2 });
	const row = (
		entry: VcsLogEntry | undefined,
		subject: string,
		path: string,
		id?: string,
	): VcsLogEntry => {
		if (!entry) throw new Error("Missing test save point");
		return { ...entry, id: id ?? entry.id, path, subject };
	};
	const rename = row(baseLog.entries[0], "Renamed", path);
	const edit = row(baseLog.entries[1], "Finished intro", before);
	const first = row(baseLog.entries[1], "First draft", before, "0000003");
	vi.spyOn(host.vcs, "log").mockImplementation(async ({ path }) => ({
		entries: path ? [rename, edit, first] : [rename],
		hasMore: false,
	}));
	const read = vi
		.spyOn(host.vcs, "show")
		.mockImplementation(async (id) =>
			serializeNote(id === first.id ? note("Early draft") : note()),
		);
	const onShowHistory = vi.fn();
	show(host, onShowHistory);
	const byline = await screen.findByRole("button", {
		name: /Sam, .*Finished intro/,
	});
	expect(byline.closest(".ProseMirror > p")).toBeTruthy();
	await user.click(byline);
	const dialog = await screen.findByRole("dialog", { name: "Block history" });
	expect(dialog.textContent).toContain(edit.shortId);
	await user.click(
		screen.getByRole("button", { name: "Compare with previous" }),
	);
	expect(dialog.querySelector("del")?.textContent).toContain("Early");
	expect(dialog.querySelector("ins")?.textContent).toContain("Saved");
	await user.click(screen.getByRole("button", { name: "Copy ID" }));
	expect(await navigator.clipboard.readText()).toBe(edit.id);
	await user.click(screen.getByRole("button", { name: "Show in History" }));
	expect(onShowHistory).toHaveBeenCalledWith(edit.id);
	expect(read.mock.calls).toContainEqual([rename.id, path]);
	expect(read.mock.calls.filter(([id]) => id !== rename.id)).toEqual([
		[edit.id, before],
		[first.id, before],
	]);
});

it("marks live edits and deletions, restores in one undo step, and clears on save", async () => {
	const host = new MemoryHost();
	await host.writeTextAtomic(path, serializeNote(note()));
	await host.vcs.enable("Sam");
	const editor = show(host);
	const first = editor.view.dom.querySelector("p");
	if (!first) throw new Error("Missing paragraph");
	const rect = new DOMRect(40, 10, 300, 24);
	vi.spyOn(first, "getClientRects").mockReturnValue({
		0: rect,
		length: 1,
		item: () => rect,
		[Symbol.iterator]: [rect][Symbol.iterator].bind([rect]),
	});
	const user = userEvent.setup();

	await screen.findByRole("button", { name: /Sam, .*History turned on/ });
	act(() => editor.view.dispatch(editor.state.tr.insertText("Draft ", 1)));
	const bar = await screen.findByRole("button", { name: "Edited block" });
	expect(screen.getByRole("button", { name: "Not saved yet" })).toBeTruthy();
	await user.hover(bar);
	await user.click(
		await screen.findByRole("button", { name: "Restore this block" }),
	);
	expect(editor.state.doc.firstChild?.textContent).toBe("Saved text");
	act(() => editor.commands.undo());
	expect(editor.state.doc.firstChild?.textContent).toBe("Draft Saved text");

	const last = editor.state.doc.lastChild;
	if (!last) throw new Error("Missing second paragraph");
	act(() =>
		editor.view.dispatch(
			editor.state.tr.delete(
				editor.state.doc.content.size - last.nodeSize,
				editor.state.doc.content.size,
			),
		),
	);
	fireEvent.keyDown(
		await screen.findByRole("button", { name: "Block deleted here" }),
		{ key: "ArrowDown" },
	);
	await user.click(
		await screen.findByRole("button", { name: "Restore this block" }),
	);
	expect(editor.state.doc.lastChild?.textContent).toBe("Second block");
	act(() => editor.commands.undo());
	expect(editor.state.doc.childCount).toBe(1);
	expect(editor.state.doc.firstChild?.textContent).toBe("Draft Saved text");
	await host.writeTextAtomic(
		path,
		serializeNote({ ...note(), blocks: docToBlocks(editor.getJSON()) }),
	);
	await host.vcs.savePoint("Saved the draft");
	act(historyChanged);
	await waitFor(() => {
		expect(screen.queryByRole("button", { name: "Edited block" })).toBeNull();
		expect(
			screen.queryByRole("button", { name: "Block deleted here" }),
		).toBeNull();
	});
	expect(
		await screen.findByRole("button", { name: /Sam, .*Saved the draft/ }),
	).toBeTruthy();
});

it("opens inline review from the bar and its card, and refreshes after saving and discarding", async () => {
	const host = new MemoryHost();
	await host.writeTextAtomic(path, serializeNote(note()));
	await host.vcs.enable("Sam");
	const rect = new DOMRect(40, 10, 300, 24);
	const rects = {
		0: rect,
		length: 1,
		item: () => rect,
		[Symbol.iterator]: [rect][Symbol.iterator].bind([rect]),
	};
	vi.spyOn(HTMLElement.prototype, "getClientRects").mockReturnValue(rects);
	const editor = show(host);
	const user = userEvent.setup();
	await screen.findByRole("button", { name: /Sam, .*History turned on/ });
	act(() => {
		const edit = editor.state.tr.insertText("Draft ", 1);
		edit.insertText("Discard me ", edit.doc.child(0).nodeSize + 1);
		editor.view.dispatch(edit);
	});

	const [firstBar] = await screen.findAllByRole("button", {
		name: "Edited block",
	});
	if (!firstBar) throw new Error("Missing first change bar");
	await user.click(firstBar);
	const peek = () => screen.findByRole("region", { name: "Block change" });
	expect((await peek()).querySelector("ins")?.textContent).toContain("Draft");
	await user.click(
		within(await peek()).getByRole("button", { name: "Save this block…" }),
	);
	const save = screen.getByRole("dialog", { name: "Save this block" });
	fireEvent.change(
		within(save).getByRole("textbox", { name: "Save point description" }),
		{
			target: { value: "Kept the draft" },
		},
	);
	await user.click(
		within(save).getByRole("button", { name: "Make save point" }),
	);
	act(() => editor.commands.setTextSelection(1));
	await screen.findByRole("button", { name: /Sam, .*Kept the draft/ });
	expect(screen.queryByRole("region", { name: "Block change" })).toBeNull();

	await user.hover(await screen.findByRole("button", { name: "Edited block" }));
	const card = await screen.findByRole("dialog", { name: "Block history" });
	await user.click(within(card).getByRole("button", { name: "Review change" }));
	expect((await peek()).querySelector("ins")?.textContent).toContain(
		"Discard me",
	);
	await user.click(
		within(await peek()).getByRole("button", { name: "Discard" }),
	);
	await user.click(screen.getByRole("button", { name: "Discard change" }));
	await screen.findByText(/Use Undo to bring it back/);
	act(() => editor.commands.setTextSelection(1));
	await screen.findByRole("button", { name: /Sam, .*Kept the draft/ });
	await waitFor(() =>
		expect(screen.queryByRole("button", { name: "Edited block" })).toBeNull(),
	);
	expect(editor.getText()).toBe("Draft Saved text\n\nSecond block");
	expect(host.historyLog.at(-1)).toBe("Kept the draft");
});
