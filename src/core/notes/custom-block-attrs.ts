import {
	type CustomBlockCss,
	type CustomBlockStyle,
	applyCustomBlockStyle as renderCustomBlockStyle,
} from "../custom-blocks/style";

export interface CustomBlockAppearance {
	icon?: string;
	style?: CustomBlockStyle;
	css?: CustomBlockCss;
}

const colour =
	/^(?:red|orange|yellow|green|teal|blue|purple|pink|gray|#[\da-fA-F]{6})$/;
const length = (value: unknown) =>
	typeof value === "number" && Number.isFinite(value) && value >= 0;

const styleFields: Readonly<Record<string, (value: unknown) => boolean>> = {
	border: (value) => typeof value === "string" && colour.test(value),
	background: (value) => typeof value === "string" && colour.test(value),
	titleColor: (value) => typeof value === "string" && colour.test(value),
	borderStyle: (value) =>
		typeof value === "string" &&
		/^(none|hidden|solid|dashed|dotted|double|groove|ridge|inset|outset)$/.test(
			value,
		),
	borderWidth: length,
	radius: length,
	padding: length,
	fontSize: length,
};

const cssParts = new Set(["block", "title", "heading", "body"]);

function cssDeclarations(value: unknown): boolean {
	if (typeof value !== "string") return false;
	// Ignore strings and comments when checking for rule syntax. The style
	// engine handles declaration parsing and reports unsupported properties.
	const rules = value.replaceAll(
		/\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'/g,
		"",
	);
	return !/[{}]|(?:^|;)\s*@/.test(rules);
}

function entriesMatch(
	value: unknown,
	test: (key: string, value: unknown) => boolean,
): boolean {
	return (
		typeof value === "object" &&
		value !== null &&
		!Array.isArray(value) &&
		Object.entries(value).every(([key, value]) => test(key, value))
	);
}

export function validCustomBlockStyle(
	value: unknown,
): value is CustomBlockStyle {
	return entriesMatch(
		value,
		(key, value) =>
			Object.hasOwn(styleFields, key) && styleFields[key]?.(value) === true,
	);
}

export function validCustomBlockCss(value: unknown): value is CustomBlockCss {
	const part = (key: string, value: unknown) =>
		cssParts.has(key) && cssDeclarations(value);
	return entriesMatch(value, (key, value) =>
		key === "dark" ? entriesMatch(value, part) : part(key, value),
	);
}

export function validCustomBlockAppearance({
	style,
	css,
}: CustomBlockAppearance) {
	return (
		(style === undefined || validCustomBlockStyle(style)) &&
		(css === undefined || validCustomBlockCss(css))
	);
}

export function applyCustomBlockStyle(
	blockId: string,
	style: unknown,
	css: unknown,
): string | undefined {
	return renderCustomBlockStyle(blockId, style, css);
}
