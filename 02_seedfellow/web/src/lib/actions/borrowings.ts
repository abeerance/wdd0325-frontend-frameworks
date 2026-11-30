"use server";

import { refresh } from "next/cache";
import { type ActionState, commonRefusal } from "@/lib/actions/action-state";
import { apiWrite } from "@/lib/api/writes";
import { borrowSchema, returnSchema } from "@/lib/schemas";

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
    return { ok: true, message: "Borrowed." };
  }

  // No packets left, or the variety was retired: the API's sentence says which.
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

  // No body: the address names the borrowing, and the session names the member.
  const answer = await apiWrite(
    `/api/borrowings/${parsed.data.borrowing_id}`,
    "PATCH",
  );

  if (answer.status === 200) {
    refresh();
    return { ok: true, message: "Returned. Thank you for bringing seed back." };
  }

  if (answer.status === 403) {
    return { ok: false, formError: "That borrowing is not yours." };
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
