import { type Host, HostError } from "./host";

export const READ_ONLY_VAULT_MESSAGE =
	"This vault is read-only, so nothing was changed.";

const refuse = (): Promise<never> =>
	Promise.reject(new HostError("io", READ_ONLY_VAULT_MESSAGE));

/**
 * The same host with every write to the vault refused. The app uses it for a
 * vault it must not change (made by a newer version), so even a bug in the
 * screens or the core code cannot reach the files. Reads, choosing a vault and
 * closing pass through, and so do the app's own files, log and reports, which
 * are never inside a vault.
 *
 * Written out method by method on purpose: a new `Host` method fails to
 * compile here until someone decides whether it writes to the vault.
 */
export function readOnlyHost(host: Host): Host {
	return {
		appInfo: () => host.appInfo(),
		// Reading history is fine; anything that writes it is refused once added.
		vcs: {
			detect: () => host.vcs.detect(),
			status: () => host.vcs.status(),
			log: (options) => host.vcs.log(options),
			show: (commit, path) => host.vcs.show(commit, path),
			enable: refuse,
			branches: () => host.vcs.branches(),
			createBranch: refuse,
			mergeStart: refuse,
			mergeStages: (path) => host.vcs.mergeStages(path),
			mergeMarkResolved: refuse,
			mergeFinish: refuse,
			mergeAbort: refuse,
			restoreVault: refuse,
			undoSavePoint: refuse,
			switchBranch: refuse,
			renameBranch: refuse,
			deleteBranch: refuse,
			savePoint: refuse,
			savePartial: refuse,
		},
		chooseVault: () => host.chooseVault(),
		currentVault: () => host.currentVault(),
		readText: (path) => host.readText(path),
		readCover: (path) => host.readCover(path),
		readCache: (path) => host.readCache(path),
		list: (folder) => host.list(folder),
		kindOf: (path) => host.kindOf(path),
		onCloseRequested: (handler) => host.onCloseRequested(handler),
		readAppFile: (name) => host.readAppFile(name),
		readLogTail: (maxLines) => host.readLogTail(maxLines),
		reportsFolder: () => host.reportsFolder(),
		chooseReportsFolder: () => host.chooseReportsFolder(),
		// The app's own files, never part of the vault.
		appendLog: (lines) => host.appendLog(lines),
		writeAppFile: (name, text) => host.writeAppFile(name, text),
		writeReport: (name, text) => host.writeReport(name, text),
		// Updates the installed app, never the vault.
		startUpdateScript: (channel) => host.startUpdateScript(channel),
		updateScriptStatus: () => host.updateScriptStatus(),
		buildInfo: () => host.buildInfo(),
		updateChannels: () => host.updateChannels(),
		// Everything that changes the vault's folder.
		writeTextAtomic: refuse,
		chooseCover: refuse,
		chooseImage: refuse,
		importAttachment: refuse,
		writeCache: refuse,
		move: refuse,
		makeFolder: refuse,
		removeTrashed: refuse,
	};
}
