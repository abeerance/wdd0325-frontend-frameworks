import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { HarvestPhoto } from "@/components/varieties/harvest-photo";
import { getVariety } from "@/lib/api/varieties";

interface HarvestNotesProps {
	id: string;
}

const PERCENT_FORMATTER = new Intl.NumberFormat("en-GB", { style: "percent" });
const LONG_DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
	dateStyle: "long",
	timeZone: "UTC",
});

// What members reported after growing a variety. It asks for the variety itself instead of
// being handed the notes: the page asks for the same address in the same render, and the
// API is asked once.
export async function HarvestNotes({ id }: HarvestNotesProps) {
	const variety = await getVariety(id);

	if (variety === null) {
		return null;
	}

	const rate = variety.germination_rate;
	const notes = variety.harvest_notes;

	return (
		<section className="flex flex-col gap-3">
			<h2 className="font-semibold text-2xl text-ink">Harvest notes</h2>

			{rate === null ? null : (
				<Text>
					{PERCENT_FORMATTER.format(rate)} of the seed members sowed came up.
				</Text>
			)}

			{notes.length === 0 ? (
				<Text variant="muted">
					No harvest notes yet. Borrow a packet and write what grew.
				</Text>
			) : (
				<ul className="flex flex-col gap-4">
					{notes.map((note) => (
						<li key={note.id}>
							<Card as="article" className="flex flex-col gap-2">
								<HarvestPhoto
									sizes="(min-width: 1152px) 1070px, (min-width: 640px) calc(100vw - 82px), calc(100vw - 66px)"
									note={note}
									alt={`${note.grown_by}'s harvest of ${variety.name}`}
								/>
								<Text>{note.body}</Text>
								<Text className="font-medium">
									{note.seeds_germinated} of {note.seeds_sown} seeds came up.
								</Text>
								<Text variant="muted">
									{note.grown_by},{" "}
									{LONG_DATE_FORMATTER.format(new Date(note.written_on))}
								</Text>
							</Card>
						</li>
					))}
				</ul>
			)}
		</section>
	);
}
