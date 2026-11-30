"use client";

import { Dialog } from "@base-ui/react/dialog";
import type { ActionState } from "@/lib/actions/action-state";
import type { VarietyBrief } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

interface BorrowDialogProps {
  variety: VarietyBrief;
  /** The borrow's last answer, or `null` before the first. */
  state: ActionState | null;
  /** Whether a borrow is on its way. */
  isPending: boolean;
  /** Sends the borrow. */
  onBorrow: () => void;
}

const FOCUS_RING_CLASSES =
  "focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-2";

// The dialog itself. It sits inside the `Dialog.Root` that `ShelfAction` owns, beside the
// button that opens it, and shows the borrow that `ShelfAction` sends.
export function BorrowDialog({
  variety,
  state,
  isPending,
  onBorrow,
}: BorrowDialogProps) {
  const isRefused =
    isPending || variety.retired || variety.packets_available === 0;

  return (
    <Dialog.Portal>
      <Dialog.Backdrop className="fixed inset-0 bg-ink/40 backdrop-blur-[2px] motion-safe:transition-opacity data-closed:opacity-0 data-starting-style:opacity-0" />

      <Dialog.Popup className="-translate-x-1/2 -translate-y-1/2 fixed top-1/2 left-1/2 w-[min(26rem,calc(100vw-2rem))] rounded-3xl border border-line bg-card p-6 shadow-xl shadow-ink/10">
        <Dialog.Title className="font-semibold text-ink text-xl">
          Borrow one packet of {variety.name}
        </Dialog.Title>
        <Dialog.Description className="mt-1 text-bark text-sm leading-relaxed">
          One packet. Bring seed back at the end of the season.
        </Dialog.Description>

        {state === null ? null : (
          <p
            role={state.ok ? "status" : "alert"}
            className={cn("mt-4 text-sm", state.ok ? "text-ink" : "text-clay")}
          >
            {state.ok ? state.message : state.formError}
          </p>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {/* While the borrow is on its way, `ShelfAction` keeps the dialog open, so Close says so. */}
          <Dialog.Close
            disabled={isPending}
            className={cn(
              "min-h-11 rounded-full border border-stone px-5 font-medium text-ink text-sm hover:bg-dew disabled:cursor-wait disabled:text-bark",
              FOCUS_RING_CLASSES,
            )}
          >
            Close
          </Dialog.Close>
          <button
            type="button"
            disabled={isRefused}
            onClick={onBorrow}
            className={cn(
              "min-h-11 rounded-full bg-moss px-5 font-medium text-card text-sm hover:bg-moss-deep disabled:cursor-not-allowed disabled:bg-stone",
              FOCUS_RING_CLASSES,
            )}
          >
            {isPending ? "Borrowing" : "Borrow"}
          </button>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  );
}
