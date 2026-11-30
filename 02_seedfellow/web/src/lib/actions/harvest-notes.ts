"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { type ActionState, commonRefusal } from "@/lib/actions/action-state";
import { apiWrite } from "@/lib/api/writes";
import { harvestNoteSchema } from "@/lib/schemas";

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
