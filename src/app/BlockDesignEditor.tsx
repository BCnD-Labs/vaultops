import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { BlockDesign, DesignSection } from "../core/notes/block-designs";
import { CustomBlockStyleEditor } from "./CustomBlockStyleEditor";

export function BlockDesignEditor({
	design,
	editable,
	onChange,
	onRename,
}: {
	design: BlockDesign;
	editable: boolean;
	onChange: (next: BlockDesign) => void;
	onRename: () => void;
}) {
	const { sections } = design;
	const setSections = (next: DesignSection[]) =>
		onChange({ ...design, sections: next });
	const update = (id: string, changes: Partial<DesignSection>) =>
		setSections(
			sections.map((section) =>
				section.id === id ? { ...section, ...changes } : section,
			),
		);
	const move = (from: number, to: number) => {
		const next = [...sections];
		const [section] = next.splice(from, 1);
		if (!section) return;
		next.splice(to, 0, section);
		setSections(next);
	};
	return (
		<>
			{editable && (
				<div className="tpl-actions">
					<Button size="sm" variant="outline" onClick={onRename}>
						Rename
					</Button>
				</div>
			)}
			<fieldset className="flex flex-col gap-2" disabled={!editable}>
				<legend className="font-medium">Sections</legend>
				{sections.length === 0 && (
					<p className="tpl-note">No sections (callout)</p>
				)}
				{sections.map(({ id, title, hint }, index) => (
					<div key={id} className="flex flex-col gap-2 rounded-md border p-2">
						<div className="flex items-center gap-2">
							<Input
								className="min-w-0 flex-1"
								aria-label={`Section ${index + 1} title`}
								placeholder="Section title"
								value={title}
								onChange={(event) => update(id, { title: event.target.value })}
							/>
							{editable && (
								<>
									<Button
										size="icon-sm"
										variant="ghost"
										aria-label={`Move section ${index + 1} up`}
										disabled={index === 0}
										onClick={() => move(index, index - 1)}
									>
										<ArrowUp aria-hidden="true" />
									</Button>
									<Button
										size="icon-sm"
										variant="ghost"
										aria-label={`Move section ${index + 1} down`}
										disabled={index === sections.length - 1}
										onClick={() => move(index, index + 1)}
									>
										<ArrowDown aria-hidden="true" />
									</Button>
									<Button
										size="icon-sm"
										variant="ghost"
										aria-label={`Remove section ${index + 1}`}
										onClick={() =>
											setSections(
												sections.filter((section) => section.id !== id),
											)
										}
									>
										<Trash2 aria-hidden="true" />
									</Button>
								</>
							)}
						</div>
						<Input
							aria-label={`Section ${index + 1} hint`}
							placeholder="Hint (optional)"
							value={hint}
							onChange={(event) => update(id, { hint: event.target.value })}
						/>
					</div>
				))}
				{editable && (
					<Button
						className="self-start"
						size="sm"
						variant="outline"
						onClick={() =>
							setSections([
								...sections,
								{ id: crypto.randomUUID(), title: "Section", hint: "" },
							])
						}
					>
						<Plus aria-hidden="true" /> Add section
					</Button>
				)}
			</fieldset>
			<CustomBlockStyleEditor
				name={design.name}
				sections={sections}
				value={design}
				editable={editable}
				onChange={(appearance) => onChange({ ...design, ...appearance })}
			/>
		</>
	);
}
