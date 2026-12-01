// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	applyCustomBlockStyle,
	blockSelector,
	CUSTOM_BLOCK_BORDER_STYLES,
	CUSTOM_BLOCK_PALETTE,
	compileCustomBlockStyle,
	createDomCssParser,
	escapeAttributeValue,
	formatDroppedStyleItem,
	isPaletteColor,
	MAX_CUSTOM_BLOCK_Z_INDEX,
	normalizeHexColor,
	resolveStyleColor,
} from "./style";

afterEach(() => {
	vi.unstubAllGlobals();
	document.body.innerHTML = "";
});

describe("palette and colour helpers", () => {
	it("recognizes all 9 theme palette names and resolves them to --tone-* tokens", () => {
		for (const color of CUSTOM_BLOCK_PALETTE) {
			expect(isPaletteColor(color)).toBe(true);
			expect(resolveStyleColor(color, "border")).toBe(`var(--tone-${color})`);
			expect(resolveStyleColor(color, "background")).toBe(
				`color-mix(in srgb, var(--tone-${color}) 16%, transparent)`,
			);
			expect(resolveStyleColor(color, "text")).toBe(
				`color-mix(in srgb, var(--tone-${color}) var(--tone-text-mix), var(--foreground))`,
			);
		}
		expect(isPaletteColor("cyan")).toBe(false);
		expect(isPaletteColor("#123456")).toBe(false);
	});

	it("passes #rrggbb colours through normalized to lowercase and rejects invalid values", () => {
		expect(normalizeHexColor("#3366FF")).toBe("#3366ff");
		expect(resolveStyleColor("#3366FF", "border")).toBe("#3366ff");
		expect(resolveStyleColor("  #1a2B3c  ", "background")).toBe("#1a2b3c");
		expect(resolveStyleColor("#112233", "text")).toBe("#112233");

		expect(resolveStyleColor("#fff", "border")).toBeNull();
		expect(resolveStyleColor("rgb(1, 2, 3)", "border")).toBeNull();
		expect(resolveStyleColor("blue; position: fixed", "border")).toBeNull();
		expect(resolveStyleColor("not-a-color", "background")).toBeNull();
	});
});

describe("selector escaping and scoping", () => {
	it("leaves ordinary ids readable", () => {
		expect(blockSelector("cb-123")).toBe('[data-custom-block="cb-123"]');
		expect(blockSelector("cb-123", "title")).toBe(
			'[data-custom-block="cb-123"] .cb-title',
		);
		expect(blockSelector("cb-123", "heading")).toBe(
			'[data-custom-block="cb-123"] .cb-heading',
		);
		expect(blockSelector("cb-123", "body")).toBe(
			'[data-custom-block="cb-123"] .cb-body',
		);
	});

	it("escapes hostile ids so selectors stay scoped and still match only the target element", () => {
		const hostileIds = [
			'a"] { display: none; } [data-custom-block="b',
			"a\\b",
			"line1\nline2",
			"x</style><script>alert(1)</script>",
			"brace{id}here",
		];

		const other = document.createElement("div");
		other.setAttribute("data-custom-block", "b");
		document.body.appendChild(other);

		for (const id of hostileIds) {
			const el = document.createElement("div");
			el.setAttribute("data-custom-block", id);
			document.body.appendChild(el);

			const selector = blockSelector(id);
			// No raw closing tag or unescaped quote/brace/bracket inside the value.
			const inner = escapeAttributeValue(id);
			expect(inner).not.toContain('"');
			expect(inner).not.toContain("{");
			expect(inner).not.toContain("}");
			expect(inner).not.toContain("[");
			expect(inner).not.toContain("]");
			expect(inner).not.toContain("<");
			expect(inner).not.toContain(">");

			expect(document.querySelector(selector)).toBe(el);
			expect(document.querySelectorAll(selector)).toHaveLength(1);

			const compiled = compileCustomBlockStyle({
				id,
				style: { border: "blue" },
			});
			expect(compiled.css).toContain(`${selector} {`);
			expect(compiled.css).not.toContain("</style");

			el.remove();
		}
	});

	it("replaces null bytes in ids safely", () => {
		expect(escapeAttributeValue("a\0b")).toBe("a\uFFFDb");
	});

	it("refuses empty or whitespace-only block ids", () => {
		const empty = compileCustomBlockStyle({
			id: "",
			style: { border: "blue" },
		});
		expect(empty.css).toBe("");
		expect(empty.dropped).toHaveLength(1);
		expect(empty.dropped[0]?.code).toBe("invalid-id");

		const blank = compileCustomBlockStyle({
			id: "   ",
			css: { block: "color: red;" },
		});
		expect(blank.css).toBe("");
		expect(blank.dropped[0]?.code).toBe("invalid-id");
	});

	it("returns an empty stylesheet when no style or css is provided", () => {
		expect(compileCustomBlockStyle({ id: "cb-1" })).toEqual({
			css: "",
			dropped: [],
		});
	});
});

describe("style-panel compilation", () => {
	it("maps all style-panel properties onto block and title selectors", () => {
		const result = compileCustomBlockStyle({
			id: "essay-1",
			style: {
				border: "blue",
				borderWidth: 2,
				borderStyle: "dashed",
				background: "blue",
				radius: 8,
				padding: 16,
				fontSize: 15,
				titleColor: "purple",
			},
		});

		expect(result.dropped).toEqual([]);
		expect(result.css).toBe(
			[
				'[data-custom-block="essay-1"] {',
				"\tborder-color: var(--tone-blue);",
				"\tborder-width: 2px;",
				"\tborder-style: dashed;",
				"\tbackground-color: color-mix(in srgb, var(--tone-blue) 16%, transparent);",
				"\tborder-radius: 8px;",
				"\tpadding: 16px;",
				"\tfont-size: 15px;",
				"}",
				'[data-custom-block="essay-1"] .cb-title {',
				"\tcolor: color-mix(in srgb, var(--tone-purple) var(--tone-text-mix), var(--foreground));",
				"}",
			].join("\n"),
		);
	});

	it("supports zero for borderWidth, radius, and padding, and accepts all border styles", () => {
		for (const borderStyle of CUSTOM_BLOCK_BORDER_STYLES) {
			const res = compileCustomBlockStyle({
				id: "zero",
				style: { borderWidth: 0, radius: 0, padding: 0, borderStyle },
			});
			expect(res.dropped).toEqual([]);
			expect(res.css).toContain("border-width: 0px;");
			expect(res.css).toContain("border-radius: 0px;");
			expect(res.css).toContain("padding: 0px;");
			expect(res.css).toContain(`border-style: ${borderStyle};`);
		}
	});

	it("passes #rrggbb colours through verbatim", () => {
		const result = compileCustomBlockStyle({
			id: "hex-1",
			style: {
				border: "#112233",
				background: "#EEF4FF",
				titleColor: "#445566",
			},
		});
		expect(result.dropped).toEqual([]);
		expect(result.css).toContain("border-color: #112233;");
		expect(result.css).toContain("background-color: #eef4ff;");
		expect(result.css).toContain("color: #445566;");
	});

	it("drops and reports invalid style-panel values without failing valid ones", () => {
		const result = compileCustomBlockStyle({
			id: "bad-panel",
			style: {
				border: "chartreuse",
				borderWidth: -2,
				borderStyle: "wavy",
				background: "#123",
				radius: Number.NaN,
				padding: Number.POSITIVE_INFINITY,
				fontSize: 0,
				titleColor: "red; position: fixed",
			},
		});
		expect(result.css).toBe("");
		expect(result.dropped).toHaveLength(8);
		expect(result.dropped.map((d) => d.field)).toEqual([
			"border",
			"borderWidth",
			"borderStyle",
			"background",
			"radius",
			"padding",
			"fontSize",
			"titleColor",
		]);
		expect(result.dropped.every((d) => d.part === "style")).toBe(true);
		expect(result.dropped.every((d) => d.code === "invalid-style-value")).toBe(
			true,
		);
	});
});

describe("per-part CSS scoping, ordering, and dark mode", () => {
	it("scopes block, title, heading, and body declarations to one block id", () => {
		const result = compileCustomBlockStyle({
			id: "outline-1",
			style: { radius: 8, titleColor: "teal" },
			css: {
				block: "border-radius: 12px; opacity: 0.95;",
				title: "font-weight: 700;",
				heading: "letter-spacing: 0.04em;",
				body: "line-height: 1.7;",
			},
		});

		expect(result.dropped).toEqual([]);
		expect(result.css).toContain('[data-custom-block="outline-1"] {');
		expect(result.css).toContain('[data-custom-block="outline-1"] .cb-title {');
		expect(result.css).toContain(
			'[data-custom-block="outline-1"] .cb-heading {',
		);
		expect(result.css).toContain('[data-custom-block="outline-1"] .cb-body {');
		// Custom CSS appears after style-panel rules so it can override them.
		expect(result.css.indexOf("border-radius: 8px;")).toBeLessThan(
			result.css.indexOf("border-radius: 12px;"),
		);
		expect(result.css).not.toContain('data-mode="dark"');
		expect(result.css).not.toContain("prefers-color-scheme");
	});

	it("emits dark overrides under both [data-mode='dark'] and prefers-color-scheme: dark for :root[data-mode='system']", () => {
		const result = compileCustomBlockStyle({
			id: "dark-1",
			css: {
				block: "color: #111111;",
				dark: {
					block: "color: #eeeeee;",
					title: "font-weight: 600;",
				},
			},
		});

		expect(result.dropped).toEqual([]);
		expect(result.css).toBe(
			[
				'[data-custom-block="dark-1"] {',
				"\tcolor: #111111;",
				"}",
				'[data-mode="dark"] [data-custom-block="dark-1"] {',
				"\tcolor: #eeeeee;",
				"}",
				'[data-mode="dark"] [data-custom-block="dark-1"] .cb-title {',
				"\tfont-weight: 600;",
				"}",
				"@media (prefers-color-scheme: dark) {",
				'\t:root[data-mode="system"] [data-custom-block="dark-1"] {',
				"\t\tcolor: #eeeeee;",
				"\t}",
				'\t:root[data-mode="system"] [data-custom-block="dark-1"] .cb-title {',
				"\t\tfont-weight: 600;",
				"\t}",
				"}",
			].join("\n"),
		);
	});

	it("strips CSS comments and preserves semicolons inside url(...) and strings", () => {
		const result = compileCustomBlockStyle({
			id: "comments-1",
			css: {
				block:
					'/* } @import "evil.css" */ color: #222222; background-image: url(data:image/svg+xml;base64,PHN2Zz4=); /* trailing',
			},
		});

		expect(result.dropped).toEqual([]);
		expect(result.css).toContain("color: #222222;");
		expect(result.css).toContain(
			'background-image: url("data:image/svg+xml;base64,PHN2Zz4=");',
		);

		// Verify quoted semicolons aren't split before reaching the browser parser.
		const seen: string[] = [];
		const withQuotedSemi = compileCustomBlockStyle(
			{
				id: "comments-2",
				css: {
					title: 'font-family: "Foo; Bar", sans-serif; font-weight: 600;',
				},
			},
			{
				parseCss: (chunk) => {
					seen.push(chunk);
					return `${chunk};`;
				},
			},
		);
		expect(seen).toEqual([
			'font-family: "Foo; Bar", sans-serif',
			"font-weight: 600",
		]);
		expect(withQuotedSemi.dropped).toEqual([]);
		expect(withQuotedSemi.css).toContain(
			'font-family: "Foo; Bar", sans-serif;',
		);
	});
});

describe("injection defence (braces, @import, extra rules, closing tags)", () => {
	it("drops injected braces and extra rules while keeping valid declarations", () => {
		const result = compileCustomBlockStyle({
			id: "safe-1",
			css: {
				block:
					"color: #111111; } body { display: none; } .other { background: red; } font-weight: 600;",
			},
		});

		expect(result.css).toContain("color: #111111;");
		expect(result.css).toContain("font-weight: 600;");
		expect(result.css).not.toContain("body");
		expect(result.css).not.toContain("display: none");
		expect(result.css).not.toContain(".other");
		expect(result.dropped.some((d) => d.code === "braces")).toBe(true);
	});

	it("drops brace breakout without a preceding semicolon", () => {
		const result = compileCustomBlockStyle({
			id: "safe-2",
			css: {
				block: "color: red } body { background: hotpink",
			},
		});

		expect(result.css).toBe("");
		expect(result.dropped.length).toBeGreaterThanOrEqual(2);
		expect(result.dropped.every((d) => d.code === "braces")).toBe(true);
	});

	it("drops braces smuggled inside var() or custom property values", () => {
		const result = compileCustomBlockStyle({
			id: "safe-3",
			css: {
				block:
					"color: var(--x, } body { display: none;); --evil: } body { color: red; }; opacity: 0.9;",
			},
		});

		expect(result.css).toContain("opacity: 0.9;");
		expect(result.css).not.toContain("body");
		expect(result.css).not.toContain("display: none");
		expect(result.dropped.some((d) => d.code === "braces")).toBe(true);
	});

	it("drops @import and other at-rules and reports them", () => {
		const result = compileCustomBlockStyle({
			id: "safe-4",
			css: {
				block:
					'@import url("https://evil.example/a.css"); @IMPORT "b.css"; @media screen { body { color: red; } } padding: 8px;',
			},
		});

		expect(result.css).toContain("padding: 8px;");
		expect(result.css).not.toContain("@import");
		expect(result.css).not.toContain("@IMPORT");
		expect(result.css).not.toContain("@media");
		expect(result.dropped.filter((d) => d.code === "at-rule")).toHaveLength(3);
	});

	it("drops </style> tag breakouts even inside quoted values", () => {
		const result = compileCustomBlockStyle({
			id: "safe-5",
			css: {
				block:
					'font-family: "</style><script>alert(1)</script>"; color: #333333;',
			},
		});

		expect(result.css).toContain("color: #333333;");
		expect(result.css).not.toContain("</style");
		expect(result.css).not.toContain("<script>");
		expect(result.dropped).toHaveLength(1);
		expect(result.dropped[0]?.code).toBe("unsafe-tag");
	});

	it("drops invalid properties, invalid values, and unclosed strings", () => {
		const result = compileCustomBlockStyle({
			id: "safe-6",
			css: {
				body: 'not-a-prop: 123; color: notacolor; font-family: "unclosed',
			},
		});

		expect(result.css).toBe("");
		expect(result.dropped).toHaveLength(3);
		expect(result.dropped.every((d) => d.code === "invalid-syntax")).toBe(true);
		expect(result.dropped.every((d) => d.part === "body")).toBe(true);
	});
});

describe("deny list enforcement and reporting", () => {
	it("allows static/relative position and denies fixed/absolute/sticky/var", () => {
		const denied = compileCustomBlockStyle({
			id: "pos-1",
			css: {
				block: "position: fixed; color: #111111;",
				title: "position: absolute !important;",
				heading: "position: sticky;",
				body: "position: var(--pos);",
			},
		});

		expect(denied.css).not.toContain("position:");
		expect(denied.css).toContain("color: #111111;");
		expect(denied.dropped).toHaveLength(4);
		expect(denied.dropped.every((d) => d.code === "denied-position")).toBe(
			true,
		);
		const firstDropped = denied.dropped[0];
		expect(firstDropped).toBeDefined();
		if (firstDropped) {
			expect(formatDroppedStyleItem(firstDropped)).toBe(
				"ignored: position: fixed",
			);
		}

		const allowed = compileCustomBlockStyle({
			id: "pos-2",
			css: {
				block: "position: relative;",
				title: "position: static;",
			},
		});
		expect(allowed.dropped).toEqual([]);
		expect(allowed.css).toContain("position: relative;");
		expect(allowed.css).toContain("position: static;");
	});

	it("caps z-index at MAX_CUSTOM_BLOCK_Z_INDEX and allows auto and small integers", () => {
		const res = compileCustomBlockStyle({
			id: "z-1",
			css: {
				block: `z-index: ${MAX_CUSTOM_BLOCK_Z_INDEX};`,
				title: "z-index: auto;",
				heading: "z-index: -1;",
				body: `z-index: ${MAX_CUSTOM_BLOCK_Z_INDEX + 1};`,
				dark: {
					block: "z-index: 9999 !important;",
					title: "z-index: var(--z);",
				},
			},
		});

		expect(res.css).toContain(`z-index: ${MAX_CUSTOM_BLOCK_Z_INDEX};`);
		expect(res.css).toContain("z-index: auto;");
		expect(res.css).toContain("z-index: -1;");
		expect(res.css).not.toContain(`z-index: ${MAX_CUSTOM_BLOCK_Z_INDEX + 1}`);
		expect(res.css).not.toContain("9999");

		expect(res.dropped).toHaveLength(3);
		expect(res.dropped.map((d) => [d.part, d.mode, d.code])).toEqual([
			["body", "light", "denied-z-index"],
			["block", "dark", "denied-z-index"],
			["title", "dark", "denied-z-index"],
		]);
	});

	it("respects a custom maxZIndex option", () => {
		const res = compileCustomBlockStyle(
			{ id: "z-custom", css: { block: "z-index: 5;" } },
			{ maxZIndex: 5 },
		);
		expect(res.dropped).toEqual([]);
		expect(res.css).toContain("z-index: 5;");
	});

	it("allows inset/top/right/bottom/left only when effective position is relative", () => {
		const blocked = compileCustomBlockStyle({
			id: "off-1",
			css: {
				block: "top: 10px; left: 4px; inset: 0; inset-inline-start: 8px;",
				title: "position: fixed; right: 5px; bottom: 2px;",
				heading: "position: relative; position: static; top: 4px;",
			},
		});

		expect(blocked.css).not.toContain("top:");
		expect(blocked.css).not.toContain("left:");
		expect(blocked.css).not.toContain("right:");
		expect(blocked.css).not.toContain("bottom:");
		expect(blocked.css).not.toContain("inset");
		expect(
			blocked.dropped.filter((d) => d.code === "denied-offset").length,
		).toBe(7);

		const allowed = compileCustomBlockStyle({
			id: "off-2",
			css: {
				// Offset written before position: relative still works.
				block: "top: 2px; left: 4px; position: relative;",
				title: "position: relative; inset: 0;",
				dark: {
					// Dark inherits position: relative from light block.
					block: "top: 6px;",
					// Dark explicitly switches title back to static, so bottom is denied.
					title: "position: static; bottom: 4px;",
				},
			},
		});

		expect(allowed.css).toContain("top: 2px;");
		expect(allowed.css).toContain("left: 4px;");
		expect(allowed.css).toContain("inset: 0;");
		expect(allowed.css).toContain("top: 6px;");
		expect(allowed.css).not.toContain("bottom: 4px;");
		expect(allowed.dropped).toHaveLength(1);
		expect(allowed.dropped[0]).toMatchObject({
			part: "title",
			mode: "dark",
			property: "bottom",
			code: "denied-offset",
		});
	});

	it("always denies content on every part", () => {
		const res = compileCustomBlockStyle({
			id: "content-1",
			css: {
				block: 'content: "injected"; color: #111111;',
				title: 'content: "";',
				dark: { body: 'content: "x";' },
			},
		});

		expect(res.css).toContain("color: #111111;");
		expect(res.css).not.toContain("content:");
		expect(res.dropped).toHaveLength(3);
		expect(res.dropped.every((d) => d.code === "denied-content")).toBe(true);
	});

	it("denies pointer-events: none (and var()) on the block, but allows pointer-events: auto on block and none on sub-parts", () => {
		const res = compileCustomBlockStyle({
			id: "pe-1",
			css: {
				block: "pointer-events: none;",
				title: "pointer-events: none;",
				dark: {
					block: "pointer-events: none !important; pointer-events: var(--pe);",
				},
			},
		});

		expect(res.css).toContain(
			'[data-custom-block="pe-1"] .cb-title {\n\tpointer-events: none;\n}',
		);
		expect(res.css).not.toContain('[data-mode="dark"]');
		expect(res.dropped).toHaveLength(3);
		expect(res.dropped.every((d) => d.code === "denied-pointer-events")).toBe(
			true,
		);

		const autoOk = compileCustomBlockStyle({
			id: "pe-2",
			css: { block: "pointer-events: auto;" },
		});
		expect(autoOk.dropped).toEqual([]);
		expect(autoOk.css).toContain("pointer-events: auto;");
	});
});

describe("injectable parser and non-DOM safety", () => {
	it("uses the injected parseCss function without touching document", () => {
		const calls: string[] = [];
		const parseCss = (raw: string) => {
			calls.push(raw);
			return `${raw};`;
		};

		const res = compileCustomBlockStyle(
			{
				id: "inj-1",
				css: {
					block: "color: var(--foreground); position: fixed;",
				},
			},
			{ parseCss },
		);

		expect(calls).toEqual(["color: var(--foreground)", "position: fixed"]);
		expect(res.css).toContain("color: var(--foreground);");
		expect(res.css).not.toContain("position: fixed");
		expect(res.dropped).toHaveLength(1);
		expect(res.dropped[0]?.code).toBe("denied-position");
	});

	it("still blocks braces returned by a permissive custom parser", () => {
		const res = compileCustomBlockStyle(
			{
				id: "inj-2",
				css: { block: "color: red;" },
			},
			{ parseCss: () => "color: red; } body { display: none; }" },
		);

		expect(res.css).toBe("");
		expect(res.dropped[0]?.code).toBe("braces");
	});

	it("fails closed on raw css when no document and no parseCss exist, while still compiling style-panel values", () => {
		vi.stubGlobal("document", undefined);

		const res = compileCustomBlockStyle({
			id: "node-1",
			style: { border: "green", radius: 6 },
			css: { block: "color: #111111;" },
		});

		expect(res.css).toContain("border-color: var(--tone-green);");
		expect(res.css).toContain("border-radius: 6px;");
		expect(res.css).not.toContain("color: #111111");
		expect(res.dropped).toHaveLength(1);
		expect(res.dropped[0]?.code).toBe("no-parser");
	});

	it("createDomCssParser resets state between calls", () => {
		const parse = createDomCssParser(document);
		expect(parse("color: red")).toContain("color: red");
		expect(parse("not-a-prop: 123")).toBe("");
		expect(parse("font-weight: bold")).toContain("font-weight: bold");
	});
});

describe("applyCustomBlockStyle editor entry point", () => {
	it("returns undefined when there are no styles or inputs are non-objects", () => {
		expect(applyCustomBlockStyle("outline", null, undefined)).toBeUndefined();
		expect(applyCustomBlockStyle("outline", "bad", 42)).toBeUndefined();
		expect(
			applyCustomBlockStyle("outline", {}, { block: 123, dark: "bad" }),
		).toBeUndefined();
	});

	it("compiles companion #195 fixture attributes into a scoped stylesheet", () => {
		const sheet = applyCustomBlockStyle(
			"outline",
			{
				background: "blue",
				border: "blue",
				borderWidth: 2,
				fontSize: 15,
				radius: 8,
			},
			{
				block: "border-style: dashed",
				dark: { title: "color: #dddddd" },
				heading: "font-weight: 600",
			},
		);

		expect(sheet).toBeDefined();
		expect(sheet).toContain('[data-custom-block="outline"] {');
		expect(sheet).toContain("border-color: var(--tone-blue);");
		expect(sheet).toContain("border-width: 2px;");
		expect(sheet).toContain(
			"background-color: color-mix(in srgb, var(--tone-blue) 16%, transparent);",
		);
		expect(sheet).toContain("border-radius: 8px;");
		expect(sheet).toContain("font-size: 15px;");
		expect(sheet).toContain("border-style: dashed;");
		expect(sheet).toContain(
			'[data-custom-block="outline"] .cb-heading {\n\tfont-weight: 600;\n}',
		);
		expect(sheet).toContain(
			'[data-mode="dark"] [data-custom-block="outline"] .cb-title {\n\tcolor: #dddddd;\n}',
		);
		expect(sheet).toContain("@media (prefers-color-scheme: dark)");
	});
});
