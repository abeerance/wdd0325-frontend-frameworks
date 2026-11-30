"use client";

import { startTransition, useActionState } from "react";
import { returnSeed } from "@/lib/actions/borrowings";

interface ReturnButtonProps {
  borrowingId: number;
}

// Says a packet has been grown out and its seed is coming back. The id is only a claim:
// the API decides whether the borrowing it names belongs to whoever is signed in.
export function ReturnButton({ borrowingId }: ReturnButtonProps) {
  const [state, giveBack, isPending] = useActionState(returnSeed, null);

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        disabled={isPending}
        onClick={() =>
          startTransition(() => giveBack({ borrowing_id: borrowingId }))
        }
        className="min-h-11 rounded-full border border-stone px-5 font-medium text-ink text-sm motion-safe:transition-colors hover:bg-dew focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-2 disabled:cursor-wait disabled:text-bark"
      >
        {isPending ? "Returning" : "Return seed"}
      </button>
      {state === null || state.ok ? null : (
        <p role="alert" className="text-clay text-sm">
          {state.formError}
        </p>
      )}
    </div>
  );
}
