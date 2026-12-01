"use client";

import { useEffect, useRef, useState } from "react";
import { Text } from "@/components/ui/text";

interface PhotoPreviewProps {
	file: File;
}

const WHOLE_NUMBER_FORMATTER = new Intl.NumberFormat("en-GB", {
	maximumFractionDigits: 0,
});

// A file's size the way a person says it: "97 bytes", "312 KB", "1 MB".
function sizeInWords(bytes: number): string {
	if (bytes < 1024) {
		return `${WHOLE_NUMBER_FORMATTER.format(bytes)} bytes`;
	}

	if (bytes < 1024 * 1024) {
		return `${WHOLE_NUMBER_FORMATTER.format(bytes / 1024)} KB`;
	}

	return `${WHOLE_NUMBER_FORMATTER.format(bytes / (1024 * 1024))} MB`;
}

// The photo a member has chosen, shown before anything is sent, in the same 4:3 slot as a
// note's photo. The browser can show a file it holds through an address it makes up for
// it. That address keeps the file in memory until it is let go, so the effect makes one
// for each file and its cleanup lets it go: when another file is chosen, and when the
// preview leaves the page.
export function PhotoPreview({ file }: PhotoPreviewProps) {
	const image = useRef<HTMLImageElement>(null);
	// The file the browser could not draw, if any. A file can pass the schema's type check
	// and still not be a picture, because its type comes from its name.
	const [unreadable, setUnreadable] = useState<File | null>(null);

	useEffect(() => {
		const element = image.current;

		if (element === null) {
			return;
		}

		const address = URL.createObjectURL(file);
		element.src = address;

		return () => URL.revokeObjectURL(address);
	}, [file]);

	return (
		<figure className="flex flex-col gap-1.5">
			<div className="aspect-4/3 w-full overflow-hidden rounded-2xl bg-dew">
				{unreadable === file ? (
					<div className="flex size-full items-center justify-center p-6">
						<Text className="max-w-xs text-center text-bark">
							This file cannot be shown as a picture. It may not be a photo.
						</Text>
					</div>
				) : (
					// biome-ignore lint/performance/noImgElement: a file in the browser, never sent to the server
					<img
						ref={image}
						alt="Your selected file, not uploaded yet"
						onError={() => setUnreadable(file)}
						className="size-full object-cover"
					/>
				)}
			</div>
			<figcaption className="text-bark text-sm">
				{/* A file name has no spaces to wrap at, so it may break anywhere. */}
				<span className="break-all">{file.name}</span>, {sizeInWords(file.size)}
				. Not uploaded yet.
			</figcaption>
		</figure>
	);
}
