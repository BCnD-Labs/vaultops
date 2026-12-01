import { Check, GitBranch, GitMerge, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import {
	type VcsNotice,
	vcsErrorNotice,
	vcsNotice,
} from "../core/history/words";
import type { Host, VcsBranch } from "../host/host";
import { useVcsWords } from "./useVcsWords";

/**
 * The vault's branches: switch, start a new one, rename the current one, or
 * delete one whose work is merged. Switching saves open notes first and is
 * refused while anything isn't in a save point, so no work is lost.
 */
export function BranchMenu({
	host,
	current,
	beforeSwitch,
	onChanged,
	onMerge,
}: {
	host: Pick<Host, "vcs">;
	/** The current branch's name. */
	current: string | null;
	/** Save open notes to disk; false when one couldn't be saved. */
	beforeSwitch?: () => Promise<boolean>;
	/** Branches changed; `switched` when the vault's files did too. */
	onChanged: (switched: boolean) => void;
	/** Merge this branch into the current one (opens the merge review). */
	onMerge?: (branch: string) => void;
}) {
	const words = useVcsWords();
	const [open, setOpen] = useState(false);
	const [list, setList] = useState<VcsBranch[]>([]);
	const [name, setName] = useState("");
	const [rename, setRename] = useState("");
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState<VcsNotice | null>(null);

	const refresh = async () => setList(await host.vcs.branches());

	const run = async (action: () => Promise<unknown>, switched: boolean) => {
		setBusy(true);
		setMessage(null);
		try {
			if (switched && beforeSwitch && !(await beforeSwitch())) {
				setMessage(
					"A note couldn't be saved to disk, so the branch wasn't switched.",
				);
				return;
			}
			await action();
			await refresh();
			onChanged(switched);
			return true;
		} catch (e) {
			setMessage(vcsErrorNotice(e));
		} finally {
			setBusy(false);
		}
	};

	return (
		<Popover
			open={open}
			onOpenChange={(next) => {
				setOpen(next);
				setMessage(null);
				if (next) void refresh().catch(() => {});
			}}
		>
			<PopoverTrigger asChild>
				<Button variant="outline" size="sm" className="branch-menu-trigger">
					<GitBranch aria-hidden="true" /> {current ?? words.branch.none}
				</Button>
			</PopoverTrigger>
			<PopoverContent
				align="start"
				className="branch-menu"
				aria-label={words.branch.list}
			>
				<p className="settings-note">{words.branch.switch}</p>
				<ul className="branch-list">
					{list.map((b) => (
						<li key={b.name}>
							<Button
								variant="ghost"
								size="sm"
								className="branch-row"
								disabled={busy || b.current}
								aria-current={b.current ? "true" : undefined}
								onClick={() =>
									void run(() => host.vcs.switchBranch(b.name), true)
								}
							>
								{b.current ? (
									<Check aria-hidden="true" />
								) : (
									<GitBranch aria-hidden="true" />
								)}
								<span className="branch-name">{b.name}</span>
								<span className="branch-subject">{b.subject}</span>
							</Button>
							{!b.current && onMerge && (
								<Button
									variant="ghost"
									size="icon-sm"
									aria-label={words.merge.into(b.name, current)}
									title={words.merge.into(b.name, current)}
									disabled={busy}
									onClick={() => {
										setOpen(false);
										onMerge(b.name);
									}}
								>
									<GitMerge aria-hidden="true" />
								</Button>
							)}
							{!b.current && (
								<Button
									variant="ghost"
									size="icon-sm"
									aria-label={words.branch.remove(b.name)}
									title={words.branch.removeHint}
									disabled={busy}
									onClick={() =>
										void run(() => host.vcs.deleteBranch(b.name), false)
									}
								>
									<Trash2 aria-hidden="true" />
								</Button>
							)}
						</li>
					))}
				</ul>
				<form
					className="branch-form"
					onSubmit={(e) => {
						e.preventDefault();
						void run(() => host.vcs.createBranch(name.trim(), true), true).then(
							(ok) => ok && setName(""),
						);
					}}
				>
					<Input
						aria-label={words.branch.newName}
						placeholder={words.branch.newPlaceholder}
						value={name}
						onChange={(e) => setName(e.target.value)}
					/>
					<Button type="submit" size="sm" disabled={busy || name.trim() === ""}>
						{words.branch.createAndSwitch}
					</Button>
				</form>
				{current && (
					<form
						className="branch-form"
						onSubmit={(e) => {
							e.preventDefault();
							void run(
								() => host.vcs.renameBranch(current, rename.trim()),
								false,
							).then((ok) => ok && setRename(""));
						}}
					>
						<Input
							aria-label={words.branch.renameCurrent}
							placeholder={words.branch.rename(current)}
							value={rename}
							onChange={(e) => setRename(e.target.value)}
						/>
						<Button
							type="submit"
							size="sm"
							variant="secondary"
							disabled={busy || rename.trim() === ""}
						>
							Rename
						</Button>
					</form>
				)}
				{message && (
					<p role="alert" className="notice">
						{vcsNotice(words, message)}
					</p>
				)}
			</PopoverContent>
		</Popover>
	);
}
