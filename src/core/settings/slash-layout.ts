/**
 * The user's arrangement of the slash menu: which sections come first, the
 * order of the items inside each section, and which items wait under
 * "Show more…" at the bottom. Pure: it works on ids, so the editor's item
 * list (with icons and commands) stays in the editor.
 *
 * Saved as JSON text in the `editor.slashMenu` setting. Unknown ids are
 * dropped on read, and items the saved layout doesn't mention (a block added
 * in a later version) keep their default place at the end of their section,
 * shown, so an update never hides something new.
 */

export interface SlashLayout {
	/** Section names, first to last. Sections not listed follow in default order. */
	sections: string[];
	/** Item ids in the order the user put them; only the relative order within a section counts. */
	order: string[];
	/** Item ids moved under "Show more…". */
	hidden: string[];
}

export const EMPTY_SLASH_LAYOUT: SlashLayout = {
	sections: [],
	order: [],
	hidden: [],
};

interface Entry {
	id: string;
	section: string;
}

const strings = (value: unknown): string[] =>
	Array.isArray(value)
		? [...new Set(value.filter((v): v is string => typeof v === "string"))]
		: [];

/** Read the stored text; anything unreadable is the default layout. */
export function parseSlashLayout(text: string): SlashLayout {
	if (!text.trim()) return EMPTY_SLASH_LAYOUT;
	try {
		const raw: unknown = JSON.parse(text);
		if (!raw || typeof raw !== "object") return EMPTY_SLASH_LAYOUT;
		const { sections, order, hidden } = raw as Record<string, unknown>;
		return {
			sections: strings(sections),
			order: strings(order),
			hidden: strings(hidden),
		};
	} catch {
		return EMPTY_SLASH_LAYOUT;
	}
}

/** The text to store; the default layout is stored as "" (nothing saved). */
export function serializeSlashLayout(layout: SlashLayout): string {
	return layout.sections.length || layout.order.length || layout.hidden.length
		? JSON.stringify(layout)
		: "";
}

/** The sections in the user's order: the saved ones first, then any others in default order. */
export function orderedSections(
	defaults: readonly string[],
	layout: SlashLayout,
): string[] {
	const saved = layout.sections.filter((s) => defaults.includes(s));
	return [...saved, ...defaults.filter((s) => !saved.includes(s))];
}

/**
 * Every item, grouped by section in the user's section order, each section in
 * the user's item order. Items the layout doesn't mention keep their default
 * order after the ones it does.
 */
export function arrangeSlashItems<T extends Entry>(
	items: readonly T[],
	sections: readonly string[],
	layout: SlashLayout,
): T[] {
	const rank = new Map(layout.order.map((id, n) => [id, n]));
	const known = new Set(items.map((item) => item.section));
	return orderedSections(
		sections.filter((s) => known.has(s)),
		layout,
	).flatMap((section) =>
		items
			.map((item, index) => ({ item, index }))
			.filter(({ item }) => item.section === section)
			.sort(
				(a, b) =>
					(rank.get(a.item.id) ?? Number.MAX_SAFE_INTEGER) -
						(rank.get(b.item.id) ?? Number.MAX_SAFE_INTEGER) ||
					a.index - b.index,
			)
			.map(({ item }) => item),
	);
}

/** Whether the user moved this item under "Show more…". */
export const isHiddenSlashItem = (layout: SlashLayout, id: string) =>
	layout.hidden.includes(id);

/** Show or hide one item. */
export function setSlashItemHidden(
	layout: SlashLayout,
	id: string,
	hidden: boolean,
): SlashLayout {
	const rest = layout.hidden.filter((h) => h !== id);
	return { ...layout, hidden: hidden ? [...rest, id] : rest };
}

/**
 * Move an item to `to` (an index inside its own section's current order).
 * The whole current order is saved, so later moves stay predictable.
 */
export function moveSlashItem<T extends Entry>(
	arranged: readonly T[],
	layout: SlashLayout,
	id: string,
	to: number,
): SlashLayout {
	const item = arranged.find((entry) => entry.id === id);
	if (!item) return layout;
	const section = arranged.filter((entry) => entry.section === item.section);
	const from = section.indexOf(item);
	const target = Math.max(0, Math.min(to, section.length - 1));
	if (from === target) return layout;
	const moved = section.filter((entry) => entry !== item);
	moved.splice(target, 0, item);
	const order = arranged.flatMap((entry) =>
		entry.section === item.section ? [] : [entry],
	);
	// Keep every section's order; the moved section's list replaces its old one.
	const ids = [
		...order.map((entry) => entry.id),
		...moved.map((entry) => entry.id),
	];
	return { ...layout, order: ids };
}

/** Move a section to position `to` among all sections. */
export function moveSlashSection(
	defaults: readonly string[],
	layout: SlashLayout,
	section: string,
	to: number,
): SlashLayout {
	const current = orderedSections(defaults, layout);
	const from = current.indexOf(section);
	if (from === -1) return layout;
	const target = Math.max(0, Math.min(to, current.length - 1));
	if (from === target) return layout;
	current.splice(from, 1);
	current.splice(target, 0, section);
	return { ...layout, sections: current };
}
