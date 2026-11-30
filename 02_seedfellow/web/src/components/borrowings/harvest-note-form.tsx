"use client";

import { Field } from "@base-ui/react/field";
import { zodResolver } from "@hookform/resolvers/zod";
import { startTransition, useActionState } from "react";
import { useForm } from "react-hook-form";
import { writeHarvestNote } from "@/lib/actions/harvest-notes";
import { type HarvestNoteValues, harvestNoteSchema } from "@/lib/schemas";
import { cn } from "@/lib/utils/cn";

interface HarvestNoteFormProps {
  borrowingId: number;
}

const FOCUS_RING_CLASSES =
  "focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-2";
const FIELD_LABEL_CLASSES =
  "font-medium text-bark text-xs uppercase tracking-wider";
const TEXT_BOX_CLASSES = cn(
  "min-h-11 rounded-2xl border border-stone bg-card px-3 text-ink data-invalid:border-clay",
  FOCUS_RING_CLASSES,
);

// What came up from one packet. The same schema checks it here, while the member types,
// and again in the action, where it decides.
export function HarvestNoteForm({ borrowingId }: HarvestNoteFormProps) {
  const [state, saveNote, isPending] = useActionState(writeHarvestNote, null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<HarvestNoteValues>({ resolver: zodResolver(harvestNoteSchema) });

  return (
    <form
      onSubmit={handleSubmit((note) =>
        startTransition(() => saveNote({ borrowing_id: borrowingId, ...note })),
      )}
      className="mt-3 flex flex-col gap-4"
    >
      <Field.Root
        invalid={errors.body !== undefined}
        className="flex flex-col gap-1.5"
      >
        <Field.Label className={FIELD_LABEL_CLASSES}>What came up</Field.Label>
        <Field.Control
          render={<textarea rows={4} />}
          {...register("body")}
          className={cn(TEXT_BOX_CLASSES, "py-2")}
        />
        <Field.Error
          match={errors.body !== undefined}
          className="text-clay text-xs"
        >
          {errors.body?.message}
        </Field.Error>
      </Field.Root>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field.Root
          invalid={errors.seeds_sown !== undefined}
          className="flex flex-col gap-1.5"
        >
          <Field.Label className={FIELD_LABEL_CLASSES}>Seeds sown</Field.Label>
          <Field.Control
            type="number"
            inputMode="numeric"
            {...register("seeds_sown", { valueAsNumber: true })}
            className={TEXT_BOX_CLASSES}
          />
          <Field.Error
            match={errors.seeds_sown !== undefined}
            className="text-clay text-xs"
          >
            {errors.seeds_sown?.message}
          </Field.Error>
        </Field.Root>

        <Field.Root
          invalid={errors.seeds_germinated !== undefined}
          className="flex flex-col gap-1.5"
        >
          <Field.Label className={FIELD_LABEL_CLASSES}>
            Seeds that came up
          </Field.Label>
          <Field.Control
            type="number"
            inputMode="numeric"
            {...register("seeds_germinated", { valueAsNumber: true })}
            className={TEXT_BOX_CLASSES}
          />
          <Field.Error
            match={errors.seeds_germinated !== undefined}
            className="text-clay text-xs"
          >
            {errors.seeds_germinated?.message}
          </Field.Error>
        </Field.Root>
      </div>

      {state !== null && !state.ok ? (
        <p
          role="alert"
          className="rounded-2xl border border-clay px-4 py-3 text-clay text-sm"
        >
          {state.formError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className={cn(
          "min-h-11 self-start rounded-full bg-moss px-5 font-medium text-card text-sm motion-safe:transition-colors hover:bg-moss-deep disabled:cursor-wait disabled:bg-stone",
          FOCUS_RING_CLASSES,
        )}
      >
        {isPending ? "Saving" : "Save the note"}
      </button>

      {state?.ok ? (
        <output className="text-ink text-sm">{state.message}</output>
      ) : null}
    </form>
  );
}
