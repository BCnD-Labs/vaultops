import type { Host, UpdateChannelName } from "../host/host";
import type { Logger } from "./logger";

type Detail = Record<string, string | number | boolean | null>;

/** What to record about a call: paths and sizes, never note text. */
function describe(name: string, args: unknown[], result: unknown): Detail {
	const detail: Detail = {};
	if (name === "vcs.savePartial") {
		detail.path = String(args[1]);
		detail.chars = typeof args[2] === "string" ? args[2].length : null;
	} else if (typeof args[0] === "string" && name !== "writeTextAtomic") {
		detail.path = args[0];
	}
	if (name === "writeTextAtomic") {
		detail.path = String(args[0]);
		detail.chars = typeof args[1] === "string" ? args[1].length : null;
	}
	if (name === "move") detail.to = String(args[1]);
	if (name === "readText" && typeof result === "string") {
		detail.chars = result.length;
	}
	if (name === "list" && Array.isArray(result)) detail.entries = result.length;
	if (name === "kindOf")
		detail.kind = typeof result === "string" ? result : null;
	if (name === "chooseVault" || name === "currentVault") {
		detail.opened = result !== null;
	}
	return detail;
}

/**
 * The same host, recording every call (name, time taken, worked or failed with
 * its error code, path and size). One place sees every native call because all
 * of them go through `Host`. Adds one clock read and one array write per call.
 */
export function loggingHost(host: Host, logger: Logger): Host {
	const timed =
		<A extends unknown[], R>(
			name: string,
			fn: (...args: A) => Promise<R>,
		): ((...args: A) => Promise<R>) =>
		async (...args) => {
			const start = performance.now();
			try {
				const result = await fn(...args);
				logger.log({
					kind: "host",
					name,
					ms: Math.round((performance.now() - start) * 100) / 100,
					ok: true,
					detail: describe(name, args, result),
				});
				return result;
			} catch (error) {
				const code =
					typeof error === "object" && error !== null && "code" in error
						? String((error as { code: unknown }).code)
						: "error";
				logger.log({
					kind: "host",
					name,
					ms: Math.round((performance.now() - start) * 100) / 100,
					ok: false,
					detail: { ...describe(name, args, undefined), code },
				});
				throw error;
			}
		};

	return {
		appInfo: timed("appInfo", () => host.appInfo()),
		vcs: {
			detect: timed("vcs.detect", () => host.vcs.detect()),
			status: timed("vcs.status", () => host.vcs.status()),
			log: timed(
				"vcs.log",
				(options: {
					path?: string;
					skip: number;
					limit: number;
					allBranches?: boolean;
				}) => host.vcs.log(options),
			),
			enable: timed("vcs.enable", (name: string) => host.vcs.enable(name)),
			show: timed("vcs.show", (commit: string, path: string) =>
				host.vcs.show(commit, path),
			),
			branches: timed("vcs.branches", () => host.vcs.branches()),
			createBranch: timed("vcs.createBranch", (name: string, to: boolean) =>
				host.vcs.createBranch(name, to),
			),
			switchBranch: timed("vcs.switchBranch", (name: string) =>
				host.vcs.switchBranch(name),
			),
			renameBranch: timed("vcs.renameBranch", (from: string, to: string) =>
				host.vcs.renameBranch(from, to),
			),
			deleteBranch: timed("vcs.deleteBranch", (name: string) =>
				host.vcs.deleteBranch(name),
			),
			mergeStart: timed("vcs.mergeStart", (b: string) =>
				host.vcs.mergeStart(b),
			),
			mergeStages: timed("vcs.mergeStages", (p: string) =>
				host.vcs.mergeStages(p),
			),
			mergeMarkResolved: timed("vcs.mergeMarkResolved", (paths: string[]) =>
				host.vcs.mergeMarkResolved(paths),
			),
			mergeFinish: timed("vcs.mergeFinish", (m: string) =>
				host.vcs.mergeFinish(m),
			),
			mergeAbort: timed("vcs.mergeAbort", () => host.vcs.mergeAbort()),
			restoreVault: timed("vcs.restoreVault", (c: string) =>
				host.vcs.restoreVault(c),
			),
			undoSavePoint: timed("vcs.undoSavePoint", (c: string) =>
				host.vcs.undoSavePoint(c),
			),
			savePartial: timed(
				"vcs.savePartial",
				(message: string, path: string, text: string, expectedHead: string) =>
					host.vcs.savePartial(message, path, text, expectedHead),
			),
			savePoint: timed("vcs.savePoint", (message: string, paths?: string[]) =>
				host.vcs.savePoint(message, paths),
			),
		},
		chooseVault: timed("chooseVault", () => host.chooseVault()),
		currentVault: timed("currentVault", () => host.currentVault()),
		readText: timed("readText", (p: string) => host.readText(p)),
		readCover: timed("readCover", (path: string) => host.readCover(path)),
		chooseCover: timed("chooseCover", () => host.chooseCover()),
		chooseImage: timed("chooseImage", () => host.chooseImage()),
		importAttachment: timed("importAttachment", (n: string, b: ArrayBuffer) =>
			host.importAttachment(n, b),
		),
		readCache: timed("readCache", (p: string) => host.readCache(p)),
		writeCache: timed("writeCache", (p: string, b: ArrayBuffer) =>
			host.writeCache(p, b),
		),
		writeTextAtomic: timed("writeTextAtomic", (p: string, t: string) =>
			host.writeTextAtomic(p, t),
		),
		move: timed("move", (a: string, b: string) => host.move(a, b)),
		list: timed("list", (f: string) => host.list(f)),
		makeFolder: timed("makeFolder", (p: string) => host.makeFolder(p)),
		kindOf: timed("kindOf", (p: string) => host.kindOf(p)),
		removeTrashed: timed("removeTrashed", (p: string) => host.removeTrashed(p)),
		onCloseRequested: async (handler) => {
			logger.log({ kind: "app", name: "close-handler-registered" });
			return host.onCloseRequested(async () => {
				const start = performance.now();
				const allowed = await handler();
				logger.log({
					kind: "app",
					name: "close-requested",
					ms: Math.round(performance.now() - start),
					ok: allowed,
				});
				await logger.flush();
				return allowed;
			});
		},
		// Not wrapped: logging the log write would never stop.
		appendLog: (lines) => host.appendLog(lines),
		readAppFile: (name) => host.readAppFile(name),
		writeAppFile: (name, text) => host.writeAppFile(name, text),
		readLogTail: (n) => host.readLogTail(n),
		chooseReportsFolder: () => host.chooseReportsFolder(),
		reportsFolder: () => host.reportsFolder(),
		writeReport: (name, text) => host.writeReport(name, text),
		startUpdateScript: timed(
			"startUpdateScript",
			(channel: UpdateChannelName) => host.startUpdateScript(channel),
		),
		// Not wrapped: it is polled every couple of seconds while an update builds.
		updateScriptStatus: () => host.updateScriptStatus(),
		buildInfo: () => host.buildInfo(),
		updateChannels: timed("updateChannels", () => host.updateChannels()),
	};
}
