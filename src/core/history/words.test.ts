import { readFileSync } from "node:fs";
import { parseSync, Visitor } from "vite";
import { expect, it } from "vitest";
import { VcsError } from "../../host/host";
import { vcsErrorNotice, vcsNotice, vcsWords } from "./words";

it("defaults to Plain and gives both vocabularies singular and plural labels", () => {
	const plain = vcsWords();
	const git = vcsWords("git");
	expect(vcsWords("unknown")).toBe(plain);
	expect(Object.keys(plain)).toEqual(Object.keys(git));
	expect([plain.historyTitle, git.historyTitle]).toEqual(["History", "Log"]);
	expect([plain.savePointTitle, git.savePointTitle]).toEqual([
		"Save point",
		"Commit",
	]);
	expect([plain.markers, git.markers]).toEqual(["Markers", "Tags"]);
	expect([plain.blockHistory.show, git.blockHistory.show]).toEqual([
		"Show in History",
		"Show in Log",
	]);
	expect([plain.blockUnsaved, git.blockUnsaved]).toEqual([
		"Not saved yet",
		"Not committed yet",
	]);
	expect([plain.block.saveAction, git.block.saveAction]).toEqual([
		"Save this block…",
		"Commit this block…",
	]);
	expect(git.block.discardDescription).toContain("the last commit");
	expect([plain.countSavePoints(1), plain.countSavePoints(0)]).toEqual([
		"1 save point",
		"0 save points",
	]);
	expect([git.countSavePoints(1), git.countSavePoints(2)]).toEqual([
		"1 commit",
		"2 commits",
	]);
});

it("uses the current vocabulary for known errors and keeps diagnostic details", () => {
	const busy = vcsErrorNotice(new VcsError("busy", "busy"));
	expect(vcsNotice(vcsWords(), busy)).toMatch(/^history is busy/);
	expect(vcsNotice(vcsWords("git"), busy)).toMatch(/^repository is busy/);

	const invalid = vcsErrorNotice(
		new VcsError("invalid-argument", "history is off for this vault"),
	);
	expect(vcsNotice(vcsWords(), invalid)).toBe("history is off for this vault");
	expect(vcsNotice(vcsWords("git"), invalid)).toBe(
		"repository is not initialized for this vault",
	);

	const diagnostic = vcsErrorNotice(
		new VcsError("failed", "pathspec 'history/commit.vnote' did not match"),
	);
	expect(vcsNotice(vcsWords("git"), diagnostic)).toBe(diagnostic);
});

const vcsFiles = [
	"app/App.tsx",
	"app/AppShell.tsx",
	"app/BranchMenu.tsx",
	"app/ChangesPanel.tsx",
	"app/CommandBar.tsx",
	"app/HistoryGraph.tsx",
	"app/HistoryScreen.tsx",
	"app/HistorySection.tsx",
	"app/MergeReview.tsx",
	"app/NoteDiffView.tsx",
	"app/NoteHistoryPanel.tsx",
	"app/NoteTools.tsx",
	"app/NoteView.tsx",
	"app/SavePointActions.tsx",
	"app/SavePointButton.tsx",
	"app/SettingsScreen.tsx",
	"app/change-dots.tsx",
	"app/commands.ts",
	"core/history/block-version.ts",
	"core/history/merge-run.ts",
	"core/history/restore-vault.ts",
	"editor/BlockHistoryCard.tsx",
	"editor/EditorBlockHistory.tsx",
	"editor/restore-history-block.ts",
	"editor/useBlockBlame.ts",
	"editor/BlockHistory.tsx",
	"editor/NoteEditor.tsx",
];

// These are route, section and tab IDs, including where those IDs are typed.
const historyIdLines = new Set([
	'onOpenHistory={() => void navigate("history")}',
	'onNavigate: (screen: "trash" | "health" | "history" | "settings") => void;',
	'screen: "note" | "trash" | "health" | "history" | "settings" | "planner",',
	'run: (c) => c.onNavigate("history"),',
	'["history", words.historyTitle, History],',
	'saved === "history" ||',
	'<TabsContent value="history">',
	'if (requestedHistory) setTab("history");',
	'"history",',
	'{id === "history" && (',
]);
const vcsTerms =
	/(?<![\w-])(?:save\s+points?|history|commits?|committed|uncommitted)(?![\w-])/i;

it.each(vcsFiles)(
	"%s gets version-control terminology from words.ts",
	(file) => {
		const source = readFileSync(
			new URL(`../../${file}`, import.meta.url),
			"utf8",
		);
		const { program, errors } = parseSync(file, source);
		expect(errors).toEqual([]);
		const hardCoded: string[] = [];
		const check = (text: string, start: number) => {
			if (
				!vcsTerms.test(text) ||
				text.startsWith("../") ||
				text === "@tiptap/pm/history"
			)
				return;
			const lineStart = source.lastIndexOf("\n", start - 1) + 1;
			const lineEnd = source.indexOf("\n", start);
			const line = source.slice(lineStart, lineEnd).trim();
			if (text === "history" && historyIdLines.has(line)) return;
			const lineNumber = source.slice(0, start).split("\n").length;
			hardCoded.push(`${file}:${lineNumber}: ${text.trim()}`);
		};
		new Visitor({
			Literal(node) {
				if (typeof node.value === "string") check(node.value, node.start);
			},
			JSXText(node) {
				check(node.value, node.start);
			},
			TemplateElement(node) {
				check(node.value.raw, node.start);
			},
		}).visit(program);
		expect(hardCoded).toEqual([]);
	},
);
