import { DeleteHarvestNoteDialog } from "@/components/borrowings/delete-harvest-note-dialog";
import { EditHarvestNoteDialog } from "@/components/borrowings/edit-harvest-note-dialog";
import { HarvestPhotoForm } from "@/components/borrowings/harvest-photo-form";
import { Text } from "@/components/ui/text";
import { HarvestPhoto } from "@/components/varieties/harvest-photo";
import type { Borrowing } from "@/lib/types";

interface MyHarvestNoteProps {
	varietyName: string;
	note: NonNullable<Borrowing["harvest_note"]>;
}

// The member's own note about a packet they grew, with what they can do to it.
export function MyHarvestNote({ note, varietyName }: MyHarvestNoteProps) {
	return (
		<div className="mt-3 flex flex-col gap-3">
			<HarvestPhoto
				sizes="(min-width: 1152px) 498px, (min-width: 1024px) calc((100vw - 156px) / 2), (min-width: 640px) calc(100vw - 82px), calc(100vw - 66px)"
				note={note}
				alt={`Your harvest of ${varietyName}`}
			/>
			<Text>{note.body}</Text>
			<Text variant="muted">
				{note.seeds_germinated} of {note.seeds_sown} seeds came up.
			</Text>
			<div className="flex flex-wrap gap-2">
				<EditHarvestNoteDialog note={note} />
				<DeleteHarvestNoteDialog noteId={note.id} />
			</div>
			<HarvestPhotoForm noteId={note.id} hasPhoto={note.has_photo} />
		</div>
	);
}
