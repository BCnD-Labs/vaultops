import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { NoteDiffBlock } from "../app/NoteDiffView";
import type { BlockBlame } from "../core/history/blame";
import { blockText } from "../core/history/diff";
import type { VcsWords } from "../core/history/words";
import type { Note } from "../core/note-format";
import { relativeTime } from "../core/relative-time";
import type { VcsLogEntry } from "../host/host";

export type Attribution = BlockBlame<VcsLogEntry>;

export function BlockHistoryCard({
	ids,
	label,
	kind,
	style,
	blame,
	head,
	onShowHistory,
	onRestore,
	onReviewChange,
	words,
	openOnMount = false,
	onClose,
}: {
	ids: string[];
	label: string;
	kind?: "added" | "edited" | "removed";
	style?: CSSProperties;
	blame: ReadonlyMap<string, Attribution>;
	head: Note | null;
	onShowHistory?: (commit: string) => void;
	onRestore?: (version: Note, id: string) => boolean;
	onReviewChange?: (blockId: string) => void;
	words: VcsWords;
	/** Opened from the block menu: start open, as if clicked. */
	openOnMount?: boolean;
	onClose?: () => void;
}) {
	const [open, setOpen] = useState(openOnMount);
	const [pinned, setPinned] = useState(openOnMount);
	const [selected, setSelected] = useState("");
	const [compare, setCompare] = useState(false);
	const [notice, setNotice] = useState("");
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const content = useRef<HTMLDivElement>(null);
	const trigger = useRef<HTMLButtonElement>(null);
	useEffect(() => () => clearTimeout(timer.current), []);
	const id = ids.includes(selected) ? selected : (ids[0] ?? "");
	const saved = blame.get(id);
	const canRestore = onRestore && head?.blocks.some((block) => block.id === id);

	const changeOpen = (next: boolean) => {
		clearTimeout(timer.current);
		setOpen(next);
		if (!next) {
			setPinned(false);
			setCompare(false);
			setNotice("");
			onClose?.();
		}
	};
	const hover = (enter: boolean) => {
		clearTimeout(timer.current);
		if (
			!pinned &&
			(enter || !content.current?.contains(document.activeElement))
		)
			timer.current = setTimeout(() => changeOpen(enter), enter ? 220 : 180);
	};
	const pinCard = () => {
		changeOpen(true);
		setPinned(true);
	};
	const review = () => {
		changeOpen(false);
		onReviewChange?.(id);
	};
	useEffect(() => {
		if (open && pinned)
			content.current?.querySelector<HTMLElement>("button, select")?.focus();
	}, [open, pinned]);

	return (
		<Popover open={open} onOpenChange={changeOpen}>
			<PopoverTrigger asChild>
				<button
					ref={trigger}
					type="button"
					className="block-history-trigger"
					data-kind={kind}
					style={style}
					aria-label={label}
					aria-keyshortcuts={kind && onReviewChange ? "ArrowDown" : undefined}
					onKeyDown={(event) => {
						if (kind && onReviewChange && event.key === "ArrowDown") {
							event.preventDefault();
							pinCard();
						}
					}}
					onPointerEnter={(event) => {
						// Only the margin markers open on hover: the byline sits
						// in the text, where a passing pointer opened it by accident.
						if (kind && event.pointerType !== "touch") hover(true);
					}}
					onPointerLeave={() => hover(false)}
					onClick={(event) => {
						event.preventDefault();
						if (kind && onReviewChange) review();
						else if (open && pinned) changeOpen(false);
						else pinCard();
					}}
				>
					{kind ? null : label}
				</button>
			</PopoverTrigger>
			<PopoverContent
				ref={content}
				className="block-history-card"
				aria-label={words.blockHistory.title}
				side={kind ? "right" : "bottom"}
				align="start"
				onPointerEnter={() => clearTimeout(timer.current)}
				onPointerLeave={() => hover(false)}
				onOpenAutoFocus={(event) => event.preventDefault()}
				onCloseAutoFocus={(event) => {
					event.preventDefault();
					if (pinned && content.current?.contains(document.activeElement))
						trigger.current?.focus();
				}}
				onEscapeKeyDown={() => {
					if (pinned) trigger.current?.focus();
				}}
			>
				{ids.length > 1 && (
					<label className="block-history-deletions">
						{words.blockHistory.deletedBlock}
						<select
							value={id}
							onChange={(event) => {
								setSelected(event.target.value);
								setCompare(false);
								setNotice("");
							}}
						>
							{ids.map((id, index) => {
								const block = head?.blocks.find((block) => block.id === id);
								return (
									<option key={id} value={id}>
										{(block && blockText(block).slice(0, 60)) ||
											words.blockHistory.unnamedBlock(index)}
									</option>
								);
							})}
						</select>
					</label>
				)}
				{saved ? (
					<>
						<div className="block-history-byline">
							<strong>{saved.entry.author}</strong>
							<span>{relativeTime(saved.entry.date, Date.now())}</span>
						</div>
						<time className="block-history-meta" dateTime={saved.entry.date}>
							{new Date(saved.entry.date).toLocaleString()}
						</time>
						<code className="block-history-meta">{saved.entry.shortId}</code>
						<p className="block-history-message">
							{[saved.entry.subject, saved.entry.body]
								.filter(Boolean)
								.join("\n\n")}
						</p>
					</>
				) : (
					<p>
						{kind === "removed"
							? words.blockHistory.deleted
							: kind
								? words.blockUnsaved
								: label}
					</p>
				)}
				<div className="block-history-card-actions">
					{onReviewChange && (
						<Button size="sm" variant="ghost" onClick={review}>
							{words.block.review}
						</Button>
					)}
					{saved && onShowHistory && (
						<Button
							size="sm"
							variant="ghost"
							onClick={() => {
								changeOpen(false);
								onShowHistory(saved.entry.id);
							}}
						>
							{words.blockHistory.show}
						</Button>
					)}
					{saved && (
						<Button
							size="sm"
							variant="ghost"
							aria-expanded={compare}
							onClick={() => setCompare(!compare)}
						>
							{words.blockHistory.comparePrevious}
						</Button>
					)}
					{canRestore && head && (
						<Button
							size="sm"
							variant="ghost"
							onClick={() => {
								if (onRestore(head, id)) changeOpen(false);
								else setNotice(words.blockHistory.restoreFailed);
							}}
						>
							{words.blockHistory.restore}
						</Button>
					)}
					{saved && (
						<Button
							size="sm"
							variant="ghost"
							onClick={async () => {
								try {
									await navigator.clipboard.writeText(saved.entry.id);
									setNotice(words.blockHistory.idCopied);
								} catch {
									setNotice(words.blockHistory.copyFailed);
								}
							}}
						>
							{words.blockHistory.copyId}
						</Button>
					)}
				</div>
				{compare && saved && (
					<div className="note-diff">
						<NoteDiffBlock change={saved.change} />
					</div>
				)}
				{notice && <p role="status">{notice}</p>}
			</PopoverContent>
		</Popover>
	);
}
