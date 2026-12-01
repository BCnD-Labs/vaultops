import { useEffect, useState } from "react";
import { HISTORY_CHANGED } from "../app/change-dots";
import {
	BLAME_LIMIT,
	type BlockBlame,
	blameBlocks,
} from "../core/history/blame";
import { type Note, parseNote } from "../core/note-format";
import { VcsError, type VcsHost, type VcsLogEntry } from "../host/host";

export interface BlockHistorySource {
	vcs: VcsHost;
	path: string;
	noteId: string;
	onShowHistory?: (commit: string) => void;
}

interface BlockHistory {
	head: Note | null;
	blame: ReadonlyMap<string, BlockBlame<VcsLogEntry>>;
	state: "loading" | "older" | "unavailable";
}

/** The native command distinguishes a missing path in Git's diagnostic. */
function missingPath(error: unknown) {
	return (
		error instanceof VcsError &&
		error.code === "failed" &&
		/^(?:fatal: )?path '.*' (?:does not exist in |exists on disk, but not in )/.test(
			error.message,
		)
	);
}

export function useBlockHistory({ vcs, path, noteId }: BlockHistorySource) {
	const [history, setHistory] = useState<BlockHistory | null>(null);
	useEffect(() => {
		let generation = 0;
		let loadedKey: string | undefined;
		const cache = new Map<string, Promise<Note | null>>();
		const version = (commit: string, at: string) => {
			const key = JSON.stringify([commit, at]);
			const cached = cache.get(key);
			if (cached) return cached;
			const read = vcs.show(commit, at).then(
				(text) => {
					const parsed = parseNote(text);
					if (!parsed.note || parsed.problems.length)
						throw new Error("This version could not be read.");
					return parsed.note;
				},
				(error: unknown) => {
					if (missingPath(error)) return null;
					throw error;
				},
			);
			cache.set(key, read);
			void read.catch(() => cache.delete(key));
			if (cache.size > BLAME_LIMIT + 2) {
				const oldest = cache.keys().next();
				if (!oldest.done) cache.delete(oldest.value);
			}
			return read;
		};

		const refresh = async () => {
			const run = ++generation;
			const current = () => run === generation;
			let baseline: BlockHistory | undefined;
			try {
				const status = await vcs.status();
				if (!current()) return;
				if (!status.enabled) {
					loadedKey = undefined;
					setHistory(null);
					return;
				}
				const {
					entries: [tip],
				} = await vcs.log({ skip: 0, limit: 1 });
				if (!current()) return;
				const at =
					status.changes.find((change) => change.path === path)?.from ?? path;
				const key = JSON.stringify([tip?.id, at]);
				if (loadedKey === key) return;
				const saved = tip ? await version(tip.id, at) : null;
				if (!current()) return;
				const head = saved?.header.noteId === noteId ? saved : null;
				const blame = new Map<string, BlockBlame<VcsLogEntry>>();
				baseline = { head, blame: new Map(blame), state: "loading" };
				setHistory(baseline);
				if (head?.blocks.length) {
					const log = await vcs.log({ path: at, skip: 0, limit: BLAME_LIMIT });
					const revisions = async function* () {
						for (const entry of log.entries) {
							if (!current()) return;
							yield { entry, note: await version(entry.id, entry.path ?? at) };
						}
					};
					const scan = blameBlocks(head, revisions(), log.hasMore);
					for (;;) {
						const next = await scan.next();
						if (!current()) {
							await scan.return("unavailable");
							return;
						}
						if (next.done) {
							setHistory({ head, blame: new Map(blame), state: next.value });
							break;
						}
						for (const match of next.value) blame.set(match.change.id, match);
						baseline = { head, blame: new Map(blame), state: "loading" };
						setHistory(baseline);
					}
				}
				loadedKey = key;
			} catch {
				if (!current()) return;
				loadedKey = undefined;
				setHistory(baseline ? { ...baseline, state: "unavailable" } : null);
			}
		};
		const read = () => void refresh();
		read();
		window.addEventListener(HISTORY_CHANGED, read);
		window.addEventListener("focus", read);
		return () => {
			generation++;
			window.removeEventListener(HISTORY_CHANGED, read);
			window.removeEventListener("focus", read);
		};
	}, [vcs, path, noteId]);
	return history;
}
