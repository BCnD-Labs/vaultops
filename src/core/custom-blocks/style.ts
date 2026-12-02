/**
 * Pure style engine for custom blocks: turns a block's style-panel values and
 * per-part custom CSS declarations into one stylesheet scoped to a single
 * `[data-custom-block="<id>"]` element, and reports everything dropped.
 */

/** Palette colour names defined as `--tone-<name>` in every built-in theme. */
export const CUSTOM_BLOCK_PALETTE = [
	"red",
	"orange",
	"yellow",
	"green",
	"teal",
	"blue",
	"purple",
	"pink",
	"gray",
] as const;

export type CustomBlockPaletteColor = (typeof CUSTOM_BLOCK_PALETTE)[number];

/** A palette name (theme-aware) or a `#rrggbb` hex colour. */
export type CustomBlockColor = CustomBlockPaletteColor | `#${string}` | string;

export const CUSTOM_BLOCK_BORDER_STYLES = [
	"none",
	"hidden",
	"solid",
	"dashed",
	"dotted",
	"double",
	"groove",
	"ridge",
	"inset",
	"outset",
] as const;

export type CustomBlockBorderStyle =
	(typeof CUSTOM_BLOCK_BORDER_STYLES)[number];

/** Style-panel values stored on a custom block. */
export interface CustomBlockStyle {
	border?: CustomBlockColor;
	borderWidth?: number;
	borderStyle?: CustomBlockBorderStyle | string;
	background?: CustomBlockColor;
	radius?: number;
	padding?: number;
	fontSize?: number;
	titleColor?: CustomBlockColor;
}

/** The four stylable parts of a custom block. */
export const CUSTOM_BLOCK_CSS_PARTS = [
	"block",
	"title",
	"heading",
	"body",
] as const;

export type CustomBlockCssPart = (typeof CUSTOM_BLOCK_CSS_PARTS)[number];

/** Per-part CSS declaration strings (declarations only, never selectors). */
export type CustomBlockCssParts = Partial<Record<CustomBlockCssPart, string>>;

/** Advanced per-part CSS, with an optional dark-mode override set. */
export interface CustomBlockCss extends CustomBlockCssParts {
	dark?: CustomBlockCssParts;
}

export type CustomBlockCssMode = "light" | "dark";

export type DroppedReasonCode =
	| "invalid-id"
	| "invalid-style-value"
	| "braces"
	| "at-rule"
	| "unsafe-tag"
	| "invalid-syntax"
	| "denied-position"
	| "denied-z-index"
	| "denied-offset"
	| "denied-content"
	| "denied-pointer-events"
	| "no-parser";

/** One declaration or style-panel value that was ignored, and why. */
export interface DroppedStyleItem {
	/** Where the item came from: a CSS part box or the style panel. */
	part: CustomBlockCssPart | "style";
	/** Whether it came from the base/light set or the `dark` override set. */
	mode: CustomBlockCssMode;
	/** What was ignored, e.g. `"position: fixed"` or `"border: nope"`. */
	text: string;
	/** Machine-readable category for UI filtering and tests. */
	code: DroppedReasonCode;
	/** Plain-words explanation of why it was ignored. */
	reason: string;
	/** CSS property name when known, e.g. `"position"`. */
	property?: string;
	/** Style-panel field name when `part === "style"`. */
	field?: keyof CustomBlockStyle;
}

/**
 * Parses a CSS declaration list using a browser's CSS parser (assigning to
 * `style.cssText` on a detached element and reading `style.cssText` back).
 * Returns the normalized declaration string, or `""` if invalid.
 */
export type CssDeclarationParser = (cssText: string) => string;

export interface CompileCustomBlockStyleInput {
	id: string;
	style?: CustomBlockStyle;
	css?: CustomBlockCss;
}

export interface CompileCustomBlockStyleOptions {
	/** Injectable CSS declaration parser; defaults to a detached DOM element when `document` exists. */
	parseCss?: CssDeclarationParser;
	/** Maximum allowed `z-index` integer. Defaults to `MAX_CUSTOM_BLOCK_Z_INDEX` (3). */
	maxZIndex?: number;
	/** Force a mode for an isolated preview. Defaults to following app appearance. */
	colorMode?: CustomBlockCssMode;
}

export interface CompiledCustomBlockStyle {
	/** Complete scoped stylesheet text, or `""` when nothing was emitted. */
	css: string;
	/** Every declaration or style-panel value that was dropped, in order. */
	dropped: DroppedStyleItem[];
}

/**
 * Highest `z-index` allowed inside a custom block. Pane chrome starts at 4 and
 * editor floating bars start at 5, so 3 keeps custom blocks below app UI.
 */
export const MAX_CUSTOM_BLOCK_Z_INDEX = 3;

const PART_SUFFIX: Record<CustomBlockCssPart, string> = {
	block: "",
	title: " .cb-title",
	heading: " .cb-heading",
	body: " .cb-body",
};

const PALETTE_SET: ReadonlySet<string> = new Set(CUSTOM_BLOCK_PALETTE);
const BORDER_STYLE_SET: ReadonlySet<string> = new Set(
	CUSTOM_BLOCK_BORDER_STYLES,
);

const OFFSET_PROPERTIES: ReadonlySet<string> = new Set([
	"top",
	"right",
	"bottom",
	"left",
	"inset",
	"inset-block",
	"inset-block-start",
	"inset-block-end",
	"inset-inline",
	"inset-inline-start",
	"inset-inline-end",
]);

const HEX_COLOR = /^#[0-9a-f]{6}$/i;
const PLAIN_INT = /^[+-]?\d+$/;
const CLOSING_STYLE_TAG = /<\/style/i;
const VAR_CALL = /\bvar\s*\(/i;

/** True when `value` is one of the 9 theme palette names. */
export function isPaletteColor(
	value: unknown,
): value is CustomBlockPaletteColor {
	return typeof value === "string" && PALETTE_SET.has(value);
}

/** Normalizes a `#rrggbb` colour to lowercase, or returns `null`. */
export function normalizeHexColor(value: string): string | null {
	const trimmed = value.trim();
	return HEX_COLOR.test(trimmed) ? trimmed.toLowerCase() : null;
}

/**
 * Resolves a style-panel colour (palette name or `#rrggbb`) to CSS for its role:
 * - `border`: `var(--tone-<name>)`
 * - `background`: soft 16% tint matching sidebar/chip rules across light and dark
 * - `text`: mixed toward `--foreground` via `--tone-text-mix` for readable contrast
 * Fixed `#rrggbb` values pass through as-is.
 */
export function resolveStyleColor(
	value: string,
	role: "border" | "background" | "text",
): string | null {
	const trimmed = value.trim();
	const lower = trimmed.toLowerCase();
	if (isPaletteColor(lower)) {
		const token = `var(--tone-${lower})`;
		if (role === "border") return token;
		if (role === "background") {
			return `color-mix(in srgb, ${token} 16%, transparent)`;
		}
		return `color-mix(in srgb, ${token} var(--tone-text-mix), var(--foreground))`;
	}
	return normalizeHexColor(trimmed);
}

/**
 * Escapes an attribute value for use inside a double-quoted CSS attribute
 * selector (`[data-custom-block="..."]`). Hex-escapes control characters,
 * quotes, brackets, braces and angle brackets so no id can break out of the
 * selector, rule block or `<style>` element.
 */
export function escapeAttributeValue(value: string): string {
	let out = "";
	for (let i = 0; i < value.length; i++) {
		const code = value.charCodeAt(i);
		if (code === 0) {
			out += "\uFFFD";
		} else if (
			(code >= 0x01 && code <= 0x1f) ||
			code === 0x7f ||
			code === 0x22 || // "
			code === 0x3c || // <
			code === 0x3e || // >
			code === 0x5b || // [
			code === 0x5d || // ]
			code === 0x7b || // {
			code === 0x7d // }
		) {
			out += `\\${code.toString(16)} `;
		} else if (code === 0x5c) {
			out += "\\\\";
		} else {
			out += value[i];
		}
	}
	return out;
}

/** Builds the scoped selector for a block id and optional part. */
export function blockSelector(
	id: string,
	part: CustomBlockCssPart = "block",
): string {
	return `[data-custom-block="${escapeAttributeValue(id)}"]${PART_SUFFIX[part]}`;
}

/** Formats a dropped item for inline display in the style editor. */
export function formatDroppedStyleItem(item: DroppedStyleItem): string {
	return `ignored: ${item.text}`;
}

/**
 * Creates a `CssDeclarationParser` backed by a detached DOM element's
 * `style.cssText` (the browser's own CSS declaration parser).
 */
export function createDomCssParser(
	doc: Pick<Document, "createElement">,
): CssDeclarationParser {
	const element = doc.createElement("div");
	return (cssText: string): string => {
		element.style.cssText = "";
		element.style.cssText = cssText;
		return element.style.cssText;
	};
}

function stripCssComments(input: string): string {
	let out = "";
	let quote: '"' | "'" | null = null;
	let i = 0;
	while (i < input.length) {
		const ch = input[i] ?? "";
		if (quote) {
			out += ch;
			if (ch === "\\" && i + 1 < input.length) {
				out += input[i + 1] ?? "";
				i += 2;
				continue;
			}
			if (ch === quote) quote = null;
			i++;
			continue;
		}
		if (ch === '"' || ch === "'") {
			quote = ch;
			out += ch;
			i++;
			continue;
		}
		if (ch === "/" && input[i + 1] === "*") {
			const end = input.indexOf("*/", i + 2);
			out += " ";
			if (end === -1) break;
			i = end + 2;
			continue;
		}
		out += ch;
		i++;
	}
	return out;
}

function splitRawStatements(input: string): string[] {
	const statements: string[] = [];
	let current = "";
	let quote: '"' | "'" | null = null;
	let parenDepth = 0;
	let bracketDepth = 0;
	let braceDepth = 0;

	const flush = () => {
		const trimmed = current.trim();
		if (trimmed.length > 0) statements.push(trimmed);
		current = "";
	};

	for (let i = 0; i < input.length; i++) {
		const ch = input[i] ?? "";
		if (quote) {
			current += ch;
			if (ch === "\\" && i + 1 < input.length) {
				current += input[i + 1] ?? "";
				i++;
				continue;
			}
			if (ch === quote) quote = null;
			continue;
		}
		if (ch === "\\" && i + 1 < input.length) {
			current += ch + (input[i + 1] ?? "");
			i++;
			continue;
		}
		if (ch === '"' || ch === "'") {
			quote = ch;
			current += ch;
			continue;
		}
		if (ch === "(") {
			parenDepth++;
			current += ch;
			continue;
		}
		if (ch === ")") {
			if (parenDepth > 0) parenDepth--;
			current += ch;
			continue;
		}
		if (ch === "[") {
			bracketDepth++;
			current += ch;
			continue;
		}
		if (ch === "]") {
			if (bracketDepth > 0) bracketDepth--;
			current += ch;
			continue;
		}
		if (ch === "{") {
			braceDepth++;
			current += ch;
			continue;
		}
		if (ch === "}") {
			current += ch;
			if (braceDepth > 0) {
				braceDepth--;
				if (braceDepth === 0 && parenDepth === 0 && bracketDepth === 0) {
					flush();
				}
			} else if (parenDepth === 0 && bracketDepth === 0) {
				flush();
			}
			continue;
		}
		if (
			ch === ";" &&
			braceDepth === 0 &&
			parenDepth === 0 &&
			bracketDepth === 0
		) {
			flush();
			continue;
		}
		current += ch;
	}
	flush();
	return statements;
}

function inspectStructure(statement: string): {
	hasUnquotedBraces: boolean;
	unbalanced: boolean;
} {
	let quote: '"' | "'" | null = null;
	let parenDepth = 0;
	let bracketDepth = 0;
	let hasUnquotedBraces = false;
	let unbalanced = false;

	for (let i = 0; i < statement.length; i++) {
		const ch = statement[i] ?? "";
		if (quote) {
			if (ch === "\\" && i + 1 < statement.length) {
				i++;
				continue;
			}
			if (ch === quote) quote = null;
			continue;
		}
		if (ch === "\\" && i + 1 < statement.length) {
			i++;
			continue;
		}
		if (ch === '"' || ch === "'") {
			quote = ch;
			continue;
		}
		if (ch === "{" || ch === "}") {
			hasUnquotedBraces = true;
		} else if (ch === "(") {
			parenDepth++;
		} else if (ch === ")") {
			if (parenDepth === 0) unbalanced = true;
			else parenDepth--;
		} else if (ch === "[") {
			bracketDepth++;
		} else if (ch === "]") {
			if (bracketDepth === 0) unbalanced = true;
			else bracketDepth--;
		}
	}

	if (quote !== null || parenDepth !== 0 || bracketDepth !== 0) {
		unbalanced = true;
	}
	return { hasUnquotedBraces, unbalanced };
}

interface ParsedDeclaration {
	property: string;
	value: string;
	important: boolean;
	formatted: string;
}

function parseNormalizedDeclarations(cssText: string): ParsedDeclaration[] {
	const out: ParsedDeclaration[] = [];
	for (const chunk of splitRawStatements(cssText)) {
		const colon = chunk.indexOf(":");
		if (colon <= 0) continue;
		const property = chunk.slice(0, colon).trim().toLowerCase();
		if (!property) continue;
		let rawValue = chunk.slice(colon + 1).trim();
		if (!rawValue) continue;
		let important = false;
		const importantMatch = /\s*!important\s*$/i.exec(rawValue);
		if (importantMatch) {
			important = true;
			rawValue = rawValue.slice(0, importantMatch.index).trim();
		}
		if (!rawValue) continue;
		const formatted = `${property}: ${rawValue}${important ? " !important" : ""}`;
		out.push({ property, value: rawValue, important, formatted });
	}
	return out;
}

function extractPropertyHint(statement: string): string | undefined {
	const colon = statement.indexOf(":");
	if (colon <= 0) return undefined;
	const candidate = statement.slice(0, colon).trim().toLowerCase();
	return /^[a-z0-9_-]+$/.test(candidate) ? candidate : undefined;
}

function compileStylePanel(
	style: CustomBlockStyle | undefined,
	dropped: DroppedStyleItem[],
): { block: string[]; title: string[] } {
	const block: string[] = [];
	const title: string[] = [];
	if (!style) return { block, title };

	const dropField = (
		field: keyof CustomBlockStyle,
		value: unknown,
		reason: string,
	) => {
		dropped.push({
			part: "style",
			mode: "light",
			field,
			text: `${field}: ${String(value)}`,
			code: "invalid-style-value",
			reason,
		});
	};

	const addColor = (
		field: "border" | "background" | "titleColor",
		prop: string,
		role: "border" | "background" | "text",
		target: string[],
	) => {
		const raw = style[field];
		if (raw === undefined || raw === "") return;
		const resolved =
			typeof raw === "string" ? resolveStyleColor(raw, role) : null;
		if (resolved) target.push(`${prop}: ${resolved}`);
		else dropField(field, raw, "must be a palette name or #rrggbb");
	};

	const addPx = (
		field: "borderWidth" | "radius" | "padding" | "fontSize",
		prop: string,
		allowZero: boolean,
	) => {
		const raw = style[field];
		if (raw === undefined) return;
		const ok =
			typeof raw === "number" &&
			Number.isFinite(raw) &&
			(allowZero ? raw >= 0 : raw > 0);
		if (ok) block.push(`${prop}: ${raw}px`);
		else
			dropField(
				field,
				raw,
				allowZero
					? "must be a non-negative number"
					: "must be a positive number",
			);
	};

	addColor("border", "border-color", "border", block);
	addPx("borderWidth", "border-width", true);
	if (style.borderStyle !== undefined && style.borderStyle !== "") {
		const normalized =
			typeof style.borderStyle === "string"
				? style.borderStyle.trim().toLowerCase()
				: "";
		if (BORDER_STYLE_SET.has(normalized)) {
			block.push(`border-style: ${normalized}`);
		} else {
			dropField(
				"borderStyle",
				style.borderStyle,
				`must be one of ${CUSTOM_BLOCK_BORDER_STYLES.join(", ")}`,
			);
		}
	}
	addColor("background", "background-color", "background", block);
	addPx("radius", "border-radius", true);
	addPx("padding", "padding", true);
	addPx("fontSize", "font-size", false);
	addColor("titleColor", "color", "text", title);

	return { block, title };
}

function sanitizePartCss(
	raw: unknown,
	part: CustomBlockCssPart,
	mode: CustomBlockCssMode,
	parseCss: CssDeclarationParser | null,
	maxZIndex: number,
	inheritedPosition: "static" | "relative" | undefined,
	dropped: DroppedStyleItem[],
): { declarations: string[]; position: "static" | "relative" | undefined } {
	if (typeof raw !== "string" || raw.trim().length === 0) {
		return { declarations: [], position: inheritedPosition };
	}

	const statements = splitRawStatements(stripCssComments(raw));
	if (statements.length === 0) {
		return { declarations: [], position: inheritedPosition };
	}

	const drop = (
		text: string,
		code: DroppedReasonCode,
		reason: string,
		property?: string,
	) => {
		dropped.push(
			property
				? { part, mode, property, text, code, reason }
				: { part, mode, text, code, reason },
		);
	};

	if (!parseCss) {
		for (const statement of statements) {
			drop(
				statement,
				"no-parser",
				"CSS parser unavailable",
				extractPropertyHint(statement),
			);
		}
		return { declarations: [], position: inheritedPosition };
	}

	const parsedAll: ParsedDeclaration[] = [];

	for (const statement of statements) {
		if (CLOSING_STYLE_TAG.test(statement)) {
			drop(statement, "unsafe-tag", "closing style tags are not allowed");
			continue;
		}
		if (statement.startsWith("@")) {
			drop(statement, "at-rule", "at-rules are not allowed");
			continue;
		}

		const structure = inspectStructure(statement);
		if (structure.hasUnquotedBraces) {
			drop(statement, "braces", "braces and extra rules are not allowed");
			continue;
		}
		if (structure.unbalanced) {
			drop(
				statement,
				"invalid-syntax",
				"unclosed string or delimiter",
				extractPropertyHint(statement),
			);
			continue;
		}

		const normalized = parseCss(statement).trim();
		if (!normalized) {
			drop(
				statement,
				"invalid-syntax",
				"not a valid CSS declaration",
				extractPropertyHint(statement),
			);
			continue;
		}
		if (
			CLOSING_STYLE_TAG.test(normalized) ||
			inspectStructure(normalized).hasUnquotedBraces
		) {
			drop(statement, "braces", "braces and extra rules are not allowed");
			continue;
		}

		const declarations = parseNormalizedDeclarations(normalized);
		if (declarations.length === 0) {
			drop(
				statement,
				"invalid-syntax",
				"not a valid CSS declaration",
				extractPropertyHint(statement),
			);
			continue;
		}
		parsedAll.push(...declarations);
	}

	// Pass 1: filter position, z-index, content, and pointer-events: none on the block.
	const pass1: ParsedDeclaration[] = [];
	let partPosition: "static" | "relative" | undefined;

	for (const decl of parsedAll) {
		const valLower = decl.value.toLowerCase();

		if (decl.property === "position") {
			if (valLower === "static" || valLower === "relative") {
				partPosition = valLower;
				pass1.push(decl);
			} else {
				drop(
					decl.formatted,
					"denied-position",
					"position must be static or relative",
					"position",
				);
			}
			continue;
		}

		if (decl.property === "z-index") {
			const ok =
				valLower === "auto" ||
				(PLAIN_INT.test(decl.value) &&
					Number.parseInt(decl.value, 10) <= maxZIndex);
			if (ok) pass1.push(decl);
			else
				drop(
					decl.formatted,
					"denied-z-index",
					`z-index must be auto or at most ${maxZIndex}`,
					"z-index",
				);
			continue;
		}

		if (decl.property === "content") {
			drop(
				decl.formatted,
				"denied-content",
				"content is not allowed",
				"content",
			);
			continue;
		}

		if (
			decl.property === "pointer-events" &&
			part === "block" &&
			(valLower === "none" ||
				decl.value.includes("\\") ||
				VAR_CALL.test(decl.value))
		) {
			drop(
				decl.formatted,
				"denied-pointer-events",
				"pointer-events: none is not allowed on the block",
				"pointer-events",
			);
			continue;
		}

		pass1.push(decl);
	}

	// Pass 2: allow offset/inset properties only when effective position is relative.
	const effectivePosition = partPosition ?? inheritedPosition ?? "static";
	const kept: string[] = [];
	for (const decl of pass1) {
		if (
			OFFSET_PROPERTIES.has(decl.property) &&
			effectivePosition !== "relative"
		) {
			drop(
				decl.formatted,
				"denied-offset",
				`${decl.property} is only allowed when position is relative`,
				decl.property,
			);
			continue;
		}
		kept.push(decl.formatted);
	}

	return { declarations: kept, position: partPosition ?? inheritedPosition };
}

function formatRule(
	selector: string,
	declarations: string[],
	indent = "",
): string {
	const innerIndent = `${indent}\t`;
	const body = declarations.map((d) => `${innerIndent}${d};`).join("\n");
	return `${indent}${selector} {\n${body}\n${indent}}`;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasAnyCssText(css: CustomBlockCss | undefined): boolean {
	if (!css) return false;
	const dark = isPlainRecord(css.dark) ? css.dark : undefined;
	for (const part of CUSTOM_BLOCK_CSS_PARTS) {
		const lightVal = css[part];
		if (typeof lightVal === "string" && lightVal.trim()) return true;
		const darkVal = dark?.[part];
		if (typeof darkVal === "string" && darkVal.trim()) return true;
	}
	return false;
}

/**
 * Compiles a custom block's `style` and `css` into a single stylesheet scoped
 * to `[data-custom-block="<id>"]`, returning both the stylesheet and every
 * dropped item with its reason.
 */
export function compileCustomBlockStyle(
	input: CompileCustomBlockStyleInput,
	options?: CompileCustomBlockStyleOptions,
): CompiledCustomBlockStyle {
	const dropped: DroppedStyleItem[] = [];

	if (typeof input.id !== "string" || input.id.trim().length === 0) {
		dropped.push({
			part: "style",
			mode: "light",
			text: `id: ${JSON.stringify(input.id ?? "")}`,
			code: "invalid-id",
			reason: "block id must be a non-empty string",
		});
		return { css: "", dropped };
	}

	const maxZIndex = options?.maxZIndex ?? MAX_CUSTOM_BLOCK_Z_INDEX;
	let parseCss: CssDeclarationParser | null = options?.parseCss ?? null;
	if (
		!parseCss &&
		hasAnyCssText(input.css) &&
		typeof document !== "undefined"
	) {
		parseCss = createDomCssParser(document);
	}

	const panel = compileStylePanel(input.style, dropped);
	const lightRules: string[] = [];
	const lightPositions: Partial<
		Record<CustomBlockCssPart, "static" | "relative">
	> = {};

	for (const part of CUSTOM_BLOCK_CSS_PARTS) {
		const panelDecls =
			part === "block" ? panel.block : part === "title" ? panel.title : [];
		const lightCss = sanitizePartCss(
			input.css?.[part],
			part,
			"light",
			parseCss,
			maxZIndex,
			undefined,
			dropped,
		);
		if (lightCss.position) lightPositions[part] = lightCss.position;
		const combinedLight = [...panelDecls, ...lightCss.declarations];
		if (combinedLight.length > 0) {
			lightRules.push(formatRule(blockSelector(input.id, part), combinedLight));
		}
	}

	const darkRules: { part: CustomBlockCssPart; declarations: string[] }[] = [];
	const darkParts = isPlainRecord(input.css?.dark) ? input.css.dark : undefined;
	for (const part of CUSTOM_BLOCK_CSS_PARTS) {
		const darkCss = sanitizePartCss(
			darkParts?.[part],
			part,
			"dark",
			parseCss,
			maxZIndex,
			lightPositions[part],
			dropped,
		);
		if (darkCss.declarations.length > 0) {
			darkRules.push({ part, declarations: darkCss.declarations });
		}
	}

	const chunks: string[] = [...lightRules];

	if (options?.colorMode === "dark") {
		for (const { part, declarations } of darkRules) {
			chunks.push(formatRule(blockSelector(input.id, part), declarations));
		}
	} else if (options?.colorMode !== "light" && darkRules.length > 0) {
		for (const { part, declarations } of darkRules) {
			chunks.push(
				formatRule(
					`[data-mode="dark"] ${blockSelector(input.id, part)}`,
					declarations,
				),
			);
		}
		const systemRules = darkRules
			.map(({ part, declarations }) =>
				formatRule(
					`:root[data-mode="system"] ${blockSelector(input.id, part)}`,
					declarations,
					"\t",
				),
			)
			.join("\n");
		chunks.push(`@media (prefers-color-scheme: dark) {\n${systemRules}\n}`);
	}

	return {
		css: chunks.join("\n"),
		dropped,
	};
}

/**
 * Editor-facing convenience wrapper matching `applyCustomBlockStyle(id, style, css)`.
 * Returns the scoped stylesheet text, or `undefined` when nothing is emitted.
 */
export function applyCustomBlockStyle(
	blockId: string,
	style?: unknown,
	css?: unknown,
	options?: CompileCustomBlockStyleOptions,
): string | undefined {
	const compiled = compileCustomBlockStyle(
		{
			id: blockId,
			style: isPlainRecord(style) ? (style as CustomBlockStyle) : undefined,
			css: isPlainRecord(css) ? (css as CustomBlockCss) : undefined,
		},
		options,
	);
	return compiled.css || undefined;
}
