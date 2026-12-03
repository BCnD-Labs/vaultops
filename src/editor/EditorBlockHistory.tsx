import type { Editor } from "@tiptap/core";
import type { Node } from "@tiptap/pm/model";
import {
	NodeSelection,
	Plugin,
	PluginKey,
	type Selection,
} from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import {
	type RefObject,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { createPortal } from "react-dom";
import { useSetting } from "../app/useSetting";
import { useVcsWords } from "../app/useVcsWords";
import { deletedGaps } from "../core/history/blame";
import { diffBlocks } from "../core/history/diff";
import { relativeTime } from "../core/relative-time";
import type { BlockHistorySource } from "./BlockHistory";
import { BlockHistoryCard } from "./BlockHistoryCard";
import { docToBlocks } from "./doc-blocks";
import { blockPositions, restoreHistoryBlock } from "./restore-history-block";
import { useBlockBlame } from "./useBlockBlame";

const blameWidget = new PluginKey<WidgetTarget>("blockHistory");
const NO_MARKERS: Marker[] = [];
const historyControls = ".block-history-trigger, .block-history-card";

function selectedBlock(selection: Selection) {
	if (
		selection instanceof NodeSelection &&
		!selection.node.isInline &&
		selection.node.attrs.id
	)
		return { node: selection.node, pos: selection.from };
	const { $from } = selection;
	for (let depth = $from.depth; depth > 0; depth--) {
		const node = $from.node(depth);
		if (node.attrs.id) return { node, pos: $from.before(depth) };
	}
	return null;
}

/** Where the byline sits: nowhere, on the block holding the selection
 * ("Show who changed a block" is on), or on one block the block menu asked for. */
type WidgetTarget = false | true | string;

function blockById(doc: Node, id: string) {
	const found = blockPositions(doc).get(id);
	return found ? { node: found.node, pos: found.pos } : null;
}

/** A widget in the document layout, so the byline wraps without covering text.
 * Its contents live outside ProseMirror's editable content and undo history. */
function useBlameWidget(editor: Editor, follow: boolean) {
	const [element] = useState(() => {
		const span = document.createElement("span");
		span.className = "block-history-inline";
		return span;
	});
	const [focused, setFocused] = useState<string | null>(null);
	const [asked, setAsked] = useState(false);
	const followRef = useRef(follow);
	followRef.current = follow;
	const target = () => blameWidget.getState(editor.state) ?? false;
	const setTarget = (next: WidgetTarget) => {
		if (!editor.isDestroyed && target() !== next)
			editor.view.dispatch(editor.state.tr.setMeta(blameWidget, next));
	};
	const setTargetRef = useRef(setTarget);
	setTargetRef.current = setTarget;
	useLayoutEffect(() => {
		editor.registerPlugin(
			new Plugin<WidgetTarget>({
				key: blameWidget,
				state: {
					init: () => false,
					apply: (tr, value) => tr.getMeta(blameWidget) ?? value,
				},
				props: {
					decorations: (state) => {
						const at = blameWidget.getState(state);
						const block =
							typeof at === "string"
								? blockById(state.doc, at)
								: at && selectedBlock(state.selection);
						if (!block) return null;
						const { node, pos } = block;
						const end = pos + node.nodeSize - Number(node.isTextblock);
						return DecorationSet.create(state.doc, [
							Decoration.widget(end, element, {
								side: -1,
								ignoreSelection: true,
								stopEvent: () => true,
							}),
						]);
					},
				},
			}),
		);
		return () => {
			if (!editor.isDestroyed) editor.unregisterPlugin(blameWidget);
		};
	}, [editor, element]);
	useLayoutEffect(() => {
		const following = () => blameWidget.getState(editor.state) === true;
		const focus = () => {
			if (
				!followRef.current ||
				typeof blameWidget.getState(editor.state) === "string"
			)
				return;
			setFocused(selectedBlock(editor.state.selection)?.node.attrs.id ?? null);
			setTargetRef.current(true);
		};
		const clear = () => {
			if (!following()) return;
			setFocused(null);
			setTargetRef.current(false);
		};
		const selection = () => {
			if (following())
				setFocused(
					selectedBlock(editor.state.selection)?.node.attrs.id ?? null,
				);
		};
		const blur = ({ event }: { event: FocusEvent }) => {
			const next = event.relatedTarget;
			if (!(next instanceof Element && next.closest(historyControls))) clear();
		};
		const focusOutside = (event: FocusEvent) => {
			const target = event.target;
			if (
				target instanceof Element &&
				!editor.view.dom.contains(target) &&
				!target.closest(historyControls)
			)
				clear();
		};
		editor.on("focus", focus);
		editor.on("blur", blur);
		editor.on("selectionUpdate", selection);
		document.addEventListener("focusin", focusOutside);
		if (follow && editor.isFocused) focus();
		if (!follow) clear();
		return () => {
			editor.off("focus", focus);
			editor.off("blur", blur);
			editor.off("selectionUpdate", selection);
			document.removeEventListener("focusin", focusOutside);
		};
	}, [editor, follow]);
	/** Open one block's card from the block menu, whatever the setting. */
	const show = (id: string) => {
		setAsked(true);
		setFocused(id);
		setTarget(id);
	};
	/** The asked-for card closed: go back to following the selection, or hide. */
	const dismiss = () => {
		setAsked(false);
		const back = followRef.current && editor.isFocused;
		setFocused(
			back
				? (selectedBlock(editor.state.selection)?.node.attrs.id ?? null)
				: null,
		);
		setTarget(back);
	};
	return { element, focused, asked, show, dismiss };
}

type Marker = {
	ids: string[];
	anchor: string | null;
	kind: "added" | "edited" | "removed";
	after?: boolean;
};

function useMarkerPositions(
	editor: Editor,
	gutter: RefObject<HTMLDivElement | null>,
	markers: Marker[],
) {
	const [positions, setPositions] = useState<
		(Marker & { left: number; top: number; height: number })[]
	>([]);
	useLayoutEffect(() => {
		const area = gutter.current;
		if (!area || !markers.length) {
			setPositions([]);
			return;
		}
		let frame = 0;
		const measure = () => {
			if (editor.isDestroyed) return;
			const { view, state } = editor;
			const origin = area.getBoundingClientRect();
			const nodes = blockPositions(state.doc);
			setPositions(
				markers.flatMap((marker) => {
					const match = marker.anchor ? nodes.get(marker.anchor) : undefined;
					const dom = match
						? view.nodeDOM(match.pos)
						: marker.anchor
							? null
							: view.dom;
					if (!(dom instanceof HTMLElement) || !dom.getClientRects().length)
						return [];
					const box = dom.getBoundingClientRect();
					const deleted = marker.kind === "removed";
					return [
						{
							...marker,
							left: box.left - origin.left - 11,
							top:
								(marker.after && marker.anchor ? box.bottom : box.top) -
								origin.top -
								(deleted ? 3 : 0),
							height: deleted ? 7 : Math.max(8, box.height),
						},
					];
				}),
			);
		};
		const schedule = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(measure);
		};
		const dom = editor.view.dom;
		const resize = new ResizeObserver(schedule);
		resize.observe(dom);
		const mutations = new MutationObserver(schedule);
		mutations.observe(dom, {
			subtree: true,
			childList: true,
			attributes: true,
			attributeFilter: ["class", "style", "hidden", "open"],
		});
		area.parentElement?.addEventListener("scroll", schedule, true);
		editor.on("update", schedule);
		measure();
		return () => {
			cancelAnimationFrame(frame);
			resize.disconnect();
			mutations.disconnect();
			area.parentElement?.removeEventListener("scroll", schedule, true);
			editor.off("update", schedule);
		};
	}, [editor, gutter, markers]);
	return positions;
}

function BlockHistoryOverlay({
	editor,
	head,
	blame,
	state,
	source,
	editable,
	emptyNote,
	onReviewChange,
	request,
}: NonNullable<ReturnType<typeof useBlockBlame>> & EditorBlockHistoryProps) {
	const [doc, setDoc] = useState(editor.state.doc);
	const words = useVcsWords();
	const showMarkers = useSetting("editor.changeMarkers") === true;
	const follow = useSetting("editor.blockByline") === true;
	const { element, focused, asked, show, dismiss } = useBlameWidget(
		editor,
		follow,
	);
	const showRef = useRef(show);
	showRef.current = show;
	useEffect(() => {
		if (request) showRef.current(request.id);
	}, [request]);
	const gutter = useRef<HTMLDivElement>(null);
	useLayoutEffect(() => {
		let timer: ReturnType<typeof setTimeout> | undefined;
		const update = () => {
			clearTimeout(timer);
			timer = setTimeout(() => setDoc(editor.state.doc), 100);
		};
		editor.on("update", update);
		return () => {
			clearTimeout(timer);
			editor.off("update", update);
		};
	}, [editor]);
	const changes = useMemo(() => {
		const saved = head?.blocks ?? [];
		const working = emptyNote?.eq(doc) ? [] : docToBlocks(doc.toJSON());
		const changes = diffBlocks(saved, working);
		const markers: Marker[] = changes.flatMap(({ id, kind }) =>
			kind === "removed"
				? []
				: [
						{
							ids: [id],
							anchor: id,
							kind: kind === "added" ? "added" : "edited",
						},
					],
		);
		for (const gap of deletedGaps(saved, changes))
			markers.push({ ...gap, kind: "removed" });
		return { markers, changed: new Set(changes.map(({ id }) => id)) };
	}, [doc, emptyNote, head]);
	const positions = useMarkerPositions(
		editor,
		gutter,
		showMarkers ? changes.markers : NO_MARKERS,
	);
	const saved = focused ? blame.get(focused) : undefined;
	const focusedChanged = focused !== null && changes.changed.has(focused);
	const label = focusedChanged
		? words.blockUnsaved
		: saved
			? `${saved.entry.author}, ${relativeTime(saved.entry.date, Date.now())} · ${saved.entry.subject}`
			: state === "older"
				? words.blockHistory.older
				: state === "loading"
					? words.blockHistory.loading
					: words.blockHistory.unavailable;
	const restore = editable
		? (version: NonNullable<typeof head>, id: string) => {
				const restored = restoreHistoryBlock(editor, version, id);
				if (restored) editor.commands.focus();
				return restored;
			}
		: undefined;

	return (
		<>
			<div className="block-history-gutter" ref={gutter}>
				{positions.map(({ ids, kind, left, top, height }) => (
					<BlockHistoryCard
						key={ids[0]}
						ids={ids}
						kind={kind}
						label={
							kind === "removed"
								? words.blockHistory.deletedHere(ids.length)
								: words.blockHistory[kind]
						}
						style={{ left, top, height }}
						blame={blame}
						head={head}
						onShowHistory={source.onShowHistory}
						onRestore={restore}
						onReviewChange={onReviewChange}
						words={words}
					/>
				))}
			</div>
			{focused &&
				!emptyNote?.eq(doc) &&
				createPortal(
					<BlockHistoryCard
						key={asked ? `asked:${focused}:${request?.at}` : focused}
						ids={[focused]}
						openOnMount={asked}
						onClose={asked ? dismiss : undefined}
						label={label}
						blame={blame}
						head={head}
						onShowHistory={source.onShowHistory}
						onRestore={restore}
						onReviewChange={focusedChanged ? onReviewChange : undefined}
						words={words}
					/>,
					element,
				)}
		</>
	);
}

type EditorBlockHistoryProps = {
	editor: Editor;
	source: BlockHistorySource;
	editable: boolean;
	emptyNote?: Node;
	onReviewChange?: (blockId: string) => void;
	/** The block menu's "Last change…": open that block's card. `at` makes a
	 * second ask for the same block open it again. */
	request?: { id: string; at: number } | null;
};

export function EditorBlockHistory(props: EditorBlockHistoryProps) {
	const history = useBlockBlame(props.source);
	return history && <BlockHistoryOverlay {...props} {...history} />;
}
