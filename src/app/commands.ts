import {
	BookOpen,
	Contact,
	FolderInput,
	FolderPlus,
	HeartPulse,
	History,
	LayoutTemplate,
	type LucideIcon,
	PanelLeft,
	PanelRight,
	Pin,
	Settings,
	Trash2,
} from "lucide-react";
import { type FeatureState, isEnabled } from "../core/features/registry";
import {
	historySearchWords,
	type VcsWords,
	vcsWords,
} from "../core/history/words";

/** The groups the command list is divided into, in the order they appear. */
export const COMMAND_GROUPS = ["Create", "View", "Go to"] as const;
export type CommandGroup = (typeof COMMAND_GROUPS)[number];

/** What a command can do. A callback that is missing hides its commands. */
export interface CommandContext {
	onNewFolder?: () => void;
	onToggle?: (side: "left" | "right") => void;
	onNavigate: (screen: "trash" | "health" | "history" | "settings") => void;
	onToggleReading?: () => void;
	onOpenTemplates?: () => void;
	/** Opens the canvas template picker; left out while canvases are off. */
	onNewCanvasFromTemplate?: () => void;
	onOpenResources?: () => void;
	/** Opens the folder picker for the note being shown. */
	pinAction?: { pinned: boolean; run: () => void };
	onSendBlock?: () => void;
	onMoveNote?: () => void;
	workspaceCommands?: Command[];
}

export interface Command {
	id: string;
	label: string;
	group: CommandGroup;
	icon: LucideIcon;
	/** Extra words that also find this command. */
	keywords: string[];
	/** Needs a vault that can be written to. */
	needsWrite?: boolean;
	/** The feature (core/features/registry.ts) this command belongs to; hidden while it is off. */
	feature?: string;
	/** Only offered when the context can do it. */
	available?: (context: CommandContext) => boolean;
	run: (context: CommandContext) => void;
}

/** Every command, one registry for the whole app. Add a command here and it appears in the bar. */
export const COMMANDS: Command[] = [
	...[false, true].map(
		(pinned): Command => ({
			id: pinned ? "unpin-note" : "pin-note",
			label: pinned ? "Unpin note" : "Pin note",
			group: "View",
			icon: Pin,
			keywords: ["pinned"],
			feature: "pinned-notes",
			needsWrite: true,
			available: (c) => c.pinAction?.pinned === pinned,
			run: (c) => c.pinAction?.run(),
		}),
	),
	{
		id: "new-folder",
		label: "New folder",
		group: "Create",
		icon: FolderPlus,
		keywords: ["create", "directory"],
		needsWrite: true,
		available: (c) => !!c.onNewFolder,
		run: (c) => c.onNewFolder?.(),
	},
	{
		id: "new-canvas-from-template",
		label: "New canvas from template…",
		group: "Create",
		icon: LayoutTemplate,
		keywords: [
			"canvas",
			"mind map",
			"flowchart",
			"timeline",
			"board",
			"kanban",
		],
		needsWrite: true,
		available: (c) => c.onNewCanvasFromTemplate !== undefined,
		run: (c) => c.onNewCanvasFromTemplate?.(),
	},
	{
		id: "send-block",
		label: "Send block to…",
		group: "Create",
		icon: FolderInput,
		keywords: ["move", "block"],
		feature: "send-to",
		needsWrite: true,
		available: (c) => !!c.onSendBlock,
		run: (c) => c.onSendBlock?.(),
	},
	{
		id: "move-note",
		label: "Move note to folder…",
		group: "Create",
		icon: FolderInput,
		keywords: ["move", "folder", "file", "relocate"],
		needsWrite: true,
		available: (c) => c.onMoveNote !== undefined,
		run: (c) => c.onMoveNote?.(),
	},
	{
		id: "toggle-left",
		label: "Toggle left sidebar",
		group: "View",
		icon: PanelLeft,
		keywords: ["files", "navigation", "hide", "show"],
		available: (c) => !!c.onToggle,
		run: (c) => c.onToggle?.("left"),
	},
	{
		id: "toggle-right",
		label: "Toggle right sidebar",
		group: "View",
		icon: PanelRight,
		keywords: ["details", "outline", "hide", "show"],
		available: (c) => !!c.onToggle,
		run: (c) => c.onToggle?.("right"),
	},
	{
		id: "toggle-reading",
		label: "Toggle reading view",
		group: "View",
		icon: BookOpen,
		keywords: ["read", "lock", "edit"],
		available: (c) => c.onToggleReading !== undefined,
		run: (c) => c.onToggleReading?.(),
	},
	{
		id: "open-trash",
		label: "Open Trash",
		group: "Go to",
		icon: Trash2,
		keywords: ["deleted", "restore"],
		run: (c) => c.onNavigate("trash"),
	},
	{
		id: "open-templates",
		label: "Template manager",
		group: "Go to",
		icon: LayoutTemplate,
		keywords: ["templates", "starter", "snippet"],
		feature: "templates",
		available: (c) => c.onOpenTemplates !== undefined,
		run: (c) => c.onOpenTemplates?.(),
	},
	{
		id: "open-resources",
		label: "Resource manager",
		group: "Go to",
		icon: Contact,
		keywords: ["resources", "contacts", "books", "articles", "people", "cards"],
		feature: "resources",
		available: (c) => c.onOpenResources !== undefined,
		run: (c) => c.onOpenResources?.(),
	},
	{
		id: "focus-templates",
		label: "Focus Template manager window",
		group: "Go to",
		icon: LayoutTemplate,
		keywords: ["templates", "window"],
		feature: "templates",
		available: (c) => c.onOpenTemplates !== undefined,
		run: (c) => c.onOpenTemplates?.(),
	},
	{
		id: "focus-resources",
		label: "Focus Resource manager window",
		group: "Go to",
		icon: Contact,
		keywords: ["resources", "window", "cards"],
		feature: "resources",
		available: (c) => c.onOpenResources !== undefined,
		run: (c) => c.onOpenResources?.(),
	},
	{
		id: "focus-settings",
		label: "Focus Settings window",
		group: "Go to",
		icon: Settings,
		keywords: ["preferences", "appearance"],
		run: (c) => c.onNavigate("settings"),
	},
	{
		id: "open-history",
		label: vcsWords().openHistory,
		group: "Go to",
		icon: History,
		keywords: [...historySearchWords, "versions", "git"],
		run: (c) => c.onNavigate("history"),
	},
	{
		id: "open-health",
		label: "Open Vault health",
		group: "Go to",
		icon: HeartPulse,
		keywords: ["check", "problems", "scan"],
		run: (c) => c.onNavigate("health"),
	},
];

/** Command labels shared by the palette and commands attached to note buttons. */
export function commandsWithVcsWords(words: VcsWords): Command[] {
	return COMMANDS.map((command) =>
		command.id === "open-history"
			? { ...command, label: words.openHistory }
			: command,
	);
}

/** The commands that can run now and match what was typed (all of them for nothing). */
export function filterCommands(
	query: string,
	context: CommandContext,
	features: FeatureState = {},
	words: VcsWords = vcsWords(),
): Command[] {
	const q = query.trim().toLowerCase();
	return [
		...commandsWithVcsWords(words),
		...(context.workspaceCommands ?? []),
	].filter((command) => {
		if (command.feature && !isEnabled(command.feature, features)) return false;
		if (command.available && !command.available(context)) return false;
		if (q === "") return true;
		return (
			command.label.toLowerCase().includes(q) ||
			command.group.toLowerCase().startsWith(q) ||
			command.keywords.some((word) => word.toLowerCase().startsWith(q))
		);
	});
}

/** Commands under their group, groups in `COMMAND_GROUPS` order, empty groups left out. */
export function groupCommands(
	commands: Command[],
): { group: CommandGroup; commands: Command[] }[] {
	return COMMAND_GROUPS.map((group) => ({
		group,
		commands: commands.filter((command) => command.group === group),
	})).filter((entry) => entry.commands.length > 0);
}
