import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	type VcsNotice,
	vcsErrorNotice,
	vcsNotice,
} from "../core/history/words";
import type { GitInfo, Host, VcsStatus } from "../host/host";
import { useVcsWords } from "./useVcsWords";

import { historyChanged } from "./change-dots";

export type HistoryHost = Pick<Host, "vcs">;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/**
 * Settings → History: whether the vault keeps save points, and the one
 * button that turns them on. Everything stays on this Mac.
 */
export function HistorySection({ host }: { host: HistoryHost }) {
	const words = useVcsWords();
	const [git, setGit] = useState<GitInfo | null>(null);
	const [status, setStatus] = useState<VcsStatus | null>(null);
	const [name, setName] = useState("");
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState<VcsNotice | null>(null);

	useEffect(() => {
		let live = true;
		void Promise.all([host.vcs.detect(), host.vcs.status()]).then(
			([g, s]) => {
				if (!live) return;
				setGit(g);
				setStatus(s);
			},
			(error: unknown) => {
				if (live) setMessage(vcsErrorNotice(error));
			},
		);
		return () => {
			live = false;
		};
	}, [host]);

	const turnOn = async () => {
		setBusy(true);
		setMessage(null);
		try {
			setStatus(await host.vcs.enable(name));
			historyChanged();
		} catch (error) {
			setMessage(vcsErrorNotice(error));
		} finally {
			setBusy(false);
		}
	};

	if (!git || !status) {
		return message ? (
			<p role="alert" className="notice">
				{vcsNotice(words, message)}
			</p>
		) : (
			<p className="settings-note">Checking {words.history}…</p>
		);
	}

	const body = () => {
		if (status.enabled) {
			return (
				<div className="settings-row" role="status">
					<div className="settings-row-text">
						<span>{words.enabled}</span>
						<p className="settings-note">
							Branch {status.branch ?? "(none)"} ·{" "}
							{status.changes.length === 0
								? words.committed
								: `${plural(status.changes.length, "file")} changed since ${words.lastSavePoint}`}
						</p>
					</div>
				</div>
			);
		}
		if (status.otherRepo) {
			return (
				<p className="settings-note" role="status">
					This vault folder already is a git repository made outside VaultOps.
					VaultOps leaves it alone.
				</p>
			);
		}
		if (!git.found) {
			return (
				<p className="settings-note" role="status">
					{words.needsGit}{" "}
					{git.needsDeveloperTools
						? "Install Apple's free developer tools: open Terminal, run xcode-select --install, then reopen VaultOps."
						: "Install git, then reopen VaultOps."}
				</p>
			);
		}
		return (
			<>
				<p className="settings-note">
					Keep {words.savePoints} of your notes so you can see what changed and
					go back to any earlier version. Everything stays on this Mac; nothing
					is uploaded.
				</p>
				{status.syncedFolder && (
					<p className="notice" role="note">
						This vault is in {status.syncedFolder}. Its syncing can damage the
						{words.vaultFolder}. A vault outside cloud folders is safer.
					</p>
				)}
				<form
					className="settings-row history-enable"
					onSubmit={(event) => {
						event.preventDefault();
						void turnOn();
					}}
				>
					<div className="settings-row-text">
						<label htmlFor="history-name">Your name</label>
						<span className="settings-note">
							Shown on your {words.savePoints}.
						</span>
						<Input
							id="history-name"
							value={name}
							maxLength={80}
							onChange={(event) => setName(event.target.value)}
						/>
					</div>
					<Button type="submit" disabled={busy || name.trim() === ""}>
						{busy ? words.enabling : words.enable}
					</Button>
				</form>
			</>
		);
	};

	return (
		<>
			{body()}
			{message && (
				<p role="alert" className="notice">
					{vcsNotice(words, message)}
				</p>
			)}
		</>
	);
}
