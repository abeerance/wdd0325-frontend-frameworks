import { DeleteHarvestNoteDialog } from "@/components/borrowings/delete-harvest-note-dialog";
import { EditHarvestNoteDialog } from "@/components/borrowings/edit-harvest-note-dialog";
import { Text } from "@/components/ui/text";
import type { Borrowing } from "@/lib/types";

interface MyHarvestNoteProps {
	note: NonNullable<Borrowing["harvest_note"]>;
}

// The member's own note about a packet they grew, with what they can do to it.
export function MyHarvestNote({ note }: MyHarvestNoteProps) {
	return (
		<div className="mt-3 flex flex-col gap-3">
			<Text>{note.body}</Text>
			<Text variant="muted">
				{note.seeds_germinated} of {note.seeds_sown} seeds came up.
			</Text>
			<div className="flex flex-wrap gap-2">
				<EditHarvestNoteDialog note={note} />
				<DeleteHarvestNoteDialog noteId={note.id} />
			</div>
		</div>
	);
}
