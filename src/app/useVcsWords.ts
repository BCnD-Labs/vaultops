import { vcsWords } from "../core/history/words";
import { useSetting } from "./useSetting";

/** Redraw wherever the app uses the selected version-control vocabulary. */
export function useVcsWords() {
	return vcsWords(useSetting("history.words"));
}
