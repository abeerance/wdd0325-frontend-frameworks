"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { type ActionState, commonRefusal } from "@/lib/actions/action-state";
import { forgetToken, keepToken } from "@/lib/api/session";
import { joinSchema, loginSchema } from "@/lib/schemas";
import { type ApiAnswer, apiWrite, apiWriteAsVisitor } from "../api/writes";

// "use server" at the top makes every exported function here a Server Action. It runs only on the server,
// so the API address and the token cookie never reach the browser.

// What the API answers a registration and a login with. The member comes too, and is not
// kept: the next page asks for it with the token.
const tokenAnswerSchema = z.object({
  token: z.string(),
  expires_at: z.string(),
});

// Keeps the token the API issued and moves on. `redirect` ends the action, and the page it
// lands on is rendered with the token already in place.
async function signedIn(answer: ApiAnswer): Promise<never> {
  // parse throws if the answer has no token. That is a fault in the API, not something to show a member.
  const { token, expires_at } = tokenAnswerSchema.parse(answer.body);
  await keepToken(token, expires_at);
  redirect("/borrowings");
}

// The Server Action behind the join form, which useActionState calls.
// `_previous` is the last result, which this action does not need.
// `values` is `unknown` because anything can be sent to a Server Action, so it is checked again here.
export async function joinLibrary(
  _previous: ActionState | null,
  values: unknown,
): Promise<ActionState> {
  // The same schema the form used in the browser. Someone can skip the browser, never this check.
  const parsed = joinSchema.safeParse(values);

  if (!parsed.success) {
    return { ok: false, formError: "That request did not make sense." };
  }

  const answer = await apiWriteAsVisitor("/api/register", parsed.data);

  // 201 Created: the member exists. Keep the token and redirect.
  if (answer.status === 201) {
    return signedIn(answer);
  }

  return commonRefusal(answer);
}

// The Server Action behind the sign-in form. Same shape as joinLibrary.
export async function signIn(
  _previous: ActionState | null,
  values: unknown,
): Promise<ActionState> {
  // The same schema the form used in the browser. Someone can skip the browser, never this check.
  const parsed = loginSchema.safeParse(values);

  if (!parsed.success) {
    return { ok: false, formError: "That request did not make sense." };
  }

  const answer = await apiWriteAsVisitor("/api/login", parsed.data);

  // 200 OK: the email and password matched. Keep the token and redirect.
  if (answer.status === 200) {
    return signedIn(answer);
  }

  return commonRefusal(answer);
}

// Ends the member's token at the API, then forgets the cookie. `redirect` ends the action.
// SignOutButton's form calls this. The cookie is httpOnly, so only the server can clear it.
export async function signOut(): Promise<void> {
  await apiWrite("/api/logout", "POST");
  await forgetToken();
  redirect("/");
}
