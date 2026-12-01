"use client";

import { Field } from "@base-ui/react/field";
import { zodResolver } from "@hookform/resolvers/zod";
import { startTransition, useActionState, useEffect, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { PhotoPreview } from "@/components/borrowings/photo-preview";
import { attachHarvestPhoto } from "@/lib/actions/harvest-notes";
import { type HarvestPhotoValues, harvestPhotoSchema } from "@/lib/schemas";
import { cn } from "@/lib/utils/cn";

interface HarvestPhotoFormProps {
	noteId: number;
	hasPhoto: boolean;
}

const FOCUS_RING_CLASSES =
	"focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-2";
const FIELD_LABEL_CLASSES =
	"font-medium text-bark text-xs uppercase tracking-wider";

// A photograph for one harvest note. The file is checked here before a byte is sent, and
// again in the action before it goes on to the API.
export function HarvestPhotoForm({ noteId, hasPhoto }: HarvestPhotoFormProps) {
	const [state, attach, isPending] = useActionState(attachHarvestPhoto, null);
	const form = useRef<HTMLFormElement>(null);
	const {
		control,
		handleSubmit,
		resetField,
		setError,
		formState: { errors },
	} = useForm<HarvestPhotoValues>({
		resolver: zodResolver(harvestPhotoSchema),
		// Checked the moment a file is chosen, not only on Upload, so a file the schema
		// refuses shows its sentence instead of a preview.
		mode: "onChange",
	});

	useEffect(() => {
		if (state === null) {
			return;
		}

		// Uploaded: the photo is on the note now, so the choice is emptied twice over. The
		// form element's own reset clears the file input, and `resetField` clears React Hook
		// Form's copy of the file, which takes the preview away.
		if (state.ok) {
			form.current?.reset();
			resetField("photo");
			return;
		}

		if (state.fieldErrors?.photo !== undefined) {
			setError("photo", { type: "server", message: state.fieldErrors.photo });
		} else {
			setError("root.server", { type: "server", message: state.formError });
		}
	}, [state, resetField, setError]);

	// Empties the choice twice over, as the success path above does: the form element's
	// reset clears the file input, and `resetField` clears React Hook Form's copy of the
	// file, which takes the preview and any error with it.
	function clearChosenPhoto() {
		form.current?.reset();
		resetField("photo");
	}

	return (
		<form
			ref={form}
			onSubmit={handleSubmit(({ photo }) =>
				startTransition(() => attach({ note_id: noteId, photo })),
			)}
			className="flex flex-col gap-3"
		>
			{/* A file input's value cannot be set by code, only chosen by a person, so the form
          cannot register it like the others. The Controller reads the file out of the
          change event and keeps the one File, which is what the schema checks. */}
			<Controller
				name="photo"
				control={control}
				render={({
					field: { name, ref, value, onBlur, onChange },
					fieldState: { error },
				}) => (
					<>
						<Field.Root
							invalid={error !== undefined}
							className="flex flex-col gap-1.5"
						>
							<Field.Label className={FIELD_LABEL_CLASSES}>
								{hasPhoto ? "Replace the photo" : "Add a photo"}
							</Field.Label>
							<Field.Control
								type="file"
								accept="image/jpeg,image/png"
								name={name}
								ref={ref}
								onBlur={onBlur}
								onChange={(event) => onChange(event.currentTarget.files?.[0])}
								className={cn(
									"min-h-11 w-full rounded-2xl border border-stone bg-card px-3 py-2 text-ink text-sm file:mr-3 file:rounded-full file:border-0 file:bg-dew file:px-3 file:py-1 file:font-medium file:text-ink data-invalid:border-clay",
									FOCUS_RING_CLASSES,
								)}
							/>
							<Field.Description className="text-bark text-xs">
								A JPEG or a PNG, 1 MB at most.
							</Field.Description>
							<Field.Error
								match={error !== undefined}
								className="text-clay text-xs"
							>
								{error?.message}
							</Field.Error>
						</Field.Root>
						{value instanceof File ? (
							<>
								{error === undefined ? <PhotoPreview file={value} /> : null}
								<button
									type="button"
									disabled={isPending}
									onClick={clearChosenPhoto}
									className={cn(
										"min-h-11 self-start rounded-full border border-stone px-5 font-medium text-ink text-sm motion-safe:transition-colors hover:bg-dew disabled:cursor-wait disabled:text-bark",
										FOCUS_RING_CLASSES,
									)}
								>
									Clear the choice
								</button>
							</>
						) : null}
					</>
				)}
			/>

			{errors.root?.server ? (
				<p
					role="alert"
					className="rounded-2xl border border-clay px-4 py-3 text-clay text-sm"
				>
					{errors.root.server.message}
				</p>
			) : null}

			<button
				type="submit"
				disabled={isPending}
				className={cn(
					"min-h-11 self-start rounded-full border border-stone px-5 font-medium text-ink text-sm motion-safe:transition-colors hover:bg-dew disabled:cursor-wait disabled:text-bark",
					FOCUS_RING_CLASSES,
				)}
			>
				{isPending ? "Uploading" : "Upload the photo"}
			</button>

			{state?.ok && errors.photo === undefined ? (
				<output className="text-ink text-sm">{state.message}</output>
			) : null}
		</form>
	);
}
