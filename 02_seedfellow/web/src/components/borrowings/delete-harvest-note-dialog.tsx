"use client";

import { Dialog } from "@base-ui/react/dialog";
import { startTransition, useActionState, useState } from "react";
import { deleteHarvestNote } from "@/lib/actions/harvest-notes";
import { cn } from "@/lib/utils/cn";

interface DeleteHarvestNoteDialogProps {
	noteId: number;
}

const FOCUS_RING_CLASSES =
	"focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-2";

// Deleting cannot be undone, so it asks first. Clicking outside does not count as an answer.
export function DeleteHarvestNoteDialog({
	noteId,
}: DeleteHarvestNoteDialogProps) {
	const [isOpen, setIsOpen] = useState(false);
	const [state, remove, isPending] = useActionState(deleteHarvestNote, null);

	// A delete on its way keeps the dialog open, so its answer is seen: the note goes, or the
	// refusal shows here.
	function changeOpen(open: boolean) {
		if (open || !isPending) {
			setIsOpen(open);
		}
	}

	return (
		<Dialog.Root
			open={isOpen}
			onOpenChange={changeOpen}
			disablePointerDismissal
		>
			<Dialog.Trigger
				className={cn(
					"min-h-11 rounded-full border border-clay px-5 font-medium text-clay text-sm motion-safe:transition-colors hover:bg-clay hover:text-card",
					FOCUS_RING_CLASSES,
				)}
			>
				Delete the note
			</Dialog.Trigger>

			<Dialog.Portal>
				<Dialog.Backdrop className="fixed inset-0 bg-ink/40 backdrop-blur-[2px] motion-safe:transition-opacity data-closed:opacity-0 data-starting-style:opacity-0" />

				<Dialog.Popup
					role="alertdialog"
					className="-translate-x-1/2 -translate-y-1/2 fixed top-1/2 left-1/2 w-[min(26rem,calc(100vw-2rem))] rounded-3xl border border-line bg-card p-6 shadow-xl shadow-ink/10"
				>
					<Dialog.Title className="font-semibold text-ink text-xl">
						Delete this harvest note?
					</Dialog.Title>
					<Dialog.Description className="mt-1 text-bark text-sm leading-relaxed">
						The note and its photograph go. The borrowing stays on your record.
					</Dialog.Description>

					{state !== null && !state.ok ? (
						<p role="alert" className="mt-4 text-clay text-sm">
							{state.formError}
						</p>
					) : null}

					<div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
						<Dialog.Close
							disabled={isPending}
							className={cn(
								"min-h-11 rounded-full border border-stone px-5 font-medium text-ink text-sm hover:bg-dew disabled:cursor-wait disabled:text-bark",
								FOCUS_RING_CLASSES,
							)}
						>
							Keep it
						</Dialog.Close>
						<button
							type="button"
							disabled={isPending}
							onClick={() => startTransition(() => remove({ note_id: noteId }))}
							className={cn(
								"min-h-11 rounded-full bg-clay px-5 font-medium text-card text-sm disabled:cursor-wait disabled:bg-stone",
								FOCUS_RING_CLASSES,
							)}
						>
							{isPending ? "Deleting" : "Delete"}
						</button>
					</div>
				</Dialog.Popup>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
