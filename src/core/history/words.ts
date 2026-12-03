const SHARED_WORDS = {
	changes: "Changes",
	loadingChanges: "Loading changes…",
	noChanges: "No changes.",
	discard: "Discard",
	block: {
		review: "Review change",
		discard: "Discard change",
		confirmDiscard: "Discard block change?",
		mergeRefusal:
			"Finish or cancel the merge before saving or discarding a block.",
	},
	blockHistory: {
		added: "New block",
		edited: "Edited block",
		deletedHere: (count: number) =>
			count === 1 ? "Block deleted here" : `${count} blocks deleted here`,
		deletedBlock: "Deleted block",
		unnamedBlock: (index: number) => `Block ${index + 1}`,
		comparePrevious: "Compare with previous",
		restore: "Restore this block",
		restoreFailed: "This block could not be restored in its current layout.",
		copyId: "Copy ID",
		idCopied: "ID copied.",
		copyFailed: "The ID could not be copied.",
		lastChange: "Last change…",
	},
	branch: {
		none: "(no branch)",
		list: "Branches",
		switch: "Switch branch",
		createAndSwitch: "Create and switch",
		newName: "New branch name",
		newPlaceholder: "New branch, e.g. essay-v2",
		renameCurrent: "Rename current branch",
		rename: (name: string) => `Rename ${name}`,
		remove: (name: string) => `Delete branch ${name}`,
		removeHint: "Delete branch (only when its work is merged)",
	},
	merge: {
		label: "Merge",
		into: (branch: string, current: string | null) =>
			`Merge ${branch} into ${current ?? "this branch"}`,
		loading: "Merging…",
		finish: "Finish merge",
		cancel: "Cancel merge",
		unfinished: "A merge was left unfinished.",
	},
	restore: {
		vault: "Restore vault",
		version: "Restore this version",
		loading: "Restoring…",
	},
} as const;

const VCS_WORDS = {
	plain: {
		history: "history",
		savePoint: "save point",
		savePoints: "save points",
		unsavedChanges: "unsaved changes",
		makeSavePoint: "Make save point",
		makingSavePoint: "Saving…",
		saved: "Save point made.",
		nothingToSave: "Nothing to save.",
		committed: "everything is saved in history",
		cleanTooltip: "Everything is in history",
		cleanNotice: "Everything is already in history.",
		noSavePointMade: "no save point was made",
		emptyLog:
			"No save points include this note yet. Make a save point to keep this version.",
		preserved: "kept in history",
		vaultFolder: "history folder",
		needsGit: "History needs git.",
		busy: "history is busy",
		description: "Save point description",
		mergeDescription: "Merge description",
		describe: "Describe this save point",
		include: (path: string) => `Include ${path} in the save point`,
		revert: "Undo this save point",
		reverted: (subject: string) => `Undid "${subject}".`,
		revertVerb: "undone",
		enable: "Turn on history",
		enabling: "Turning on…",
		enabled: "History is on",
		disabled: "History is off",
		alreadyEnabled: "history is already on for this vault",
		enableInSettings: "Turn it on in Settings",
		markers: "Markers",
		diff: "Changes",
		diffSinceThen: "Changes since then",
		blockUnsaved: "Not saved yet",
		block: {
			save: "Save this block",
			missingBase: "There is no save point to compare with.",
			stale: "The note or save point changed. Review the block again.",
			baseChanged: "The last save point changed. Review the block again.",
		},
	},
	git: {
		history: "log",
		savePoint: "commit",
		savePoints: "commits",
		unsavedChanges: "uncommitted changes",
		makeSavePoint: "Commit",
		makingSavePoint: "Committing…",
		saved: "Commit created.",
		nothingToSave: "Nothing to commit.",
		committed: "all changes are committed",
		cleanTooltip: "All changes are committed",
		cleanNotice: "All changes are already committed.",
		noSavePointMade: "no commit was created",
		emptyLog:
			"No commits include this note yet. Commit your changes to keep this version.",
		preserved: "preserved in a commit",
		vaultFolder: "Git repository",
		needsGit: "Initializing the repository requires Git.",
		busy: "repository is busy",
		description: "Commit message",
		mergeDescription: "Merge commit message",
		describe: "Write a commit message",
		include: (path: string) => `Stage ${path}`,
		revert: "Revert commit",
		reverted: (subject: string) => `Reverted "${subject}".`,
		revertVerb: "reverted",
		enable: "Initialize repository",
		enabling: "Initializing…",
		enabled: "Repository is initialized",
		disabled: "Repository is not initialized",
		alreadyEnabled: "the repository is already initialized for this vault",
		enableInSettings: "Initialize the repository in Settings",
		markers: "Tags",
		diff: "Diff",
		diffSinceThen: "Diff since then",
		blockUnsaved: "Not committed yet",
		block: {
			save: "Commit this block",
			missingBase: "There is no commit to compare with.",
			stale: "The note or commit changed. Review the block again.",
			baseChanged: "The last commit changed. Review the block again.",
		},
	},
};

export type VcsWordMode = keyof typeof VCS_WORDS;

export const DEFAULT_VCS_WORD_MODE: VcsWordMode = "plain";

export const sentenceCase = (text: string) =>
	text.charAt(0).toUpperCase() + text.slice(1);

function labels(mode: VcsWordMode) {
	const terms = VCS_WORDS[mode];
	const lastSavePoint = `the last ${terms.savePoint}`;
	const historyTitle = sentenceCase(terms.history);
	return {
		...SHARED_WORDS,
		...terms,
		block: {
			...SHARED_WORDS.block,
			...terms.block,
			saveAction: `${terms.block.save}…`,
			saveDescription: `Create a ${terms.savePoint} for this block and any blocks inside it.`,
			discardDescription: `Restore this block from ${lastSavePoint}. You can undo this in the editor.`,
		},
		historyTitle,
		enableAtSettingsPath: `${terms.enableInSettings} → History`,
		openHistory: `Open ${historyTitle}`,
		savePointTitle: sentenceCase(terms.savePoint),
		savePointsTitle: sentenceCase(terms.savePoints),
		unsavedChangesTitle: sentenceCase(terms.unsavedChanges),
		countSavePoints: (count: number) =>
			`${count} ${count === 1 ? terms.savePoint : terms.savePoints}`,
		lastSavePoint,
		blockHistory: {
			...SHARED_WORDS.blockHistory,
			title: `Block ${terms.history}`,
			show: `Show in ${historyTitle}`,
			deleted: `Deleted since ${lastSavePoint}`,
			older: `Older ${terms.savePoint}`,
			loading: `Looking up ${terms.history}…`,
			unavailable: `${historyTitle} unavailable`,
		},
	};
}

const WORDS = { plain: labels("plain"), git: labels("git") };
export type VcsWords = (typeof WORDS)[VcsWordMode];

export function vcsWords(mode: string = DEFAULT_VCS_WORD_MODE): VcsWords {
	return mode === "git" ? WORDS.git : WORDS.plain;
}

export const historySearchWords = Object.values(WORDS).flatMap((words) => [
	words.openHistory,
	words.history,
	words.savePoint,
	words.savePoints,
]);

// Native errors share broad codes like "invalid-argument". Match the known
// messages exactly, leaving Git diagnostics and their paths untouched.
const gitErrorWords = new Map([
	[
		"make a save point first: switching branches needs every change saved in history",
		"commit your changes first",
	],
	[
		"this branch has save points that aren't merged into another branch, so it was kept",
		"this branch has commits that aren't merged into another branch, so it was kept",
	],
	[
		"this save point can't be undone on its own (it is a merge or the first one)",
		"this commit can't be reverted here (it is a merge commit or the first commit)",
	],
	[
		"later save points changed the same notes, so this one can't be undone automatically; restore the notes from their History instead",
		"later commits changed the same notes, so this commit can't be reverted automatically. Restore the notes from their Log instead.",
	],
	[
		"history is off for this vault",
		`${WORDS.git.disabled.toLowerCase()} for this vault`,
	],
	["history is already on for this vault", WORDS.git.alreadyEnabled],
	[WORDS.plain.block.missingBase, WORDS.git.block.missingBase],
	[WORDS.plain.block.baseChanged, WORDS.git.block.baseChanged],
	[
		"the last save point changed; review the block again",
		"the last commit changed; review the block again",
	],
	[
		"finish or cancel the merge before saving a block",
		"finish or cancel the merge before committing a block",
	],
	[
		"other changes are staged in git; unstage them before saving a block",
		"other changes are staged in Git; unstage them before committing a block",
	],
	[
		"there is no isolated block change to save",
		"there is no isolated block change to commit",
	],
	[
		"the last save point does not contain a regular note at this path",
		"the last commit does not contain a regular note at this path",
	],
	[
		"this note's path differs from the path in history",
		"this note's path differs from the path in Git",
	],
	[
		"the history folder is a symbolic link",
		"the Git folder is a symbolic link",
	],
	["could not inspect the history index", "could not inspect the Git index"],
	[
		"the history index is not a regular file",
		"the Git index is not a regular file",
	],
	["could not copy the history index", "could not copy the Git index"],
	[
		"could not publish the updated history index",
		"could not publish the updated Git index",
	],
	["unknown save point", "unknown commit"],
	["choose at least one file to save", "stage at least one file to commit"],
	["could not write a history file", "could not write a repository file"],
	[
		"could not mark the history",
		"could not mark the repository as initialized",
	],
]);

export type VcsNotice = string | { format: (words: VcsWords) => string };

export function vcsNotice(words: VcsWords, notice: VcsNotice): string {
	if (typeof notice !== "string") return notice.format(words);
	if (words === WORDS.git) return gitErrorWords.get(notice) ?? notice;
	if (notice === "not a commit id") return "not a save point id";
	return notice;
}

export function vcsErrorNotice(error: unknown): VcsNotice {
	if (error instanceof Error && "code" in error && error.code === "busy")
		return {
			format: (words) =>
				`${words.busy}: git is still working on this vault. Try again in a moment.`,
		};
	return error instanceof Error ? error.message : String(error);
}
