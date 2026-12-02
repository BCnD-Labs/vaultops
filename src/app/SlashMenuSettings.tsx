import { ArrowDown, ArrowUp, GripVertical, RotateCcw } from "lucide-react";
import { type DragEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
	arrangeSlashItems,
	moveSlashItem,
	moveSlashSection,
	orderedSections,
	parseSlashLayout,
	type SlashLayout,
	serializeSlashLayout,
	setSlashItemHidden,
} from "../core/settings/slash-layout";
import { ARRANGEABLE_SECTIONS, SLASH_ITEMS } from "../editor/slash-items";
import { settings } from "./settings";
import { useFeatures } from "./useFeature";
import { useSetting } from "./useSetting";

const save = (layout: SlashLayout) =>
	settings.set("editor.slashMenu", serializeSlashLayout(layout));

/**
 * Settings > Editor > Slash menu: tick the blocks the / menu shows, and drag
 * (or use the arrows) to set their order. Unticked blocks wait under
 * "Show more…" at the bottom of the menu, and typing still finds them.
 */
export function SlashMenuSettings() {
	const layout = parseSlashLayout(useSetting("editor.slashMenu"));
	const features = useFeatures();
	const arranged = arrangeSlashItems(SLASH_ITEMS, ARRANGEABLE_SECTIONS, layout);
	const sections = orderedSections(ARRANGEABLE_SECTIONS, layout);
	const [dragging, setDragging] = useState<string | null>(null);
	const custom =
		layout.sections.length > 0 ||
		layout.order.length > 0 ||
		layout.hidden.length > 0;

	const dropOn = (event: DragEvent, targetId: string) => {
		event.preventDefault();
		const id = dragging;
		setDragging(null);
		if (!id || id === targetId) return;
		const target = arranged.find((item) => item.id === targetId);
		const moving = arranged.find((item) => item.id === id);
		if (!target || !moving || target.section !== moving.section) return;
		const inSection = arranged.filter(
			(item) => item.section === target.section,
		);
		save(moveSlashItem(arranged, layout, id, inSection.indexOf(target)));
	};

	return (
		<div className="slash-settings" data-setting="editor.slashMenu">
			<div className="slash-settings-head">
				<p className="settings-note">
					Ticked blocks show when you type <kbd>/</kbd>. Unticked ones wait
					under <strong>Show more…</strong> at the bottom of the menu, and
					typing a name still finds them. Drag a block, or use the arrows, to
					change the order.
				</p>
				<Button
					variant="secondary"
					size="sm"
					disabled={!custom}
					onClick={() => save({ sections: [], order: [], hidden: [] })}
				>
					<RotateCcw aria-hidden="true" /> Reset order
				</Button>
			</div>
			{sections.map((section, sectionIndex) => {
				const items = arranged.filter((item) => item.section === section);
				return (
					<section
						key={section}
						className="slash-settings-section"
						aria-label={`${section} blocks`}
					>
						<div className="slash-settings-section-head">
							<h4>{section}</h4>
							<Button
								variant="ghost"
								size="icon"
								aria-label={`Move ${section} up`}
								disabled={sectionIndex === 0}
								onClick={() =>
									save(
										moveSlashSection(
											ARRANGEABLE_SECTIONS,
											layout,
											section,
											sectionIndex - 1,
										),
									)
								}
							>
								<ArrowUp aria-hidden="true" />
							</Button>
							<Button
								variant="ghost"
								size="icon"
								aria-label={`Move ${section} down`}
								disabled={sectionIndex === sections.length - 1}
								onClick={() =>
									save(
										moveSlashSection(
											ARRANGEABLE_SECTIONS,
											layout,
											section,
											sectionIndex + 1,
										),
									)
								}
							>
								<ArrowDown aria-hidden="true" />
							</Button>
						</div>
						<ul className="slash-settings-list">
							{items.map((item, index) => {
								const off =
									item.feature !== undefined &&
									!features.isEnabled(item.feature);
								const shown = !layout.hidden.includes(item.id);
								return (
									<li
										key={item.id}
										className="slash-settings-item"
										data-dragging={dragging === item.id || undefined}
										data-off={off || undefined}
										draggable
										onDragStart={(event) => {
											event.dataTransfer.effectAllowed = "move";
											event.dataTransfer.setData("text/plain", item.id);
											setDragging(item.id);
										}}
										onDragEnd={() => setDragging(null)}
										onDragOver={(event) => {
											const moving = arranged.find((i) => i.id === dragging);
											if (moving?.section === section) event.preventDefault();
										}}
										onDrop={(event) => dropOn(event, item.id)}
									>
										<GripVertical
											className="slash-settings-grip"
											aria-hidden="true"
										/>
										<Checkbox
											aria-label={`Show ${item.label} in the / menu`}
											checked={shown}
											onCheckedChange={(next) =>
												save(setSlashItemHidden(layout, item.id, next !== true))
											}
										/>
										<item.icon
											className="slash-settings-icon"
											aria-hidden="true"
										/>
										{/* Clicking the name ticks the box too; the box carries the name for screen readers. */}
										<span
											className="slash-settings-label"
											aria-hidden="true"
											onClick={() =>
												save(setSlashItemHidden(layout, item.id, shown))
											}
										>
											{item.label}
										</span>
										{off && (
											<span className="slash-settings-off">
												Off in Features
											</span>
										)}
										<span className="slash-settings-arrows">
											<Button
												variant="ghost"
												size="icon"
												aria-label={`Move ${item.label} up`}
												disabled={index === 0}
												onClick={() =>
													save(
														moveSlashItem(arranged, layout, item.id, index - 1),
													)
												}
											>
												<ArrowUp aria-hidden="true" />
											</Button>
											<Button
												variant="ghost"
												size="icon"
												aria-label={`Move ${item.label} down`}
												disabled={index === items.length - 1}
												onClick={() =>
													save(
														moveSlashItem(arranged, layout, item.id, index + 1),
													)
												}
											>
												<ArrowDown aria-hidden="true" />
											</Button>
										</span>
									</li>
								);
							})}
						</ul>
					</section>
				);
			})}
			<p className="settings-note">
				Your custom blocks (from the Template manager) always show after these.
			</p>
		</div>
	);
}
