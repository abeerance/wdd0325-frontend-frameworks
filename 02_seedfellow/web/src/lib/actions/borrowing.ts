"use server";

import { refresh } from "next/cache";
import { apiWrite } from "../api/writes";
import { borrowSchema } from "../schemas";
import { commonRefusal, type ActionState } from "./action-state";

export async function borrowPacket(
	_previous: ActionState | null,
	values: unknown,
): Promise<ActionState> {
	const parsed = borrowSchema.safeParse(values);

	if (!parsed.success) {
		return { ok: false, formError: "That request did not make sense." };
	}

	const answer = await apiWrite("/api/borrowings", "POST", parsed.data);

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
