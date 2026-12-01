import { ChevronDown, ChevronRight, PanelsTopLeft } from "lucide-react";
import { useId, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ColorPicker } from "@/components/ui/color-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
	CUSTOM_BLOCK_BORDER_STYLES,
	CUSTOM_BLOCK_CSS_PARTS,
	CUSTOM_BLOCK_PALETTE,
	type CustomBlockCssMode,
	type CustomBlockCssPart,
	type CustomBlockStyle,
	compileCustomBlockStyle,
	type DroppedStyleItem,
	formatDroppedStyleItem,
} from "../core/custom-blocks/style";
import {
	type CustomBlockAppearance,
	validCustomBlockAppearance,
	validCustomBlockCss,
} from "../core/notes/custom-block-attrs";
import { ICON_BY_NAME } from "./iconCatalog";
import { NoteIconPicker } from "./NoteIconPicker";
import "./custom-block-style.css";

const palette = CUSTOM_BLOCK_PALETTE.map((tone) => ({
	value: tone,
	label: tone.charAt(0).toUpperCase() + tone.slice(1),
	css: `var(--tone-${tone})`,
}));

const colourFields = [
	["border", "Border colour"],
	["background", "Background"],
	["titleColor", "Title colour"],
] as const;

const numberFields = [
	["borderWidth", "Border width"],
	["radius", "Corner radius"],
	["padding", "Padding"],
	["fontSize", "Font size"],
] as const;

const partLabels: Record<CustomBlockCssPart, string> = {
	block: "Block",
	title: "Title",
	heading: "Section heading",
	body: "Section body",
};

const modes = [
	["light", "Light"],
	["dark", "Dark"],
] as const;

export interface StylePreviewSection {
	id: string;
	title: string;
}

function IgnoredStyles({
	id,
	items,
}: {
	id?: string;
	items: DroppedStyleItem[];
}) {
	return (
		<div id={id} aria-live="polite">
			{items.length > 0 && (
				<ul className="m-0 list-none p-0 text-xs text-destructive wrap-anywhere">
					{items.map((item, index) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: repeated declarations still have separate, stateless diagnostics.
						<li key={`${item.code}-${index}`}>
							<code>{formatDroppedStyleItem(item)}</code> · {item.reason}
						</li>
					))}
				</ul>
			)}
		</div>
	);
}

export function CustomBlockStyleEditor({
	name,
	sections,
	value,
	editable,
	onChange,
}: {
	name: string;
	sections: readonly StylePreviewSection[];
	value: CustomBlockAppearance;
	editable: boolean;
	onChange: (next: CustomBlockAppearance) => void;
}) {
	const id = useId();
	const { icon, style, css } = value;
	const Icon = (icon ? ICON_BY_NAME.get(icon) : undefined) ?? PanelsTopLeft;
	const previews = useMemo(
		() =>
			modes.map(([mode, label]) => {
				const previewId = `preview-${id}-${mode}`;
				return {
					mode,
					label,
					id: previewId,
					...compileCustomBlockStyle(
						{ id: previewId, style, css },
						{ colorMode: mode },
					),
				};
			}),
		[id, style, css],
	);
	const dropped = previews[0]?.dropped ?? [];
	const setStyle = <K extends keyof CustomBlockStyle>(
		key: K,
		next: CustomBlockStyle[K],
	) => {
		const updated = { ...style };
		if (next === undefined) delete updated[key];
		else updated[key] = next;
		onChange({
			...value,
			style: Object.keys(updated).length ? updated : undefined,
		});
	};
	const setCss = (
		part: CustomBlockCssPart,
		mode: CustomBlockCssMode,
		text: string,
	) => {
		const updated = { ...css };
		const parts = mode === "light" ? updated : { ...css?.dark };
		if (text) parts[part] = text;
		else delete parts[part];
		if (mode === "dark") {
			if (Object.keys(parts).length) updated.dark = parts;
			else delete updated.dark;
		}
		onChange({
			...value,
			css: Object.keys(updated).length ? updated : undefined,
		});
	};

	return (
		<div className="cb-style-editor">
			<div className="cb-style-previews">
				{previews.map((preview) => (
					<section
						key={preview.mode}
						aria-label={`${preview.label} preview`}
						className="cb-style-preview note-editor"
						data-preview-mode={preview.mode}
					>
						<p className="m-0 text-xs font-medium">{preview.label}</p>
						{preview.css && <style>{preview.css}</style>}
						<div className="custom-block" data-custom-block={preview.id}>
							<div className="cb-titlebar">
								<div className="cb-title">
									<Icon size={16} aria-hidden="true" />
									<span>{name || "Custom block"}</span>
								</div>
							</div>
							{sections.length === 0 ? (
								<div className="cb-body">
									<p>Sample text</p>
								</div>
							) : (
								sections.map((section) => (
									<div
										key={section.id}
										className="toggle custom-section"
										data-open="true"
										data-summary="h3"
									>
										<span className="toggle-chevron" aria-hidden="true">
											<ChevronRight />
										</span>
										<div className="toggle-content">
											<h3 className="cb-heading">
												{section.title || "Section"}
											</h3>
											<p className="cb-body">Sample text</p>
										</div>
									</div>
								))
							)}
						</div>
					</section>
				))}
			</div>
			<fieldset className="grid grid-cols-2 gap-2" disabled={!editable}>
				<legend className="mb-2 font-medium">Style</legend>
				{colourFields.map(([key, label]) => (
					<div key={key} className="grid min-w-0 gap-1">
						<Label htmlFor={`${id}-${key}`}>{label}</Label>
						<Popover>
							<PopoverTrigger asChild>
								<Button
									id={`${id}-${key}`}
									type="button"
									variant="outline"
									className="min-w-0 justify-start"
									disabled={!editable}
								>
									<span
										aria-hidden="true"
										className="size-3.5 shrink-0 rounded-sm border"
										style={{
											background:
												palette.find((tone) => tone.value === style?.[key])
													?.css ?? style?.[key],
										}}
									/>
									<span className="truncate">
										{palette.find((tone) => tone.value === style?.[key])
											?.label ??
											style?.[key] ??
											"Default"}
									</span>
								</Button>
							</PopoverTrigger>
							<PopoverContent align="start" aria-label={label}>
								<ColorPicker
									value={style?.[key]}
									palette={palette}
									onChange={(colour) => setStyle(key, colour)}
									liveHex
								/>
							</PopoverContent>
						</Popover>
					</div>
				))}
				<div className="grid min-w-0 gap-1">
					<Label htmlFor={`${id}-border-style`}>Border style</Label>
					<Select
						disabled={!editable}
						value={style?.borderStyle ?? "default"}
						onValueChange={(next) =>
							setStyle("borderStyle", next === "default" ? undefined : next)
						}
					>
						<SelectTrigger id={`${id}-border-style`}>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="default">Default</SelectItem>
							{CUSTOM_BLOCK_BORDER_STYLES.map((kind) => (
								<SelectItem key={kind} value={kind}>
									{kind}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
				{numberFields.map(([key, label]) => (
					<div key={key} className="grid min-w-0 gap-1">
						<Label htmlFor={`${id}-${key}`}>{label} (px)</Label>
						<Input
							id={`${id}-${key}`}
							type="number"
							min={0}
							step="any"
							value={style?.[key] ?? ""}
							placeholder="Default"
							onChange={({ currentTarget }) => {
								const next = currentTarget.valueAsNumber;
								if (!currentTarget.validity.badInput) {
									setStyle(key, Number.isFinite(next) ? next : undefined);
								}
							}}
						/>
					</div>
				))}
				<div className="col-span-2">
					<NoteIconPicker
						label="Block icon"
						icon={icon}
						onChange={
							editable
								? (next) => onChange({ ...value, icon: next ?? undefined })
								: undefined
						}
					/>
					<IgnoredStyles
						items={dropped.filter((item) => item.part === "style")}
					/>
				</div>
			</fieldset>
			<Collapsible defaultOpen={dropped.some((item) => item.part !== "style")}>
				<CollapsibleTrigger asChild>
					<Button type="button" variant="ghost" size="sm" className="group">
						<ChevronDown
							aria-hidden="true"
							className="-rotate-90 group-data-[state=open]:rotate-0"
						/>
						Advanced
					</Button>
				</CollapsibleTrigger>
				<CollapsibleContent className="mt-2 grid gap-3">
					{CUSTOM_BLOCK_CSS_PARTS.map((part) => (
						<fieldset
							key={part}
							className="grid grid-cols-2 gap-2"
							disabled={!editable}
						>
							<legend className="mb-1 font-medium">{partLabels[part]}</legend>
							{modes.map(([mode]) => {
								const fieldId = `${id}-${part}-${mode}`;
								return (
									<div key={mode} className="grid min-w-0 content-start gap-1">
										<Label htmlFor={fieldId}>
											{mode === "light" ? "Base CSS" : "Dark mode CSS"}
										</Label>
										<Textarea
											id={fieldId}
											aria-label={`${partLabels[part]} ${mode === "light" ? "base CSS" : "dark mode CSS"}`}
											aria-describedby={`${fieldId}-ignored`}
											className="resize-y font-mono"
											spellCheck={false}
											value={
												(mode === "light" ? css?.[part] : css?.dark?.[part]) ??
												""
											}
											onChange={(event) =>
												setCss(part, mode, event.target.value)
											}
										/>
										<IgnoredStyles
											id={`${fieldId}-ignored`}
											items={dropped.filter(
												(item) => item.part === part && item.mode === mode,
											)}
										/>
									</div>
								);
							})}
						</fieldset>
					))}
				</CollapsibleContent>
			</Collapsible>
			{!validCustomBlockAppearance(value) && (
				<p role="alert" className="m-0 text-sm text-destructive">
					{css && !validCustomBlockCss(css)
						? "Remove selectors, braces and at-rules before saving."
						: "Correct the style values before saving."}
				</p>
			)}
		</div>
	);
}
