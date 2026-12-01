// @vitest-environment happy-dom
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { TooltipProvider } from "@/components/ui/tooltip";
import { historyChanged } from "../app/change-dots";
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

function show(
	host: MemoryHost,
	onShowHistory = vi.fn(),
	onReviewChange?: (id: string) => void,
) {
	const slot: NoteEditorSlot = {};
	render(
		<TooltipProvider>
			<NoteEditor
				doc={blocksToDoc(note().blocks)}
				slot={slot}
				noteId="n"
				history={{ vcs: host.vcs, path, noteId: "n", onShowHistory }}
				onChange={() => {}}
				onReviewChange={onReviewChange}
			/>
		</TooltipProvider>,
	);
	const editor = slot.editor;
	if (!editor) throw new Error("Editor did not mount.");
	act(() => editor.view.dom.focus());
	return editor;
}

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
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
	await user.hover(byline);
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
	expect(read.mock.calls).toEqual([
		[rename.id, path],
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
	await user.click(bar);
	await user.click(screen.getByRole("button", { name: "Restore this block" }));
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
	await user.click(
		await screen.findByRole("button", { name: "Block deleted here" }),
	);
	await user.click(screen.getByRole("button", { name: "Restore this block" }));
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

it("hands a clicked single-block bar to the review callback", async () => {
	const host = new MemoryHost();
	await host.vcs.enable("Sam");
	const review = vi.fn();
	const rect = new DOMRect(40, 10, 300, 24);
	const rects = {
		0: rect,
		length: 1,
		item: () => rect,
		[Symbol.iterator]: [rect][Symbol.iterator].bind([rect]),
	};
	vi.spyOn(HTMLElement.prototype, "getClientRects").mockReturnValue(rects);
	show(host, undefined, review);
	const [bar] = await screen.findAllByRole("button", { name: "New block" });
	if (!bar) throw new Error("Missing bar");
	fireEvent.click(bar);
	expect(review).toHaveBeenCalledWith("a");
});
