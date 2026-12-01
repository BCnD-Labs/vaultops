import { expect, it, vi } from "vitest";
import { vcsWords } from "../core/history/words";
import {
	COMMAND_GROUPS,
	COMMANDS,
	filterCommands,
	groupCommands,
} from "./commands";

const context = () => ({
	onNewFolder: vi.fn(),
	onToggle: vi.fn(),
	onNavigate: vi.fn(),
});

it("has unique ids and puts every command in a known group", () => {
	expect(new Set(COMMANDS.map((c) => c.id)).size).toBe(COMMANDS.length);
	for (const c of COMMANDS) expect(COMMAND_GROUPS).toContain(c.group);
});

it("hides the reading command until the app can toggle reading", () => {
	expect(filterCommands("", context()).map((c) => c.id)).not.toContain(
		"toggle-reading",
	);
	const withReading = { ...context(), onToggleReading: vi.fn() };
	expect(filterCommands("", withReading).map((c) => c.id)).toContain(
		"toggle-reading",
	);
});

it("offers Move note to folder only when a note can be moved", () => {
	expect(filterCommands("", context()).map((c) => c.id)).not.toContain(
		"move-note",
	);
	const withMove = { ...context(), onMoveNote: vi.fn() };
	const found = filterCommands("move", withMove);
	expect(found.map((c) => c.id)).toEqual(["move-note"]);
	found[0]?.run(withMove);
	expect(withMove.onMoveNote).toHaveBeenCalledOnce();
});

it("filters by label, keyword or group and keeps the group order", () => {
	const c = context();
	expect(filterCommands("trash", c).map((x) => x.id)).toEqual(["open-trash"]);
	expect(filterCommands("outline", c).map((x) => x.id)).toEqual([
		"toggle-right",
	]);
	expect(filterCommands("view", c).every((x) => x.group === "View")).toBe(true);
	expect(
		groupCommands(filterCommands("", c)).map((entry) => entry.group),
	).toEqual(["Create", "View", "Go to"]);
	expect(filterCommands("zzz", c)).toEqual([]);
});

it("runs through the context it is given", () => {
	const c = context();
	COMMANDS.find((x) => x.id === "open-health")?.run(c);
	expect(c.onNavigate).toHaveBeenCalledWith("health");
});

it("offers the template manager only when the app can open it, and opens it", () => {
	expect(filterCommands("template", context()).map((c) => c.id)).toEqual([]);
	const onOpenTemplates = vi.fn();
	const c = { ...context(), onOpenTemplates };
	expect(filterCommands("template", c).map((x) => x.id)).toEqual([
		"open-templates",
		"focus-templates",
	]);
	COMMANDS.find((x) => x.id === "open-templates")?.run(c);
	// Opening again brings an open window to the front.
	COMMANDS.find((x) => x.id === "focus-templates")?.run(c);
	expect(onOpenTemplates).toHaveBeenCalledTimes(2);
});

it("offers the resource manager only when the app can open it, and opens it", () => {
	expect(filterCommands("resource", context()).map((c) => c.id)).toEqual([]);
	const onOpenResources = vi.fn();
	const c = { ...context(), onOpenResources };
	expect(filterCommands("resource", c).map((x) => x.id)).toEqual([
		"open-resources",
		"focus-resources",
	]);
	expect(filterCommands("contacts", c).map((x) => x.id)).toEqual([
		"open-resources",
	]);
	COMMANDS.find((x) => x.id === "open-resources")?.run(c);
	COMMANDS.find((x) => x.id === "focus-resources")?.run(c);
	expect(onOpenResources).toHaveBeenCalledTimes(2);
});

it.each([false, true])(
	"offers the current pin action (pinned %s)",
	(pinned) => {
		const pinAction = { pinned, run: vi.fn() };
		const c = { ...context(), pinAction };
		const matches = filterCommands("pinned", c);
		expect(matches.map((m) => m.label)).toEqual([
			pinned ? "Unpin note" : "Pin note",
		]);
		matches[0]?.run(c);
		expect(pinAction.run).toHaveBeenCalledOnce();
		expect(filterCommands("pinned", c, { "pinned-notes": false })).toEqual([]);
	},
);

it("offers the canvas template picker only when the context can open it", () => {
	expect(filterCommands("template", context()).map((m) => m.id)).not.toContain(
		"new-canvas-from-template",
	);
	const onNewCanvasFromTemplate = vi.fn();
	const c = { ...context(), onNewCanvasFromTemplate };
	const match = filterCommands("mind map", c);
	expect(match.map((m) => [m.id, m.needsWrite])).toEqual([
		["new-canvas-from-template", true],
	]);
	match[0]?.run(c);
	expect(onNewCanvasFromTemplate).toHaveBeenCalledOnce();
});

it.each(["history", "log", "save points", "commits"])(
	"finds the version-control command with %s in both modes",
	(query) => {
		const c = context();
		expect(filterCommands(query, c).map((command) => command.label)).toEqual([
			"Open History",
		]);
		const results = filterCommands(query, c, {}, vcsWords("git"));
		expect(results.map((command) => command.label)).toEqual(["Open Log"]);
		results[0]?.run(c);
		expect(c.onNavigate).toHaveBeenCalledWith("history");
	},
);
