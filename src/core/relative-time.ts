/** "2 hours ago"; a time we cannot read gives "". */
export function relativeTime(iso: string, now: number): string {
	const then = Date.parse(iso);
	if (Number.isNaN(then)) return "";
	const minutes = Math.max(0, Math.floor((now - then) / 60_000));
	const unit = (n: number, word: string) =>
		`${n} ${word}${n === 1 ? "" : "s"} ago`;
	if (minutes < 1) return "just now";
	if (minutes < 60) return unit(minutes, "minute");
	if (minutes < 60 * 24) return unit(Math.floor(minutes / 60), "hour");
	return unit(Math.floor(minutes / (60 * 24)), "day");
}
