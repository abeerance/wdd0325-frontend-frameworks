"use server";

import { refresh } from "next/cache";
import { apiWrite } from "../api/writes";
import { borrowSchema, returnSchema } from "../schemas";
import { commonRefusal, type ActionState } from "./action-state";

export async function borrowPacket(
	_previous: ActionState | null,
	values: unknown,
): Promise<ActionState> {
	const parsed = borrowSchema.safeParse(values);

	if (!parsed.success) {
		return { ok: false, formError: "That request did not make sense." };
	}

	const answer = await apiWrite("/api/borrowings", "POST", {
		variety_id: parsed.data.variety_id,
	});

	if (answer.status === 201) {
		refresh();
		return { ok: true, message: "Borrowed. Your packet is on My packets." };
	}

	if (answer.status === 409) {
		return {
			ok: false,
			formError: answer.body?.message ?? "That variety cannot be borrowed now.",
		};
	}

	return commonRefusal(answer);
}

export async function returnSeed(
	_previous: ActionState | null,
	values: unknown,
): Promise<ActionState> {
	const parsed = returnSchema.safeParse(values);

	if (!parsed.success) {
		return { ok: false, formError: "That request did not make sense." };
	}

	const answer = await apiWrite(
		`/api/borrowings/${parsed.data.borrowing_id}`,
		"PATCH",
		{
			borrowing_id: parsed.data.borrowing_id,
		},
	);

	if (answer.status === 200) {
		refresh();
		return {
			ok: true,
			message: "Returned. Thank you for bringing the seed back",
		};
	}

	if (answer.status === 403) {
		return {
			ok: false,
			formError: "That borrowing is not yours.",
		};
	}

	if (answer.status === 409) {
		return {
			ok: false,
			formError:
				answer.body?.message ?? "That packet has already been returned.",
		};
	}

	return commonRefusal(answer);
}
