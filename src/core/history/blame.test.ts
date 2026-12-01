import { describe, expect, it } from "vitest";
import type { Block, Note } from "../note-format";
import { blameBlocks, deletedGaps } from "./blame";
import { diffBlocks } from "./diff";

const paragraph = (
	id: string,
	text: string,
	parent: string | null = null,
): Block => ({
	id,
	parent,
	type: "paragraph",
	content: [{ type: "text", text }],
});
const note = (blocks: Block[], title = "Trip", noteId = "n"): Note => ({
	header: { format: "vaultops-note", v: 1, noteId, title },
	blocks,
});

async function scan(head: Note, revisions: (Note | null)[], hasMore = false) {
	async function* history() {
		for (const [index, note] of revisions.entries())
			yield { entry: index, note };
	}
	const results = new Map();
	const generator = blameBlocks(head, history(), hasMore);
	for (;;) {
		const next = await generator.next();
		if (next.done) return { results, unresolved: next.value };
		for (const match of next.value) results.set(match.change.id, match);
	}
}

describe("block blame", () => {
	it("traces each block to its newest real change across a rename and unrelated edits", async () => {
		const intro = paragraph("a", "First draft");
		const ending = paragraph("b", "On Friday");
		const first = note([intro, ending]);
		const edited = note([paragraph("a", "Final draft"), ending]);
		const renamed = note(edited.blocks, "Renamed trip");
		const head = note(
			[edited.blocks[0] as Block, paragraph("b", "On Sunday")],
			"Renamed trip",
		);
		const { results } = await scan(head, [head, renamed, edited, first]);
		expect(results.get("a")).toMatchObject({
			entry: 2,
			change: { kind: "changed", before: "First draft", after: "Final draft" },
		});
		expect(results.get("b")).toMatchObject({ entry: 0 });
	});

	it("does not credit the oldest scanned save point if it has no version to compare", async () => {
		const head = note([paragraph("a", "unchanged")]);
		const { results, unresolved } = await scan(head, [head], true);
		expect(results.size).toBe(0);
		expect(unresolved).toBe("older");
	});

	it("recognizes creation and re-creation without attributing a different note at the same path", async () => {
		const first = note([paragraph("a", "new note")]);
		for (const earlier of [
			[],
			[null],
			[note(first.blocks, "Other note", "other")],
		]) {
			const { results } = await scan(first, [first, ...earlier]);
			expect(results.get("a")).toMatchObject({
				entry: 0,
				change: { kind: "added" },
			});
		}
	});

	it("leaves blocks absent from a simplified file log unattributed", async () => {
		const older = note([paragraph("a", "Old")]);
		const head = note([paragraph("a", "Merged")]);
		const { results, unresolved } = await scan(head, [older]);
		expect(results.size).toBe(0);
		expect(unresolved).toBe("unavailable");
	});
});

it("anchors removed runs before a survivor, after the last one, or in the empty editor", () => {
	const container = { id: "list", type: "bulletList", parent: null };
	const keep = paragraph("keep", "Remains");
	const original = [
		container,
		paragraph("child", "Nested", "list"),
		paragraph("first", "Before"),
		keep,
		paragraph("last", "After"),
	];
	expect(deletedGaps(original, diffBlocks(original, [keep]))).toEqual([
		{ ids: ["list", "first"], anchor: "keep", after: false },
		{ ids: ["last"], anchor: "keep", after: true },
	]);
	expect(deletedGaps(original, diffBlocks(original, []))).toEqual([
		{ ids: ["list", "first", "keep", "last"], anchor: null, after: true },
	]);
});
