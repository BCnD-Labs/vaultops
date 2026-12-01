import { describe, expect, it } from "vitest";
import { type Block, type Note, serializeNote } from "../note-format";
import { replaceBlockVersion, saveBlockVersion } from "./block-version";
import { diffNotes } from "./diff";

const block = (id: string, text = id, parent: string | null = null): Block => ({
	id,
	type: "paragraph",
	parent,
	content: [{ type: "text", text }],
});
const note = (blocks: Block[], title = "Original"): Note => ({
	header: { format: "vaultops-note", v: 1, noteId: "one", title },
	blocks,
});
const callout: Block = { id: "box", parent: null, type: "callout" };

const save = (head: Note | null, current: Note, id: string) =>
	saveBlockVersion(head && serializeNote(head), serializeNote(current), id);

describe("single-block history", () => {
	it("uses canonical note text and preserves the old header and other edits", () => {
		const head = note([block("a"), block("b")]);
		const current = note(
			[block("a", "revised"), block("b", "also revised")],
			"Renamed",
		);
		expect(save(head, current, "a")).toBe(
			serializeNote(note([block("a", "revised"), block("b")])),
		);
	});

	it("saves an addition at the right depth or as the first block of a new note", () => {
		const child = block("a", "a", "box");
		const added = block("new", "new", "box");
		const head = note([callout, child, block("b")]);
		const current = note([callout, child, added, block("b", "changed")]);
		expect(save(head, current, "new")).toBe(
			serializeNote(note([callout, child, added, block("b")])),
		);
		expect(save(null, current, "box")).toBe(
			serializeNote(note([callout, child, added])),
		);
		expect(() => save(null, current, "new")).toThrow("parent is missing");
	});

	it("moves a container with its subtrees and can delete the whole subtree", () => {
		const child = block("a", "a", "box");
		const b = block("b");
		const c = block("c");
		const head = note([callout, child, b, c]);
		expect(save(head, note([b, c, callout, child]), "box")).toBe(
			serializeNote(note([b, c, callout, child])),
		);
		expect(save(head, note([b, c]), "box")).toBe(serializeNote(note([b, c])));
	});

	it("discards only the selected edit, without reverting an unrelated move", () => {
		const head = note([block("a"), block("b"), block("c")]);
		const working = note(
			[block("c"), block("a", "changed"), block("b", "other")],
			"Live",
		);
		const change = diffNotes(head, working).blocks.find(({ id }) => id === "a");
		expect(
			replaceBlockVersion(working, head, "a", change?.moved ?? false),
		).toEqual(note([block("c"), block("a"), block("b", "other")], "Live"));
		expect(
			replaceBlockVersion(note([block("b"), block("c")]), head, "a", false),
		).toEqual(head);
	});

	it("refuses overlapping nested moves and a different note identity", () => {
		const head = note([callout, block("a", "a", "box")]);
		expect(() => save(head, note([callout, block("a")]), "box")).toThrow(
			"moved into or out",
		);
		const other = { ...head, header: { ...head.header, noteId: "other" } };
		expect(() => save(head, other, "box")).toThrow("different note");
		expect(() =>
			saveBlockVersion("broken", serializeNote(head), "box"),
		).toThrow("cannot be used");
	});
});
