import { describe, expect, it } from "vitest";
import {
	arrangeSlashItems,
	EMPTY_SLASH_LAYOUT,
	moveSlashItem,
	moveSlashSection,
	orderedSections,
	parseSlashLayout,
	serializeSlashLayout,
	setSlashItemHidden,
} from "./slash-layout";

const SECTIONS = ["Write", "Plan", "Media"];
const ITEMS = [
	{ id: "text", section: "Write" },
	{ id: "h1", section: "Write" },
	{ id: "quote", section: "Write" },
	{ id: "task", section: "Plan" },
	{ id: "date", section: "Plan" },
	{ id: "image", section: "Media" },
];
const ids = (items: { id: string }[]) => items.map((i) => i.id);

describe("slash layout", () => {
	it("reads nothing, junk or bad shapes as the default layout", () => {
		expect(parseSlashLayout("")).toEqual(EMPTY_SLASH_LAYOUT);
		expect(parseSlashLayout("{not json")).toEqual(EMPTY_SLASH_LAYOUT);
		expect(parseSlashLayout("[1,2]")).toEqual({
			sections: [],
			order: [],
			hidden: [],
		});
		expect(
			parseSlashLayout(JSON.stringify({ hidden: ["h1", 3, "h1"], order: "x" })),
		).toEqual({ sections: [], order: [], hidden: ["h1"] });
	});

	it("stores the default layout as nothing and round-trips the rest", () => {
		expect(serializeSlashLayout(EMPTY_SLASH_LAYOUT)).toBe("");
		const layout = { sections: ["Plan"], order: ["h1"], hidden: ["quote"] };
		expect(parseSlashLayout(serializeSlashLayout(layout))).toEqual(layout);
	});

	it("keeps the default order with no layout", () => {
		expect(ids(arrangeSlashItems(ITEMS, SECTIONS, EMPTY_SLASH_LAYOUT))).toEqual(
			ids(ITEMS),
		);
	});

	it("orders sections and items, leaving unmentioned ones at their default place", () => {
		const layout = {
			sections: ["Media", "gone"],
			order: ["quote", "date", "unknown"],
			hidden: [],
		};
		expect(orderedSections(SECTIONS, layout)).toEqual([
			"Media",
			"Write",
			"Plan",
		]);
		expect(ids(arrangeSlashItems(ITEMS, SECTIONS, layout))).toEqual([
			"image",
			"quote",
			"text",
			"h1",
			"date",
			"task",
		]);
	});

	it("moves an item within its section and keeps the others", () => {
		const start = arrangeSlashItems(ITEMS, SECTIONS, EMPTY_SLASH_LAYOUT);
		const once = moveSlashItem(start, EMPTY_SLASH_LAYOUT, "quote", 0);
		const after = arrangeSlashItems(ITEMS, SECTIONS, once);
		expect(ids(after)).toEqual([
			"quote",
			"text",
			"h1",
			"task",
			"date",
			"image",
		]);
		const twice = moveSlashItem(after, once, "task", 5);
		expect(ids(arrangeSlashItems(ITEMS, SECTIONS, twice))).toEqual([
			"quote",
			"text",
			"h1",
			"date",
			"task",
			"image",
		]);
		expect(moveSlashItem(after, once, "missing", 0)).toBe(once);
	});

	it("moves a section", () => {
		const layout = moveSlashSection(SECTIONS, EMPTY_SLASH_LAYOUT, "Media", 0);
		expect(orderedSections(SECTIONS, layout)).toEqual([
			"Media",
			"Write",
			"Plan",
		]);
		expect(moveSlashSection(SECTIONS, layout, "nope", 0)).toBe(layout);
	});

	it("hides and shows an item", () => {
		const hidden = setSlashItemHidden(EMPTY_SLASH_LAYOUT, "h1", true);
		expect(hidden.hidden).toEqual(["h1"]);
		expect(setSlashItemHidden(hidden, "h1", true).hidden).toEqual(["h1"]);
		expect(setSlashItemHidden(hidden, "h1", false).hidden).toEqual([]);
	});
});
