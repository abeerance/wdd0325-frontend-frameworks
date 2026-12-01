"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { type ActionState, commonRefusal } from "@/lib/actions/action-state";
import { apiWrite } from "@/lib/api/writes";
import {
	harvestNoteSchema,
	harvestNoteUpdateSchema,
	harvestPhotoSchema,
} from "@/lib/schemas";

// The note, and which borrowing it is about. Not exported: a 'use server' file exports
// async functions and nothing else.
const writeSchema = harvestNoteSchema.extend({
	borrowing_id: z.number().int().positive(),
});

export async function writeHarvestNote(
	_previous: ActionState | null,
	values: unknown,
): Promise<ActionState> {
	const parsed = writeSchema.safeParse(values);

	if (!parsed.success) {
		return { ok: false, formError: "That request did not make sense." };
	}

	const { borrowing_id, ...note } = parsed.data;
	const answer = await apiWrite(
		`/api/borrowings/${borrowing_id}/harvest-note`,
		"POST",
		note,
	);

	if (answer.status === 201) {
		refresh();
		return { ok: true, message: "Thank you. Your harvest note is saved." };
	}

	if (answer.status === 403) {
		return { ok: false, formError: "That borrowing is not yours." };
	}

	// Not returned yet, or a note already written: the API's sentence says which.
	if (answer.status === 409) {
		return {
			ok: false,
			formError:
				answer.body?.message ?? "That borrowing cannot take a note now.",
		};
	}

	return commonRefusal(answer);
}

// Which note a change is about. The API decides whether it is this member's.
const noteIdSchema = z.object({
	note_id: z.number().int().positive(),
});

const correctionSchema = harvestNoteUpdateSchema.extend(noteIdSchema.shape);

export async function correctHarvestNote(
	_previous: ActionState | null,
	values: unknown,
): Promise<ActionState> {
	const parsed = correctionSchema.safeParse(values);

	if (!parsed.success) {
		return { ok: false, formError: "That request did not make sense." };
	}

	// Only the fields that changed. The API leaves every field it is not sent as it was.
	const { note_id, ...changes } = parsed.data;

	const answer = await apiWrite(
		`/api/harvest-notes/${note_id}`,
		"PATCH",
		changes,
	);

	if (answer.status === 200) {
		refresh();
		return { ok: true, message: "Corrected." };
	}

	if (answer.status === 403) {
		return { ok: false, formError: "That note is not yours." };
	}

	if (answer.status === 404) {
		return { ok: false, formError: "That note has been deleted." };
	}

	return commonRefusal(answer);
}

export async function deleteHarvestNote(
	_previous: ActionState | null,
	values: unknown,
): Promise<ActionState> {
	const parsed = noteIdSchema.safeParse(values);

	if (!parsed.success) {
		return { ok: false, formError: "That request did not make sense." };
	}

	const answer = await apiWrite(
		`/api/harvest-notes/${parsed.data.note_id}`,
		"DELETE",
	);

	if (answer.status === 204) {
		refresh();
		return { ok: true, message: "Deleted." };
	}

	if (answer.status === 403) {
		return { ok: false, formError: "That note is not yours." };
	}

	if (answer.status === 404) {
		return { ok: false, formError: "That note has already been deleted." };
	}

	return commonRefusal(answer);
}

const photoSchema = harvestPhotoSchema.extend(noteIdSchema.shape);

export async function attachHarvestPhoto(
	_previous: ActionState | null,
	values: unknown,
): Promise<ActionState> {
	const parsed = photoSchema.safeParse(values);

	if (!parsed.success) {
		// The browser checks the same rules, so only a request it did not send lands here. The
		// sentence names the field it is about, the way the API's own refusals do.
		const [issue] = parsed.error.issues;
		return {
			ok: false,
			formError: issue.message,
			fieldErrors: { [String(issue.path[0])]: issue.message },
		};
	}

	// A fresh body holding the one checked file. Whatever else the request carried stays here.
	const form = new FormData();
	form.set("photo", parsed.data.photo);

	const answer = await apiWrite(
		`/api/harvest-notes/${parsed.data.note_id}/photo`,
		"POST",
		form,
	);

	if (answer.status === 201) {
		refresh();
		return { ok: true, message: "Photo added." };
	}

	if (answer.status === 403) {
		return { ok: false, formError: "That note is not yours." };
	}

	if (answer.status === 404) {
		return { ok: false, formError: "That note has been deleted." };
	}

	return commonRefusal(answer);
}
