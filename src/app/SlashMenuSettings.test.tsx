// @vitest-environment happy-dom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { parseSlashLayout } from "../core/settings/slash-layout";
import { SlashMenuSettings } from "./SlashMenuSettings";
import { settings, slashMenuLayout } from "./settings";

afterEach(() => {
	cleanup();
	localStorage.clear();
});

const write = () => screen.getByRole("region", { name: "Write blocks" });
const writeOrder = () =>
	within(write())
		.getAllByRole("checkbox")
		.map((box) => box.getAttribute("aria-label"));

it("unticking a block moves it under Show more, and ticking brings it back", async () => {
	const user = userEvent.setup();
	render(<SlashMenuSettings />);
	const quote = screen.getByRole("checkbox", {
		name: "Show Quote in the / menu",
	});
	expect(quote.getAttribute("aria-checked")).toBe("true");
	await user.click(quote);
	expect(slashMenuLayout().hidden).toEqual(["quote"]);
	expect(quote.getAttribute("aria-checked")).toBe("false");
	await user.click(quote);
	expect(slashMenuLayout().hidden).toEqual([]);
});

it("moves blocks and sections with the arrows, and resets", async () => {
	const user = userEvent.setup();
	render(<SlashMenuSettings />);
	const first = writeOrder()[0];
	const second = writeOrder()[1];
	await user.click(
		screen.getByRole("button", {
			name: `Move ${second?.replace(/^Show | in the \/ menu$/g, "")} up`,
		}),
	);
	expect(writeOrder().slice(0, 2)).toEqual([second, first]);
	await user.click(screen.getByRole("button", { name: "Move Media up" }));
	expect(
		screen
			.getAllByRole("region")
			.map((region) => region.getAttribute("aria-label"))
			.indexOf("Media blocks"),
	).toBeLessThan(
		screen
			.getAllByRole("region")
			.map((region) => region.getAttribute("aria-label"))
			.indexOf("Visual blocks"),
	);
	await user.click(screen.getByRole("button", { name: "Reset order" }));
	expect(settings.get("editor.slashMenu")).toBe("");
	expect(writeOrder().slice(0, 2)).toEqual([first, second]);
	expect(parseSlashLayout(settings.get("editor.slashMenu")).order).toEqual([]);
});
