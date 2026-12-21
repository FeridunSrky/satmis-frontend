import {
  BODY_PART_CONDITION_LABELS,
  BODY_PART_LABELS,
  nonOriginalBodyParts,
  summarizeBodyParts,
} from '../bodyParts';
import type { BodyPartConditions } from '../types';
import { BodyPartsDiagram } from './BodyPartsDiagram';

export function BodyPartsReport({ bodyParts }: { bodyParts: BodyPartConditions | null }) {
  return (
    <section aria-labelledby="body-parts-title" className="min-w-0 lg:col-start-1">
      <h2 id="body-parts-title" className="mb-3 font-display text-2xl font-bold">
        Boya / Değişen
      </h2>
      {bodyParts ? (
        <div className="grid gap-6 rounded-xl border border-line bg-paper p-5 sm:grid-cols-2">
          <BodyPartsDiagram value={bodyParts} />
          <div>
            <p className="font-semibold">{summarizeBodyParts(bodyParts)}</p>
            <ul className="mt-3 flex flex-col gap-1.5">
              {nonOriginalBodyParts(bodyParts).map((part) => (
                <li key={part} className="flex justify-between gap-4 text-sm">
                  <span>{BODY_PART_LABELS[part]}</span>
                  <span className="font-semibold">
                    {BODY_PART_CONDITION_LABELS[bodyParts[part]]}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <p className="text-muted">Satıcı boya / değişen bilgisi girmedi.</p>
      )}
    </section>
  );
}
