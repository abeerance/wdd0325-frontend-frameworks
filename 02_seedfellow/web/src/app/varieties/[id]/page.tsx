import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShelfAction } from "@/components/borrowings/shelf-action";
import { Text } from "@/components/ui/text";
import { HarvestNotes } from "@/components/varieties/harvest-notes";
import { MoreLikeThis } from "@/components/varieties/more-like-this";
import { PhotoCredit } from "@/components/varieties/photo-credit";
import { VarietyNav } from "@/components/varieties/variety-nav";
import { VarietyPhoto } from "@/components/varieties/variety-photo";
import { brief, getVariety } from "@/lib/api/varieties";
import { formatMonths } from "@/lib/utils/months";

type VarietyParams = { params: Promise<{ id: string }> };

// The page itself does not wait. Reading `params` is a wait, and the variety comes from the
// API, which is another. A page that waits at its top cannot show even its frame until
// both are over. So the promise is handed down untouched, and the part that needs the
// address waits inside <Suspense> while the fallback shows.
export default function VarietyPage({ params }: VarietyParams) {
  return (
    <Suspense fallback={<Text variant="muted">Opening the variety.</Text>}>
      <VarietyDetails params={params} />
    </Suspense>
  );
}

async function VarietyDetails({ params }: VarietyParams) {
  const { id } = await params;
  const variety = await getVariety(id);

  if (!variety) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-12">
      <article className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <figure className="flex flex-col gap-1">
          <VarietyPhoto
            variety={variety}
            sizes="(min-width: 1152px) 536px, (min-width: 1024px) calc((100vw - 80px) / 2), (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)"
            preload
          />
          {variety.photo_credit ? (
            <PhotoCredit credit={variety.photo_credit} />
          ) : null}
        </figure>

        <div className="flex flex-col gap-4">
          <header className="flex flex-col gap-1">
            <p className="font-medium text-moss text-sm uppercase tracking-widest">
              {variety.kind}
            </p>
            <h1 className="font-semibold text-4xl text-ink sm:text-5xl">
              {variety.name}
            </h1>
            <Text variant="muted">{variety.species}</Text>
          </header>

          <Text className="max-w-prose">{variety.story}</Text>
          <Text>Sow in {formatMonths(variety.sowing_months)}.</Text>
          <div className="flex flex-col items-start gap-3">
            <ShelfAction variety={brief(variety)} />
          </div>
        </div>
      </article>

      <HarvestNotes id={id} />
      <MoreLikeThis variety={variety} />
      <VarietyNav variety={variety} />
    </div>
  );
}
