import type { JSONContent } from "@tiptap/core";
import { BookOpen, Ellipsis, Pencil } from "lucide-react";
import {
	type Ref,
	useContext,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { REMOVED_BUTTON_TARGET, resolveButtonTarget } from "../core/buttons";
import type { Note } from "../core/note-format";
import { blockDesign, copyBlockDesign } from "../core/notes/block-designs";
import { findName, type Props } from "../core/notes/properties";
import {
	BLOCK_DESIGNS,
	listTemplates,
	type TemplateEntry,
} from "../core/notes/templates";
import type { ResourceType } from "../core/resources/resources";
import { findTypeTemplate } from "../core/types/new-note";
import { newViewAttrs } from "../core/views/view-attrs";
import type { AutosaveState } from "../editor/autosave";
import type { ButtonOptions, RunButton } from "../editor/button-block";
import { CanvasFrameView } from "../editor/canvas-frame";
import { blocksToDoc, checkBlocks, docToBlocks } from "../editor/doc-blocks";
import { insertBlocksAtCaret } from "../editor/insert-blocks";
import { LiveViewSource } from "../editor/live-view/live-view";
import {
	type DropSlot,
	NoteEditor,
	type NoteEditorSlot,
	type TemplateRequest,
} from "../editor/NoteEditor";
import type { OpenedNote } from "../editor/note-io";
import type { LinkSource } from "../editor/note-link";
import { SaveStatus } from "../editor/SaveStatus";
import type { Host } from "../host/host";
import { ShellNavigation } from "./AppShell";
import { DroppableNoteBlocks } from "./CanvasCard";
import { imageSource } from "./display-image";
import {
	FramePicker,
	type FramesApi,
	NoteCanvasFrame,
} from "./NoteCanvasFrame";
import { NoteCover } from "./NoteCover";
import { NoteIconPicker } from "./NoteIconPicker";
import { NoteDetails } from "./NoteMetadata";
import { PropertiesBlock } from "./PropertiesBlock";
import { SaveTemplateDialog } from "./SaveTemplateDialog";
import { slashMenuLayout } from "./settings";
import { TemplatePicker } from "./TemplatePicker";
import { useTemplatePrompt } from "./TemplatePromptDialog";
import type { TypeApi } from "./TypeRow";
import { featureEnabled } from "./useFeature";
import { type FormsApi, useFormSource } from "./useFormSource";
import type { NoteSession } from "./useNoteSession";
import "./pane.css";

/** What a note needs to offer templates: where they live, and how to open the manager. */
export interface TemplatesApi {
	host: Host;
	onManage: () => void;
}

export type LiveViewsApi = Omit<LiveViewSource, "hostPath">;

export interface NoteViewProps {
	opened: OpenedNote;
	editorRevision: number;
	liveDoc?: JSONContent | null;
	editorSlot?: NoteEditorSlot;
	focusEditor?: boolean;
	editorElsewhere?: boolean;
	onResumeEditing?: (focusBody?: boolean) => void;
	title: string;
	icon?: string;
	onIconChange?: (icon: string | null) => void;
	coverHost?: Host;
	cover?: string;
	onCoverChange?: (cover: string | null) => void;
	props: Props | null;
	path: string | null;
	onPropsChange: (next: Props) => void;
	titleInput?: Ref<HTMLInputElement>;
	saveState: AutosaveState;
	confirmEditing: boolean;
	notice: string | null;
	writable: boolean;
	/** Reading view: the note is shown but cannot be typed in. */
	reading?: boolean;
	/** Reading view and edit view swap from the note's menu. */
	onToggleReading?: () => void;
	busy: boolean;
	onTitleChange: (title: string) => void;
	onDocChange: (doc: JSONContent) => void;
	onDropBlock?: (
		blockId: string,
		canvasId: string,
		slot: DropSlot,
		copy?: boolean,
	) => Promise<void>;
	onRetry: () => void;
	onLoadDisk: () => void;
	onSaveCopy: () => void;
	onMoveToTrash: () => void;
	/** Opens the folder picker for this note ("Move to…" in the menu). */
	onMoveTo?: () => void;
	onConfirmEditing: (confirm: boolean) => void;
	onAllowEditing: () => void;
	/** Turns on the slash menu's Template item and "Save as template". */
	templates?: TemplatesApi;
	buttonCommands?: ButtonOptions["commands"];
	onButtonCommand?: (id: string) => void;
	onButtonNewNote?: (entry: TemplateEntry) => void;
	/** What form blocks that create notes need. */
	forms?: FormsApi;
	/** Shows the type chip in the Properties block. */
	typeApi?: TypeApi;
	frames?: FramesApi;
	/** Turns on live views: the vault's rows, and how to open one. */
	views?: LiveViewsApi;
	/** Turns on `[[` and `@` links. */
	links?: LinkSource;
	/** The note cannot be typed in for a moment (a block is being moved). */
	locked?: boolean;
}

export function NotePreview({
	doc,
	onResumeEditing,
	onDropBlock,
}: {
	doc: JSONContent;
	onDropBlock?: NoteViewProps["onDropBlock"];
	onResumeEditing?: NoteViewProps["onResumeEditing"];
}) {
	return (
		<section
			className="note-editor"
			aria-label="Note preview"
			tabIndex={onResumeEditing ? 0 : undefined}
			onFocus={() => onResumeEditing?.()}
			onPointerDown={() => onResumeEditing?.()}
		>
			<DroppableNoteBlocks
				blocks={docToBlocks(doc)}
				onDropBlock={onDropBlock}
			/>
		</section>
	);
}

/**
 * One open note as the person sees it: title, properties, save status, notice,
 * the editor and the details line. Everything comes in as props, so the same
 * view serves the app's single note today and a note in either pane later.
 */
export function NoteView({
	opened,
	editorRevision,
	liveDoc,
	editorSlot,
	focusEditor,
	editorElsewhere,
	onResumeEditing,
	title,
	icon,
	onIconChange,
	coverHost,
	cover,
	onCoverChange,
	props,
	path,
	onPropsChange,
	titleInput,
	saveState,
	confirmEditing,
	notice,
	writable,
	reading = false,
	onToggleReading,
	busy,
	onTitleChange,
	onDocChange,
	onDropBlock,
	onRetry,
	onLoadDisk,
	onSaveCopy,
	onMoveToTrash,
	onMoveTo,
	onConfirmEditing,
	onAllowEditing,
	templates,
	buttonCommands,
	onButtonCommand,
	onButtonNewNote,
	forms,
	typeApi,
	frames,
	views,
	links,
	locked = false,
}: NoteViewProps) {
	// The block count follows what is typed, not only what was loaded.
	const [doc, setDoc] = useState(liveDoc ?? opened.doc);
	const { openNoteHistory } = useContext(ShellNavigation);
	useEffect(() => setDoc(liveDoc ?? opened.doc), [opened.doc, liveDoc]);
	const [picker, setPicker] = useState<TemplateRequest | null>(null);
	const [saveAsOpen, setSaveAsOpen] = useState(false);
	const [templateNotice, setTemplateNotice] = useState<string | null>(null);
	const [coverStatus, setCoverStatus] = useState<"picking" | "error" | null>(
		null,
	);
	const coverChange = useRef(onCoverChange);
	const canEditCover =
		writable && opened.editable && !reading && !locked && !busy;
	coverChange.current = canEditCover ? onCoverChange : undefined;
	const coverRequest = useRef<object | null>(null);
	useEffect(
		() => () => {
			coverRequest.current = null;
		},
		[],
	);
	const chooseCover = async () => {
		if (!coverHost || coverRequest.current) return;
		const request = {};
		coverRequest.current = request;
		setCoverStatus("picking");
		try {
			const next = await coverHost.chooseCover();
			if (coverRequest.current !== request) return;
			setCoverStatus(null);
			if (next) coverChange.current?.(next);
		} catch {
			if (coverRequest.current === request) setCoverStatus("error");
		} finally {
			if (coverRequest.current === request) coverRequest.current = null;
		}
	};

	const pickCover = coverHost && canEditCover && onCoverChange && (
		<Button
			className={cover ? undefined : "note-add-cover"}
			size="sm"
			variant={cover ? "outline" : "ghost"}
			disabled={coverStatus === "picking"}
			onClick={() => void chooseCover()}
		>
			{cover ? "Change cover" : "Add cover"}
		</Button>
	);

	const images = useMemo(
		() => (coverHost ? imageSource(coverHost) : undefined),
		[coverHost],
	);
	const [framePicker, setFramePicker] = useState<TemplateRequest | null>(null);
	const canFrame = frames && writable && opened.editable && !reading && !locked;
	const canTemplate = !!templates && opened.editable && !reading;
	const formSource = useFormSource({
		props,
		editable: opened.editable && !reading && !locked,
		onProps: onPropsChange,
		api: forms,
	});
	const viewSource = useMemo(
		() => (views ? { ...views, hostPath: path } : null),
		[views, path],
	);
	const insertView = (request: TemplateRequest) => {
		if (
			!request.insert(
				[{ type: "liveView", attrs: newViewAttrs(path) }],
				null,
				false,
			)
		)
			request.focus();
	};
	const Body = editorElsewhere ? NotePreview : NoteEditor;
	const prompt = useTemplatePrompt();
	const insertTemplate = (
		entry: TemplateEntry,
		request: Omit<TemplateRequest, "anchor">,
	) => {
		if (!entry.note) return request.focus();
		const replace = JSON.stringify(entry.note.blocks).includes("{{selection}}");
		prompt.ask(entry.note, title, {
			name: entry.name,
			selection: request.selection,
			onCancel: request.focus,
			onFill: ({ blocks, props: filledProps, cursor }) => {
				const understood = checkBlocks(blocks);
				if (!understood.ok) {
					request.focus();
					setTemplateNotice(
						`"${entry.name}" has ${understood.reason}, which this version can't insert.`,
					);
					return;
				}
				setTemplateNotice(null);
				if (!request.insert(blocksToDoc(blocks).content ?? [], cursor, replace))
					return;
				if (props) {
					let merged = props;
					for (const [name, value] of Object.entries(filledProps))
						if (findName(merged, name) === null)
							merged = { ...merged, [name]: value };
					if (merged !== props) onPropsChange(merged);
				}
			},
		});
	};
	const buttonTemplates = featureEnabled("templates") ? templates : undefined;
	const listCustomBlocks =
		canTemplate && templates && !locked
			? async () => {
					const { templates: entries } = await listTemplates(
						templates.host,
						BLOCK_DESIGNS,
					);
					return entries.flatMap(({ note, path, folder, name }) => {
						const design = blockDesign(note);
						return note && design && checkBlocks(note.blocks).ok
							? [
									{
										note,
										path,
										folder,
										name: design.name || name,
										icon: design.icon,
									},
								]
							: [];
					});
				}
			: undefined;
	const insertCustomBlock = (note: Note, request: TemplateRequest) => {
		const blocks = copyBlockDesign(note);
		const firstBody = blocks.find((block) => block.type === "paragraph")?.id;
		request.insert(
			blocksToDoc(blocks).content ?? [],
			firstBody ? { blockId: firstBody, offset: 0 } : null,
			false,
		);
	};
	const runButton: RunButton = async ({ action, target }, request) => {
		if (action === "command") {
			onButtonCommand?.(target);
		} else if (buttonTemplates) {
			const { templates: entries } = await listTemplates(buttonTemplates.host);
			const entry = resolveButtonTarget(target, entries, (item) => item.label);
			if (!entry?.note) return REMOVED_BUTTON_TARGET;
			if (action === "insert-template") insertTemplate(entry, request);
			else if (action === "new-note-template") onButtonNewNote?.(entry);
		}
	};
	// The explicit "Insert the type's template" button: the template goes in at
	// the caret like the slash menu's Template item, and its properties only add.
	const insertTypeTemplate = async () => {
		const editor = editorSlot?.editor;
		const type = typeApi?.types.find((t) => t.id === typeApi.typeId);
		if (!editor || editor.isDestroyed || !type?.template || !templates) return;
		const entry = findTypeTemplate(
			(await listTemplates(templates.host)).templates,
			type.template,
		);
		if (!entry) {
			setTemplateNotice(
				`The template of ${type.name} ("${type.template}") was not found or can't be read.`,
			);
			return;
		}
		insertTemplate(entry, {
			selection: "",
			focus: () => editor.commands.focus(),
			insert: (nodes, cursor) =>
				!editor.isDestroyed &&
				editor.isEditable &&
				insertBlocksAtCaret(editor, nodes, cursor),
		});
	};
	return (
		<>
			{coverHost && cover && (
				<NoteCover key={cover} host={coverHost} path={cover}>
					{canEditCover && (
						<div className="note-cover-controls">
							{pickCover}
							<Button
								size="sm"
								variant="outline"
								disabled={coverStatus === "picking"}
								onClick={() => {
									setCoverStatus(null);
									onCoverChange?.(null);
								}}
							>
								Remove cover
							</Button>
						</div>
					)}
				</NoteCover>
			)}
			<div className="note-title">
				<NoteIconPicker
					icon={icon}
					onChange={
						writable && opened.editable && !reading && !locked
							? onIconChange
							: undefined
					}
				/>
				{!cover && pickCover}
				<input
					ref={titleInput}
					className="title-field"
					aria-label="Title"
					value={title}
					readOnly={!opened.editable || reading || !!editorElsewhere}
					onFocus={() => {
						if (editorElsewhere) onResumeEditing?.(false);
					}}
					onChange={(event) => onTitleChange(event.target.value)}
					onKeyDown={(event) => {
						// Enter ends the title and starts the note, like every writing app.
						if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
						event.preventDefault();
						event.currentTarget
							.closest("main")
							?.querySelector<HTMLElement>(
								'.note-editor [contenteditable="true"]',
							)
							?.focus();
					}}
				/>
			</div>
			{coverStatus === "error" && (
				<p role="status" className="notice">
					Could not import the cover image.
				</p>
			)}
			<PropertiesBlock
				props={props}
				editable={opened.editable && !reading && !locked}
				onChange={onPropsChange}
				typeApi={typeApi}
				onInsertTemplate={
					canTemplate && !editorElsewhere && editorSlot
						? () => void insertTypeTemplate()
						: undefined
				}
			/>
			<div className="status-line">
				{onToggleReading && (
					<Tooltip>
						<TooltipTrigger asChild>
							<Button
								variant="ghost"
								size="icon"
								className="note-reading"
								aria-label={
									reading ? "Switch to editing view" : "Switch to reading view"
								}
								onClick={onToggleReading}
							>
								{reading ? (
									<Pencil aria-hidden="true" />
								) : (
									<BookOpen aria-hidden="true" />
								)}
							</Button>
						</TooltipTrigger>
						<TooltipContent>
							{reading ? "Switch to editing view" : "Switch to reading view"}
						</TooltipContent>
					</Tooltip>
				)}
				{opened.editable && saveState.kind !== "saved" && (
					<SaveStatus
						state={saveState}
						onRetry={onRetry}
						onLoadDisk={onLoadDisk}
						onSaveCopy={onSaveCopy}
					/>
				)}{" "}
				{(writable || onToggleReading) && (
					<DropdownMenu>
						<Tooltip>
							<TooltipTrigger asChild>
								<DropdownMenuTrigger asChild>
									<Button
										variant="ghost"
										size="icon"
										className="note-menu"
										aria-label="Note actions"
										disabled={busy}
									>
										<Ellipsis aria-hidden="true" />
									</Button>
								</DropdownMenuTrigger>
							</TooltipTrigger>
							<TooltipContent>Note actions</TooltipContent>
						</Tooltip>
						<DropdownMenuContent align="end">
							{onToggleReading && (
								<DropdownMenuItem onSelect={onToggleReading}>
									{reading
										? "Switch to editing view"
										: "Switch to reading view"}
								</DropdownMenuItem>
							)}
							<DropdownMenuItem
								disabled={!path}
								onSelect={() => {
									try {
										void navigator.clipboard?.writeText(path ?? "");
									} catch {
										/* Clipboard is optional. */
									}
								}}
							>
								Copy file path
							</DropdownMenuItem>
							{templates && writable && opened.editable && (
								<DropdownMenuItem onSelect={() => setSaveAsOpen(true)}>
									Save as template…
								</DropdownMenuItem>
							)}
							{writable && onMoveTo && opened.editable && (
								<DropdownMenuItem onSelect={onMoveTo}>
									Move to…
								</DropdownMenuItem>
							)}
							{writable && (
								<DropdownMenuItem onSelect={onMoveToTrash}>
									Move to trash
								</DropdownMenuItem>
							)}
						</DropdownMenuContent>
					</DropdownMenu>
				)}
			</div>
			{notice && (
				<p role="status" className="notice">
					{notice}
				</p>
			)}
			{templateNotice && (
				<p role="status" className="notice">
					{templateNotice}
				</p>
			)}
			{opened.canAllowEditing &&
				(confirmEditing ? (
					<div className="tree-confirm">
						<p>
							Some lines of this note could not be read. If you edit it, those
							lines will be lost when it saves.
						</p>
						<Button size="sm" onClick={onAllowEditing}>
							Allow editing
						</Button>{" "}
						<Button
							size="sm"
							variant="secondary"
							onClick={() => onConfirmEditing(false)}
						>
							Keep read-only
						</Button>
					</div>
				) : (
					<Button
						size="sm"
						variant="secondary"
						onClick={() => onConfirmEditing(true)}
					>
						Allow editing
					</Button>
				))}
			<LiveViewSource.Provider value={viewSource}>
				<CanvasFrameView.Provider
					value={
						frames
							? (canvasId, groupId) => (
									<NoteCanvasFrame
										key={`${canvasId}:${groupId}`}
										documents={frames.documents}
										canvasId={canvasId}
										groupId={groupId}
										editable={Boolean(canFrame)}
									/>
								)
							: null
					}
				>
					<Body
						key={`${opened.path}:${editorRevision}`}
						slot={editorSlot}
						focusOnAttach={focusEditor}
						onResumeEditing={onResumeEditing}
						doc={liveDoc ?? opened.doc}
						noteId={opened.note?.header.noteId}
						editable={opened.editable && !reading && !locked}
						onChange={(next) => {
							setDoc(next);
							onDocChange(next);
						}}
						onDropBlock={onDropBlock}
						onRunButton={buttonCommands ? runButton : undefined}
						buttonOptions={
							buttonCommands && {
								commands: buttonCommands,
								templates: buttonTemplates,
								canCreate: !!onButtonNewNote,
							}
						}
						onChooseTemplate={canTemplate ? setPicker : undefined}
						customBlocks={listCustomBlocks}
						onInsertCustomBlock={
							listCustomBlocks ? insertCustomBlock : undefined
						}
						onChooseFrame={canFrame ? setFramePicker : undefined}
						links={links}
						featureOn={featureEnabled}
						slashLayout={slashMenuLayout}
						images={images}
						onInsertView={viewSource ? insertView : undefined}
						forms={formSource}
						history={
							coverHost && path && opened.note
								? {
										host: coverHost,
										path,
										header: opened.note.header,
										readOnly: !writable,
										onShowHistory: openNoteHistory
											? (commit) => openNoteHistory(path, commit)
											: undefined,
									}
								: undefined
						}
					/>
				</CanvasFrameView.Provider>
			</LiveViewSource.Provider>
			{frames && canFrame && framePicker && (
				<FramePicker
					api={frames}
					onPick={(canvasId, groupId) => {
						setFramePicker(null);
						if (
							!framePicker.insert(
								[{ type: "canvasFrame", attrs: { canvasId, groupId } }],
								null,
								false,
							)
						)
							framePicker.focus();
					}}
					onClose={() => {
						setFramePicker(null);
						framePicker.focus();
					}}
				/>
			)}
			{prompt.dialog}
			{picker && templates && (
				<TemplatePicker
					host={templates.host}
					anchor={picker.anchor}
					onPick={(entry) => {
						setPicker(null);
						insertTemplate(entry, picker);
					}}
					onManage={() => {
						setPicker(null);
						templates.onManage();
					}}
					onClose={() => {
						setPicker(null);
						picker.focus();
					}}
				/>
			)}
			{templates && (
				<SaveTemplateDialog
					open={saveAsOpen}
					host={templates.host}
					defaultName={title}
					note={() =>
						opened.note
							? {
									header: opened.note.header,
									blocks: docToBlocks(doc ?? opened.doc),
								}
							: null
					}
					onSaved={(name) =>
						setTemplateNotice(`Saved as the template "${name}".`)
					}
					onClose={() => setSaveAsOpen(false)}
				/>
			)}
			<NoteDetails
				path={path ?? opened.path}
				count={
					opened.editable && doc
						? docToBlocks(doc).length
						: (opened.note?.blocks.length ?? null)
				}
				status={
					opened.editable
						? saveState.kind === "saved"
							? "Saved"
							: saveState.kind === "saving"
								? "Saving…"
								: saveState.kind === "failed"
									? "Not saved"
									: "Unsaved changes"
						: "Read-only"
				}
			/>
		</>
	);
}

export interface SessionNoteViewProps {
	session: NoteSession;
	writable: boolean;
	reading?: boolean;
	onToggleReading?: () => void;
	busy?: boolean;
	titleInput?: Ref<HTMLInputElement>;
	onLoadDisk: () => void;
	onSaveCopy: () => void;
	onMoveToTrash: () => void;
	onMoveTo?: () => void;
	onDropBlock?: NoteViewProps["onDropBlock"];
	templates?: TemplatesApi;
	buttonCommands?: ButtonOptions["commands"];
	onButtonCommand?: (id: string) => void;
	onButtonNewNote?: (entry: TemplateEntry) => void;
	forms?: FormsApi;
	/** The vault's types; with them the note shows a type chip. */
	types?: ResourceType[];
	frames?: FramesApi;
	views?: LiveViewsApi;
	links?: LinkSource;
	locked?: boolean;
}

/**
 * A pane's note: `NoteView` driven by a note session. The confirm-trash and
 * confirm-editing questions belong to the pane, so each pane asks its own, and
 * loading another note starts with nothing to confirm.
 */
export function SessionNoteView(props: SessionNoteViewProps) {
	const { opened, editorRevision } = props.session;
	return (
		<main className="pane">
			{opened && <PaneNote key={editorRevision} {...props} opened={opened} />}
		</main>
	);
}

function PaneNote({
	session,
	opened,
	writable,
	reading = false,
	onToggleReading,
	busy = false,
	titleInput,
	onLoadDisk,
	onSaveCopy,
	onMoveToTrash,
	onMoveTo,
	onDropBlock,
	templates,
	buttonCommands,
	onButtonCommand,
	onButtonNewNote,
	forms,
	types,
	frames,
	views,
	links,
	locked = false,
}: SessionNoteViewProps & { opened: OpenedNote }) {
	const [confirmEditing, setConfirmEditing] = useState(false);
	const [focusEditor, setFocusEditor] = useState(false);
	const { binding, editorElsewhere } = session;
	useLayoutEffect(
		() => () => {
			if (binding?.ownsEditor()) binding.setEditorOwner(false);
		},
		[binding],
	);
	useLayoutEffect(() => {
		if (opened.editable && !editorElsewhere) binding?.setEditorOwner(true);
		else setFocusEditor(false);
	}, [binding, editorElsewhere, opened.editable]);
	return (
		<NoteView
			opened={opened}
			editorRevision={session.editorRevision}
			liveDoc={session.docRef.current}
			editorSlot={binding?.current()?.noteId ? binding.editorSlot : undefined}
			editorElsewhere={editorElsewhere}
			focusEditor={focusEditor}
			onResumeEditing={
				writable && opened.editable && !reading && !locked
					? (focusBody = true) => {
							if (binding?.setEditorOwner(true, true))
								setFocusEditor(focusBody);
						}
					: undefined
			}
			title={session.title}
			icon={session.icon}
			onIconChange={session.editIcon}
			coverHost={session.host}
			cover={session.cover}
			onCoverChange={session.editCover}
			props={session.props}
			path={session.livePath}
			onPropsChange={session.editProps}
			titleInput={titleInput}
			saveState={session.saveState}
			confirmEditing={confirmEditing}
			notice={session.notice}
			writable={writable}
			reading={reading}
			onToggleReading={onToggleReading}
			busy={busy}
			onTitleChange={session.editTitle}
			onDocChange={session.editDoc}
			onDropBlock={onDropBlock}
			templates={templates}
			buttonCommands={buttonCommands}
			onButtonCommand={onButtonCommand}
			onButtonNewNote={onButtonNewNote}
			forms={forms}
			typeApi={
				types
					? {
							types,
							typeId: session.typeId,
							onChange: session.editType,
						}
					: undefined
			}
			frames={frames}
			views={views}
			links={links}
			locked={locked || editorElsewhere}
			onRetry={session.retry}
			onLoadDisk={onLoadDisk}
			onSaveCopy={onSaveCopy}
			onMoveToTrash={onMoveToTrash}
			onMoveTo={onMoveTo}
			onConfirmEditing={setConfirmEditing}
			onAllowEditing={() => {
				session.unlock();
				setConfirmEditing(false);
			}}
		/>
	);
}
