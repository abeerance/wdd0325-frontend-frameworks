import Image from "next/image";
import { harvestPhotoUrl } from "@/lib/api/varieties";

interface HarvestPhotoProps {
	note: { id: number; photo_version: string | null };
	alt: string;
	/** How wide the slot is at each screen width, as the page lays it out. */
	sizes: string;
}

// A harvest note's photograph in a 4:3 slot, cropped to fill it, or nothing when the note
// has none. The slot is sized before the photo arrives, so nothing moves when it loads.
export function HarvestPhoto({ note, alt, sizes }: HarvestPhotoProps) {
	const src = harvestPhotoUrl(note);

	if (src === null) {
		return null;
	}

	return (
		<div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl bg-dew">
			<Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
		</div>
	);
}
