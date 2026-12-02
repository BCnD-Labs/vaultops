import { type Editor, Extension } from "@tiptap/core";
import { Plugin, TextSelection } from "@tiptap/pm/state";
import Suggestion, {
	findSuggestionMatch,
	type SuggestionKeyDownProps,
	type SuggestionProps,
} from "@tiptap/suggestion";
import { ChevronDown, ChevronUp } from "lucide-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { SlashLayout } from "../core/settings/slash-layout";
import { canInsertColumns } from "./columns";
import { placeMenu } from "./menu-placement";
import {
	type CustomBlockChoice,
	customBlockSlashItem,
	filterSlashItems,
	MORE_SECTION,
	recentSlashIds,
	type SlashItem,
	startsWithSlashQuery,
	TEMPLATE_EVENT,
} from "./slash-items";

const RECENT_KEY = "vaultops:slash-recent";

/** Whether a feature is on, asked each time the menu lists its items. */
type FeatureCheck = (featureId: string) => boolean;

interface SlashStorage {
	featureOn: FeatureCheck;
	/** The user's order and hidden items, read each time the menu opens. */
	layout?: () => SlashLayout;
	customBlocks?: () => Promise<CustomBlockChoice[]>;
}

declare module "@tiptap/core" {
	interface Storage {
		slashMenu: SlashStorage;
	}
}

/** Give the editor the app's feature check; the menu hides items whose feature is off. */
export function setSlashFeatureCheck(editor: Editor, featureOn: FeatureCheck) {
	editor.storage.slashMenu.featureOn = featureOn;
}

/** Give the editor the user's slash menu layout (Settings > Editor > Slash menu). */
export function setSlashLayout(editor: Editor, layout: SlashStorage["layout"]) {
	editor.storage.slashMenu.layout = layout;
}

export function setSlashCustomBlocks(
	editor: Editor,
	source: SlashStorage["customBlocks"],
) {
	editor.storage.slashMenu.customBlocks = source;
}

function readRecent(): string[] {
	try {
		return recentSlashIds(JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]"));
	} catch {
		return [];
	}
}

function rememberItem(id: string) {
	try {
		localStorage.setItem(
			RECENT_KEY,
			JSON.stringify(recentSlashIds([id, ...readRecent()])),
		);
	} catch {
		// The editor still works when UI memory is unavailable.
	}
}

/** What a popup row needs; the slash menu and the link picker both fit it. */
export interface PopupItem {
	id: string;
	label: string;
	section: string;
	icon: SlashItem["icon"];
	hint?: string;
}

const iconMarkup = new Map<PopupItem["icon"], string>();
function iconHtml(icon: PopupItem["icon"]): string {
	let html = iconMarkup.get(icon);
	if (html === undefined) {
		html = renderToStaticMarkup(createElement(icon, { "aria-hidden": true }));
		iconMarkup.set(icon, html);
	}
	return html;
}

/**
 * The popup: a plain DOM list, no framework, placed under the caret, or above
 * it when it would run off the bottom of the window.
 */
export function createPopup<T extends PopupItem = SlashItem>(
	options: {
		className?: string;
		quietWhenEmpty?: (query: string) => boolean;
		/**
		 * Items in this section stay folded behind a "Show more…" row at the
		 * bottom until it is chosen; then they show and the row reads "Show less".
		 */
		moreSection?: string;
	} = {},
) {
	const root = document.createElement("div");
	root.className = `slash-menu ${options.className ?? ""}`;
	root.setAttribute("role", "listbox");
	let items: T[] = [];
	let selected = 0;
	let choose: (item: T) => void = () => {};
	let query = "";
	let expanded = false;
	let lastProps: SuggestionProps<T> | null = null;

	const isMore = (item: T) =>
		options.moreSection !== undefined && item.section === options.moreSection;
	/** The rows on screen: items, then the show more/less row when there is one. */
	const shown = (): (T | "toggle")[] => {
		const rows: (T | "toggle")[] = expanded
			? [...items]
			: items.filter((item) => !isMore(item));
		if (items.some(isMore)) rows.push("toggle");
		return rows;
	};
	const toggle = () => {
		expanded = !expanded;
		// Opening lands on the first folded item; closing stays on the row.
		const rows = shown();
		selected = expanded
			? Math.max(
					rows.findIndex((row) => row !== "toggle" && isMore(row)),
					0,
				)
			: rows.length - 1;
		paint();
		if (lastProps) place(lastProps);
	};

	const paint = () => {
		root.replaceChildren();
		// Nothing to offer for what was typed, and no reason to say so (a word
		// after an @ that is not a name): stay out of the way.
		root.style.display =
			items.length === 0 && options.quietWhenEmpty?.(query) ? "none" : "";
		if (items.length === 0) {
			const none = document.createElement("div");
			none.className = "slash-menu-empty";
			none.textContent = "No matches";
			root.append(none);
			return;
		}
		let lastSection: string | null = null;
		const rows: HTMLElement[] = [];
		shown().forEach((item, index) => {
			if (item === "toggle") {
				const button = document.createElement("button");
				button.type = "button";
				button.className = "slash-menu-item slash-menu-more";
				button.setAttribute("role", "option");
				button.setAttribute("aria-selected", String(index === selected));
				button.setAttribute("aria-expanded", String(expanded));
				const icon = document.createElement("span");
				icon.className = "slash-menu-icon";
				icon.innerHTML = iconHtml(expanded ? ChevronUp : ChevronDown);
				const label = document.createElement("span");
				label.className = "slash-menu-label";
				label.textContent = expanded ? "Show less" : "Show more…";
				button.append(icon, label);
				button.addEventListener("mousedown", (event) => {
					event.preventDefault();
					toggle();
				});
				root.append(button);
				rows.push(button);
				return;
			}
			if (item.section !== lastSection) {
				const heading = document.createElement("div");
				heading.className = "slash-menu-section";
				heading.setAttribute("role", "presentation");
				heading.textContent = item.section;
				root.append(heading);
				lastSection = item.section;
			}
			const button = document.createElement("button");
			button.type = "button";
			button.className = "slash-menu-item";
			button.setAttribute("role", "option");
			button.setAttribute("aria-selected", String(index === selected));
			button.dataset.id = item.id;
			const icon = document.createElement("span");
			icon.className = "slash-menu-icon";
			icon.innerHTML = iconHtml(item.icon);
			const label = document.createElement("span");
			label.className = "slash-menu-label";
			label.textContent = item.label;
			button.append(icon, label);
			if (item.hint) {
				const hint = document.createElement("kbd");
				hint.className = "slash-menu-hint";
				hint.textContent = item.hint;
				button.append(hint);
			}
			// mousedown keeps the editor focused; click would blur it first.
			button.addEventListener("mousedown", (event) => {
				event.preventDefault();
				choose(item);
			});
			root.append(button);
			rows.push(button);
		});
		// With a long list the menu scrolls: keep the chosen item in view.
		const current = rows[selected];
		current?.scrollIntoView?.({ block: "nearest" });
	};

	const place = (props: SuggestionProps<T>) => {
		const rect = props.clientRect?.();
		if (!rect) return;
		// Measure the whole menu, not the height an earlier placement capped it to.
		root.style.maxHeight = "";
		const placed = placeMenu(
			rect,
			{ width: root.offsetWidth, height: root.offsetHeight },
			{ width: window.innerWidth, height: window.innerHeight },
		);
		root.style.left = `${placed.left}px`;
		// Never taller than the menu's own cap (see editor.css), or the window allows.
		root.style.maxHeight = `min(${placed.maxHeight}px, var(--slash-menu-max-height))`;
		root.dataset.side = placed.side;
		if (placed.side === "above") {
			root.style.top = "";
			root.style.bottom = `${placed.offset}px`;
		} else {
			root.style.bottom = "";
			root.style.top = `${placed.offset}px`;
		}
	};

	return {
		update(props: SuggestionProps<T>) {
			items = props.items;
			query = props.query;
			lastProps = props;
			choose = (item) => props.command(item);
			selected = Math.min(selected, Math.max(shown().length - 1, 0));
			paint();
			place(props);
		},
		mount(props: SuggestionProps<T>) {
			selected = 0;
			expanded = false;
			document.body.append(root);
			this.update(props);
		},
		key(event: KeyboardEvent): boolean {
			const rows = shown();
			if (rows.length === 0) return false;
			if (event.key === "ArrowDown") {
				selected = (selected + 1) % rows.length;
			} else if (event.key === "ArrowUp") {
				selected = (selected - 1 + rows.length) % rows.length;
			} else if (event.key === "Enter" || event.key === "Tab") {
				const row = rows[selected];
				if (row === "toggle") toggle();
				else if (row) choose(row);
				return true;
			} else {
				return false;
			}
			paint();
			return true;
		},
		destroy() {
			root.remove();
		},
	};
}

/**
 * Typing `/` at the start of a block or after a space opens the block menu.
 * Arrow keys and Enter choose, Escape closes. A slash inside a word does not
 * open it.
 */
export const SlashMenu = Extension.create({
	name: "slashMenu",
	// Above the blocks that claim Enter (task, toggle, callout) so a menu that is
	// open gets the key first.
	priority: 10000,

	addStorage() {
		// Until the app says otherwise, every feature is on.
		return { featureOn: () => true } as SlashStorage;
	},

	addProseMirrorPlugins() {
		let selected: { from: number; to: number } | null = null;
		// A popup reuses its list while the query changes. The next popup reads
		// the vault again, including any designs changed in the manager.
		let loading: Promise<SlashItem[]> | undefined;
		let customBlocks: SlashItem[] | undefined;
		return [
			new Plugin({
				props: {
					handleTextInput(view, from, to, text) {
						if (
							text !== "/" ||
							from === to ||
							view.dom.dataset.templates !== "on"
						)
							return false;
						// Keep the selected text in the note while the slash menu is open.
						selected = { from, to };
						const tr = view.state.tr.insertText(text, from, from);
						view.dispatch(
							tr.setSelection(TextSelection.create(tr.doc, from + 1)),
						);
						return true;
					},
				},
			}),
			Suggestion<SlashItem, SlashItem>({
				editor: this.editor,
				char: "/",
				allowedPrefixes: [" "],
				findSuggestionMatch: (config) => {
					const options = selected
						? { ...config, allowedPrefixes: null }
						: config;
					let match = findSuggestionMatch(options);
					if (
						!match &&
						this.storage.customBlocks &&
						this.storage.featureOn("templates")
					) {
						const spaced = findSuggestionMatch({
							...options,
							allowSpaces: true,
						});
						if (
							spaced?.query.trim() &&
							(!customBlocks ||
								customBlocks.some(({ label }) =>
									startsWithSlashQuery(label, spaced.query),
								))
						)
							match = spaced;
					}
					return selected && match?.range.from !== selected.from ? null : match;
				},
				items: ({ query, editor }) => {
					const storage = editor.storage.slashMenu;
					const options = {
						columns: canInsertColumns(editor),
						// Only a note's own editor can open the picker.
						templates: editor.view.dom.dataset.templates === "on",
						frames: editor.view.dom.dataset.frames === "on",
						views: editor.view.dom.dataset.views === "on",
						links: editor.storage.noteLink?.source != null,
						enabled: storage.featureOn,
						layout: storage.layout?.(),
					};
					const items = (designs: SlashItem[]) =>
						filterSlashItems(
							query,
							options,
							query === "" ? readRecent() : [],
							designs,
						);
					if (!storage.customBlocks || !storage.featureOn("templates"))
						return items([]);
					if (customBlocks) return items(customBlocks);
					loading ??= storage.customBlocks().then(
						(choices) => choices.map(customBlockSlashItem),
						() => [],
					);
					const request = loading;
					return request.then((designs) => {
						if (loading === request) customBlocks = designs;
						return items(designs);
					});
				},
				command: ({ editor, range, props }) => {
					if (props.id === "template" && selected?.from === range.from) {
						const { from, to } = selected;
						editor
							.chain()
							.deleteRange(range)
							.setTextSelection({ from, to })
							.run();
						editor.view.dom.dispatchEvent(
							new CustomEvent(TEMPLATE_EVENT, { bubbles: true }),
						);
					} else props.run(editor, range);
					if (props.section !== "Custom blocks") rememberItem(props.id);
				},
				render: () => {
					const popup = createPopup({
						quietWhenEmpty: (query) => /\s/.test(query),
						moreSection: MORE_SECTION,
					});
					return {
						onStart: (props) => popup.mount(props),
						onUpdate: (props) => popup.update(props),
						onKeyDown: ({ event }: SuggestionKeyDownProps) => popup.key(event),
						onExit: () => {
							selected = null;
							loading = undefined;
							customBlocks = undefined;
							popup.destroy();
						},
					};
				},
			}),
		];
	},
});
