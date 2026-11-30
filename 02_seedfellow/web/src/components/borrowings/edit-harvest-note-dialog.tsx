"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Field } from "@base-ui/react/field";
import { zodResolver } from "@hookform/resolvers/zod";
import { startTransition, useActionState, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { correctHarvestNote } from "@/lib/actions/harvest-notes";
import {
	type HarvestNoteValues,
	harvestNoteSchema,
	isHarvestNoteField,
} from "@/lib/schemas";
import type { HarvestNote } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

type EditableNote = Pick<
	HarvestNote,
	"id" | "body" | "seeds_sown" | "seeds_germinated"
>;

interface EditHarvestNoteDialogProps {
	note: EditableNote;
}

const FOCUS_RING_CLASSES =
	"focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-2";
const FIELD_LABEL_CLASSES =
	"font-medium text-bark text-xs uppercase tracking-wider";
const TEXT_BOX_CLASSES = cn(
	"min-h-11 rounded-2xl border border-stone bg-card px-3 text-ink data-invalid:border-clay",
	FOCUS_RING_CLASSES,
);

// The note, open for correction. The dialog holds only whether it is open; the form inside
// it is built each time it opens, from the note as the page last received it.
export function EditHarvestNoteDialog({ note }: EditHarvestNoteDialogProps) {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
			<Dialog.Trigger
				className={cn(
					"min-h-11 rounded-full border border-stone px-5 font-medium text-ink text-sm motion-safe:transition-colors hover:bg-dew",
					FOCUS_RING_CLASSES,
				)}
			>
				Edit the note
			</Dialog.Trigger>

			<Dialog.Portal>
				<Dialog.Backdrop className="fixed inset-0 bg-ink/40 backdrop-blur-[2px] motion-safe:transition-opacity data-closed:opacity-0 data-starting-style:opacity-0" />

				<Dialog.Popup className="-translate-x-1/2 -translate-y-1/2 fixed top-1/2 left-1/2 max-h-[calc(100dvh-2rem)] w-[min(32rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl border border-line bg-card p-6 shadow-xl shadow-ink/10">
					<Dialog.Title className="font-semibold text-ink text-xl">
						Edit your harvest note
					</Dialog.Title>
					<Dialog.Description className="mt-1 text-bark text-sm leading-relaxed">
						Only what you change is sent.
					</Dialog.Description>
					<EditNoteForm note={note} onOpenChange={setIsOpen} />
				</Dialog.Popup>
			</Dialog.Portal>
		</Dialog.Root>
	);
}

interface EditNoteFormProps {
	note: EditableNote;
	/** The dialog's own setter, so the form can close it once the correction is saved. */
	onOpenChange: (open: boolean) => void;
}

function EditNoteForm({ note, onOpenChange }: EditNoteFormProps) {
	const [state, correct, isPending] = useActionState(correctHarvestNote, null);
	const {
		register,
		handleSubmit,
		setError,
		formState: { errors, dirtyFields, isDirty },
	} = useForm<HarvestNoteValues>({
		resolver: zodResolver(harvestNoteSchema),
		defaultValues: {
			body: note.body,
			seeds_sown: note.seeds_sown,
			seeds_germinated: note.seeds_germinated,
		},
	});

	useEffect(() => {
		if (state === null) {
			return;
		}

		if (state.ok) {
			onOpenChange(false);
			return;
		}

		let someFieldHasSentence = false;
		for (const [field, message] of Object.entries(state.fieldErrors ?? {})) {
			if (isHarvestNoteField(field)) {
				setError(field, { type: "server", message });
				someFieldHasSentence = true;
			}
		}

		if (!someFieldHasSentence) {
			setError("root.server", { type: "server", message: state.formError });
		}
	}, [state, setError, onOpenChange]);

	// The whole note passed the schema. What leaves is the part the member changed, and only
	// once: a correction already on its way is not sent again.
	function sendChanges(values: HarvestNoteValues) {
		if (isPending) {
			return;
		}

		const changes: Partial<HarvestNoteValues> = {};
		if (dirtyFields.body) changes.body = values.body;
		if (dirtyFields.seeds_sown) changes.seeds_sown = values.seeds_sown;
		if (dirtyFields.seeds_germinated)
			changes.seeds_germinated = values.seeds_germinated;
		startTransition(() => correct({ note_id: note.id, ...changes }));
	}

	return (
		<form
			onSubmit={handleSubmit(sendChanges)}
			className="mt-5 flex flex-col gap-4"
		>
			<Field.Root
				invalid={errors.body !== undefined}
				className="flex flex-col gap-1.5"
			>
				<Field.Label className={FIELD_LABEL_CLASSES}>What came up</Field.Label>
				<Field.Control
					render={<textarea rows={5} />}
					{...register("body")}
					className={cn(TEXT_BOX_CLASSES, "py-2")}
				/>
				<Field.Error
					match={errors.body !== undefined}
					className="text-clay text-xs"
				>
					{errors.body?.message}
				</Field.Error>
			</Field.Root>

			<div className="grid gap-4 sm:grid-cols-2">
				<Field.Root
					invalid={errors.seeds_sown !== undefined}
					className="flex flex-col gap-1.5"
				>
					<Field.Label className={FIELD_LABEL_CLASSES}>Seeds sown</Field.Label>
					<Field.Control
						type="number"
						inputMode="numeric"
						{...register("seeds_sown", { valueAsNumber: true })}
						className={TEXT_BOX_CLASSES}
					/>
					<Field.Error
						match={errors.seeds_sown !== undefined}
						className="text-clay text-xs"
					>
						{errors.seeds_sown?.message}
					</Field.Error>
				</Field.Root>

				<Field.Root
					invalid={errors.seeds_germinated !== undefined}
					className="flex flex-col gap-1.5"
				>
					<Field.Label className={FIELD_LABEL_CLASSES}>
						Seeds that came up
					</Field.Label>
					<Field.Control
						type="number"
						inputMode="numeric"
						{...register("seeds_germinated", { valueAsNumber: true })}
						className={TEXT_BOX_CLASSES}
					/>
					<Field.Error
						match={errors.seeds_germinated !== undefined}
						className="text-clay text-xs"
					>
						{errors.seeds_germinated?.message}
					</Field.Error>
				</Field.Root>
			</div>

			{errors.root?.server ? (
				<p
					role="alert"
					className="rounded-2xl border border-clay px-4 py-3 text-clay text-sm"
				>
					{errors.root.server.message}
				</p>
			) : null}

			<div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
				<Dialog.Close
					className={cn(
						"min-h-11 rounded-full border border-stone px-5 font-medium text-ink text-sm hover:bg-dew",
						FOCUS_RING_CLASSES,
					)}
				>
					Cancel
				</Dialog.Close>
				{/* Disabled until something changed, and while the correction is on its way. */}
				<button
					type="submit"
					disabled={!isDirty || isPending}
					className={cn(
						"min-h-11 rounded-full bg-moss px-5 font-medium text-card text-sm motion-safe:transition-colors hover:bg-moss-deep disabled:cursor-not-allowed disabled:bg-stone",
						FOCUS_RING_CLASSES,
					)}
				>
					{isPending ? "Saving" : "Save the correction"}
				</button>
			</div>
		</form>
	);
}
