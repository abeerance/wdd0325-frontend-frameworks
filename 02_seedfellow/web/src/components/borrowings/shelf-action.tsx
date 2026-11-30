"use client";

import { Dialog } from "@base-ui/react/dialog";
import { startTransition, useActionState, useState } from "react";
import { BorrowDialog } from "@/components/borrowings/borrow-dialog";
import { Text } from "@/components/ui/text";
import { PacketLine } from "@/components/varieties/packet-line";
import { borrowPacket } from "@/lib/actions/borrowings";
import type { VarietyBrief } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

interface ShelfActionProps {
  variety: VarietyBrief;
}

const STATUS_BADGE_CLASSES =
  "rounded-full border px-3 py-1 font-medium text-xs";
const FOCUS_RING_CLASSES =
  "focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-2";

// The one thing a member can do with a variety, on its card and on its own page. A variety
// with packets on the shelf gets its count and the borrow button. One nobody can borrow gets
// a badge saying why, and no button at all: a button that can never be pressed is only noise.
//
// The server decides which, from its own count, except while the dialog is open. A borrow
// renders the page again, and the last packet going would swap the button for the badge
// with the dialog still on screen. So the dialog stays, with the button under it, until the
// member closes it. Only then does the badge take the button's place.
export function ShelfAction({ variety }: ShelfActionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [state, borrow, isPending] = useActionState(borrowPacket, null);
  const canBorrow = !variety.retired && variety.packets_available > 0;

  // A borrow on its way keeps the dialog open, so its answer is seen in it.
  function changeOpen(open: boolean) {
    if (open || !isPending) {
      setIsOpen(open);
    }
  }

  return (
    <Dialog.Root open={isOpen} onOpenChange={changeOpen}>
      {canBorrow || isOpen ? (
        <>
          <PacketLine variety={variety} />
          {/* Above a card's stretched link, where there is one, so a tap on the button opens the dialog. */}
          <div className="relative z-10">
            <Dialog.Trigger
              className={cn(
                "min-h-11 rounded-full bg-moss px-5 font-medium text-card text-sm motion-safe:transition-colors hover:bg-moss-deep",
                FOCUS_RING_CLASSES,
              )}
            >
              Borrow a packet
            </Dialog.Trigger>
          </div>
        </>
      ) : (
        // Retired is checked first, because a retired variety has no packets either.
        <div>
          {variety.retired ? (
            <Text
              className={cn(
                STATUS_BADGE_CLASSES,
                "border-clay bg-card text-clay",
              )}
            >
              Retired
            </Text>
          ) : (
            <Text
              className={cn(
                STATUS_BADGE_CLASSES,
                "border-line bg-dew text-bark",
              )}
            >
              None on the shelf
            </Text>
          )}
        </div>
      )}

      <BorrowDialog
        variety={variety}
        state={state}
        isPending={isPending}
        onBorrow={() =>
          startTransition(() => borrow({ variety_id: variety.id }))
        }
      />
    </Dialog.Root>
  );
}
