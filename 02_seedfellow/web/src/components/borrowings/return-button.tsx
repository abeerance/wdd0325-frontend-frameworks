"use client";

import { returnSeed } from "@/lib/actions/borrowings";
import { cn } from "@/lib/utils/cn";
import { startTransition, useActionState } from "react";

interface ReturnButtonProps {
	borrowingId: number;
}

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
			{state === null ? null : (
				<p
					role={state.ok ? "status" : "alert"}
					className={cn("text-sm", state.ok ? "text-ink" : "text-clay")}
				>
					{state.ok ? state.message : state.formError}
				</p>
			)}
		</div>
	);
}
