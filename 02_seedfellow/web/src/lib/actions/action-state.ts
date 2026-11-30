// What every action answers with. A refusal always carries one sentence for the member.
// When the API named fields, it also carries one message per field, under the API's own

import type { ApiAnswer } from "../api/writes";

// field names, which are the form's names too.
export type ActionState =
  | { ok: true; message: string }
  | { ok: false; formError: string; fieldErrors?: Record<string, string> };

// The answers that mean the same thing whichever write was refused. An action handles
// what is particular to it first, then hands the rest here.
export function commonRefusal(answer: ApiAnswer): ActionState {
  if (answer.status === "unreachable") {
    return {
      ok: false,
      formError: "The library could not be reached. Try again in a moment.",
    };
  }

  if (answer.status === "signed out" || answer.status === 401) {
    return { ok: false, formError: "You are signed out. Sign in again." };
  }

  if (answer.status === 422) {
    // Laravel lists every rule a field broke. The first is the one to fix first.
    const fieldErrors: Record<string, string> = {};
    for (const [field, messages] of Object.entries(answer.body?.errors ?? {})) {
      fieldErrors[field] = messages[0];
    }

    return {
      ok: false,
      formError: answer.body?.message ?? "The library refused that.",
      fieldErrors,
    };
  }

  if (answer.status === 429) {
    return {
      ok: false,
      formError: "Too many requests at once. Wait a minute, then try again.",
    };
  }

  return {
    ok: false,
    formError: `Something went wrong. The library answered ${answer.status}.`,
  };
}
