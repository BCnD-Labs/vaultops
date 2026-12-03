import type { Editor } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { useEditorState } from "@tiptap/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useState,
} from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { HISTORY_CHANGED, historyChanged } from "../app/change-dots";
import { NoteDiffView } from "../app/NoteDiffView";
import { useVcsWords } from "../app/useVcsWords";
import {
	blockTree,
	readBlockVersion,
	replaceBlockVersion,
	saveBlockVersion,
} from "../core/history/block-version";
import { lastSavePoint } from "../core/history/changes";
import { diffNotes } from "../core/history/diff";
import {
	type VcsNotice,
	vcsErrorNotice,
	vcsNotice,
	vcsWords,
} from "../core/history/words";
import { type Note, type NoteHeader, prepareSave } from "../core/note-format";
import { type Host, VcsError } from "../host/host";
import {
	blocksToDoc,
	checkBlocks,
	docToBlocks,
	inlinePreservationProblem,
} from "./doc-blocks";
import { ensureUniqueIds } from "./ids";
import type { NoteEditorSlot } from "./NoteEditor";

export interface BlockHistorySource {
	host: Pick<Host, "vcs">;
	path: string;
	header: NoteHeader;
	readOnly?: boolean;
	onShowHistory?: (commit: string) => void;
}

const plain = vcsWords();
type Action = "save" | "discard";
type PendingAction = { mode: Action; head: string; doc: ProseMirrorNode };
const LISTS = new Set(["bulletList", "orderedList", "taskList"]);
const REVIEW_BLOCK = "vaultops:review-block";

/** Entry point for another editor affordance, such as a gutter change bar. */
export function reviewBlockChange(editor: Editor, blockId: string): void {
	if (editor.isDestroyed) return;
	editor.view.dom.dispatchEvent(
		new CustomEvent(REVIEW_BLOCK, { detail: blockId }),
	);
}

const peekKey = new PluginKey("blockHistoryPeek");

function usePeekMount(
	editor: Editor | null,
	id: string | undefined,
	before: Note | null,
) {
	const [mount] = useState(() => {
		const element = document.createElement("div");
		element.className = "block-history-widget";
		element.contentEditable = "false";
		return element;
	});
	useLayoutEffect(() => {
		if (!editor || editor.isDestroyed || !id) return;
		const oldBlocks = before?.blocks ?? [];
		const index = oldBlocks.findIndex((block) => block.id === id);
		const anchors = [
			id,
			...oldBlocks
				.slice(0, Math.max(0, index))
				.reverse()
				.map((block) => block.id),
		];
		editor.registerPlugin(
			new Plugin({
				key: peekKey,
				props: {
					decorations({ doc }) {
						const ends = new Map<string, number>();
						let tableEnd = 0;
						doc.descendants((node, pos, parent) => {
							if (!node.attrs.id) return;
							// Table rows and cells have restricted DOM children. Open
							// their reviews under the outer table.
							if (node.type.name === "table" && pos >= tableEnd)
								tableEnd = pos + node.nodeSize;
							const end =
								pos < tableEnd
									? tableEnd
									: pos +
										node.nodeSize -
										Number(LISTS.has(parent?.type.name ?? ""));
							ends.set(node.attrs.id, end);
						});
						const at = anchors
							.map((id) => ends.get(id ?? ""))
							.find((end) => end !== undefined);
						return DecorationSet.create(doc, [
							Decoration.widget(at ?? 0, mount, {
								side: at === undefined ? -1 : 1,
								ignoreSelection: true,
								stopEvent: () => true,
							}),
						]);
					},
				},
			}),
		);
		mount.scrollIntoView?.({ block: "nearest" });
		return () => {
			if (!editor.isDestroyed) editor.unregisterPlugin(peekKey);
		};
	}, [editor, id, before, mount]);
	return mount;
}

type Baseline = {
	head: string;
	text: string | null;
	note: Note | null;
	merging: boolean;
};

export function useBlockHistory(
	source: BlockHistorySource | undefined,
	editor: Editor | null,
	slot: NoteEditorSlot,
) {
	const { host, path, header } = source ?? {};
	const words = useVcsWords();
	const [baseline, setBaseline] = useState<Baseline | null>(null);
	const [enabled, setEnabled] = useState(false);
	const [loadError, setLoadError] = useState<VcsNotice | null>(null);
	const [id, setId] = useState<string>();
	const [action, setAction] = useState<PendingAction | null>(null);
	const [message, setMessage] = useState("");
	const [error, setError] = useState<VcsNotice | null>(null);
	const [busy, setBusy] = useState(false);
	const [discarded, setDiscarded] = useState(false);

	useEffect(() => {
		setId(undefined);
		setAction(null);
		setBaseline(null);
		setEnabled(false);
		setDiscarded(false);
		if (!host || !path) return;
		let generation = 0;
		const read = async () => {
			const request = ++generation;
			try {
				const status = await host.vcs.status();
				if (request !== generation) return;
				setEnabled(status.enabled);
				if (!status.enabled) {
					setBaseline(null);
					setId(undefined);
					setAction(null);
					return;
				}
				const head = await lastSavePoint(host);
				if (!head) throw new Error(plain.block.missingBase);
				let text: string | null;
				try {
					text = await host.vcs.show(head, path);
				} catch (error) {
					if (
						!(error instanceof VcsError) ||
						error.code !== "failed" ||
						!status.changes.some(
							(change) => change.path === path && change.kind === "untracked",
						)
					)
						throw error;
					text = null;
				}
				const note = text === null ? null : readBlockVersion(text);
				if (request === generation) {
					setBaseline((prev) =>
						prev?.head === head &&
						prev.text === text &&
						prev.merging === status.merging
							? prev
							: { head, text, note, merging: status.merging },
					);
					setLoadError(null);
				}
			} catch (error) {
				if (request !== generation) return;
				setBaseline(null);
				setLoadError(vcsErrorNotice(error));
			}
		};
		void read();
		window.addEventListener(HISTORY_CHANGED, read);
		window.addEventListener("focus", read);
		return () => {
			generation++;
			window.removeEventListener(HISTORY_CHANGED, read);
			window.removeEventListener("focus", read);
		};
	}, [host, path]);

	const doc = useEditorState({
		editor: enabled ? editor : null,
		selector: ({ editor }) => editor?.state.doc,
		equalityFn: Object.is,
	});
	const current = useMemo(
		() =>
			header && doc
				? {
						header,
						blocks: slot.emptyNote?.eq(doc) ? [] : docToBlocks(doc.toJSON()),
					}
				: null,
		[header, doc, slot],
	);
	const diff = useMemo(
		() => (current && baseline ? diffNotes(baseline.note, current) : null),
		[baseline, current],
	);
	const changed = diff?.blocks ?? [];
	const index = changed.findIndex((block) => block.id === id);
	const before = baseline?.note ?? null;
	const changesFor = (id: string) => {
		const ids = new Set(
			[
				...blockTree(before?.blocks ?? [], id),
				...blockTree(current?.blocks ?? [], id),
			].map((block) => block.id),
		);
		return changed.filter((block) => ids.has(block.id));
	};
	const openReview = useCallback((id: string) => {
		setId(id);
		setError(null);
		setDiscarded(false);
		setMessage("");
		setAction(null);
	}, []);
	const begin = (mode: Action) => {
		if (editor && baseline)
			setAction({ mode, head: baseline.head, doc: editor.state.doc });
	};
	const open = (id: string, mode?: Action) => {
		openReview(id);
		if (mode) begin(mode);
	};
	useEffect(() => {
		if (!editor || !enabled) return;
		const show = (event: Event) => {
			const { detail } = event as CustomEvent<string>;
			if (typeof detail === "string") openReview(detail);
		};
		const dom = editor.view.dom;
		dom.addEventListener(REVIEW_BLOCK, show);
		return () => dom.removeEventListener(REVIEW_BLOCK, show);
	}, [editor, enabled, openReview]);

	const mount = usePeekMount(editor, enabled ? id : undefined, before);
	const stale =
		action !== null && (action.head !== baseline?.head || action.doc !== doc);
	const apply = async (action: PendingAction) => {
		if (
			!host ||
			!path ||
			!header ||
			!editor?.isEditable ||
			!baseline ||
			!id ||
			busy ||
			stale
		)
			return;
		setBusy(true);
		setError(null);
		try {
			const { doc } = action;
			if (editor.state.doc !== doc)
				throw new Error("The note changed. Review the block again.");
			const working = {
				header,
				blocks: slot.emptyNote?.eq(doc) ? [] : docToBlocks(doc.toJSON()),
			};
			const moved = changed.some((block) => block.id === id && block.moved);
			if (action.mode === "save") {
				const prepared = prepareSave(working);
				if (!prepared.ok)
					throw new Error(
						"This note has block problems that must be fixed before saving.",
					);
				const text = saveBlockVersion(baseline.text, prepared.text, id);
				const blocks = readBlockVersion(text).blocks;
				const layout = checkBlocks(blocks);
				if (!layout.ok)
					throw new Error(
						"This block needs its enclosing layout. Review the enclosing block first.",
					);
				await host.vcs.savePartial(
					message.trim() || words.block.save,
					path,
					text,
					baseline.head,
				);
			} else {
				const status = await host.vcs.status();
				if (status.merging)
					throw new Error(
						"Finish or cancel the merge before discarding a block.",
					);
				if (!status.enabled || (await lastSavePoint(host)) !== baseline.head)
					throw new Error(plain.block.baseChanged);
				if (
					editor.isDestroyed ||
					!editor.isEditable ||
					editor.state.doc !== doc
				)
					throw new Error(
						"The note changed. Review the block again before discarding.",
					);
				const restored = replaceBlockVersion(working, before, id, moved);
				const layout = checkBlocks(restored.blocks);
				if (!layout.ok)
					throw new Error(
						"This block needs its enclosing layout. Review the enclosing block first.",
					);
				const next = editor.schema.nodeFromJSON(
					ensureUniqueIds(blocksToDoc(restored.blocks)),
				);
				if (restored.blocks.length) {
					const roundTrip = docToBlocks(next.toJSON());
					if (roundTrip.length !== restored.blocks.length)
						throw new Error(
							"This block needs its enclosing layout. Review the enclosing block first.",
						);
					const problem = inlinePreservationProblem(restored.blocks, roundTrip);
					if (problem) throw new Error(problem);
				} else slot.emptyNote = next;
				editor.view.dispatch(
					closeHistory(
						editor.state.tr.replaceWith(0, doc.content.size, next.content),
					),
				);
				editor.view.dispatch(closeHistory(editor.state.tr));
				setDiscarded(true);
				editor.view.focus();
			}
			historyChanged();
			setAction(null);
			setId(undefined);
		} catch (error) {
			setError(vcsErrorNotice(error));
			historyChanged();
		} finally {
			setBusy(false);
		}
	};

	const selected = id ? changesFor(id) : [];
	const blocked = busy || baseline?.merging || selected.length === 0;
	const navigate = (step: number) => {
		const next = changed[index + step];
		if (next) open(next.id);
	};
	const peek =
		enabled &&
		id &&
		createPortal(
			<section className="block-history-peek" aria-label="Block change">
				{diff && selected.length ? (
					<NoteDiffView
						diff={{
							title: null,
							props: [],
							tagsAdded: [],
							tagsRemoved: [],
							blocks: selected,
							same: false,
						}}
					/>
				) : (
					<p className="settings-note">
						{loadError
							? vcsNotice(words, loadError)
							: baseline
								? "No changes to this block."
								: words.loadingChanges}
					</p>
				)}
				{baseline?.merging && (
					<p className="settings-note">{words.block.mergeRefusal}</p>
				)}
				<div className="block-history-actions">
					<Button
						size="sm"
						variant="outline"
						disabled={blocked}
						onClick={() => begin("save")}
					>
						{words.block.saveAction}
					</Button>
					<Button
						size="sm"
						variant="ghost"
						disabled={blocked}
						onClick={() => begin("discard")}
					>
						{words.discard}
					</Button>
					<Button
						size="icon"
						variant="ghost"
						disabled={busy || index <= 0}
						aria-label="Previous changed block"
						onClick={() => navigate(-1)}
					>
						<ChevronLeft aria-hidden="true" />
					</Button>
					<Button
						size="icon"
						variant="ghost"
						disabled={busy || index + 1 >= changed.length}
						aria-label="Next changed block"
						onClick={() => navigate(1)}
					>
						<ChevronRight aria-hidden="true" />
					</Button>
					<Button
						size="icon"
						variant="ghost"
						disabled={busy}
						aria-label="Close block change"
						onClick={() => setId(undefined)}
					>
						<X aria-hidden="true" />
					</Button>
				</div>
			</section>,
			mount,
		);

	return {
		enabled: enabled && !!source,
		labels: {
			heading: words.historyTitle,
			lastChange: words.blockHistory.lastChange,
			...words.block,
		},
		canChange: (id: string) => !baseline?.merging && changesFor(id).length > 0,
		open,
		peek,
		feedback: discarded && (
			<p role="status" className="settings-note">
				Block change discarded. Use Undo to bring it back.
			</p>
		),
		dialog: enabled && id && (
			<Dialog
				open={!!action}
				onOpenChange={(open) => {
					if (!open && !busy) {
						setAction(null);
						setError(null);
					}
				}}
			>
				<DialogContent
					onCloseAutoFocus={(event) => {
						event.preventDefault();
						if (!editor?.isDestroyed && editor?.isEditable) editor.view.focus();
					}}
				>
					<DialogTitle>
						{action?.mode === "save"
							? words.block.save
							: words.block.confirmDiscard}
					</DialogTitle>
					<DialogDescription>
						{action?.mode === "save"
							? words.block.saveDescription
							: words.block.discardDescription}
					</DialogDescription>
					<form
						onSubmit={(event) => {
							event.preventDefault();
							if (action && !blocked && !stale) void apply(action);
						}}
					>
						{action?.mode === "save" && (
							<Textarea
								aria-label={words.description}
								rows={3}
								placeholder={words.describe}
								value={message}
								onChange={(event) => setMessage(event.target.value)}
							/>
						)}
						{(error || stale) && (
							<p role="alert" className="notice">
								{error ? vcsNotice(words, error) : words.block.stale}
							</p>
						)}
						{baseline?.merging && (
							<p role="status">{words.block.mergeRefusal}</p>
						)}
						<div className="block-history-actions">
							<Button
								type="button"
								variant="ghost"
								disabled={busy}
								onClick={() => {
									setAction(null);
									setError(null);
								}}
							>
								Cancel
							</Button>
							<Button
								type="submit"
								variant={action?.mode === "discard" ? "destructive" : "default"}
								disabled={blocked || stale}
							>
								{action?.mode === "save"
									? busy
										? words.makingSavePoint
										: words.makeSavePoint
									: busy
										? "Discarding…"
										: words.block.discard}
							</Button>
						</div>
					</form>
				</DialogContent>
			</Dialog>
		),
	};
}
