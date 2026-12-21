import { BODY_PARTS } from '@/shared/api/enums';
import type { BodyPart, BodyPartCondition } from '@/shared/api/enums';
import type { BodyPartConditions } from './types';

export const BODY_PART_LABELS: Record<BodyPart, string> = {
  FRONT_BUMPER: 'Ön tampon',
  HOOD: 'Motor kaputu',
  ROOF: 'Tavan',
  TRUNK_LID: 'Bagaj kapağı',
  REAR_BUMPER: 'Arka tampon',
  LEFT_FRONT_FENDER: 'Sol ön çamurluk',
  LEFT_FRONT_DOOR: 'Sol ön kapı',
  LEFT_REAR_DOOR: 'Sol arka kapı',
  LEFT_REAR_FENDER: 'Sol arka çamurluk',
  RIGHT_FRONT_FENDER: 'Sağ ön çamurluk',
  RIGHT_FRONT_DOOR: 'Sağ ön kapı',
  RIGHT_REAR_DOOR: 'Sağ arka kapı',
  RIGHT_REAR_FENDER: 'Sağ arka çamurluk',
};

export const BODY_PART_CONDITION_LABELS: Record<BodyPartCondition, string> = {
  ORIGINAL: 'Orijinal',
  LOCALLY_PAINTED: 'Lokal boyalı',
  PAINTED: 'Boyalı',
  REPLACED: 'Değişmiş',
};

interface ConditionStyle {
  /** SVG fill of the part. */
  fillClass: string;
  /** Colour of the letter drawn on the part, readable on its fill. */
  letterClass: string;
  /** Legend swatch and the letter on it. */
  swatchClass: string;
  swatchLetterClass: string;
  /** Shown on the part next to the colour, so the state does not depend on colour alone. */
  letter: string;
}

export const BODY_PART_CONDITION_STYLES: Record<BodyPartCondition, ConditionStyle> = {
  ORIGINAL: {
    fillClass: 'fill-line',
    letterClass: 'fill-ink',
    swatchClass: 'bg-line',
    swatchLetterClass: 'text-ink',
    letter: '',
  },
  LOCALLY_PAINTED: {
    fillClass: 'fill-lane',
    letterClass: 'fill-ink',
    swatchClass: 'bg-lane',
    swatchLetterClass: 'text-ink',
    letter: 'L',
  },
  PAINTED: {
    fillClass: 'fill-brand-500',
    letterClass: 'fill-paper',
    swatchClass: 'bg-brand-500',
    swatchLetterClass: 'text-paper',
    letter: 'B',
  },
  REPLACED: {
    fillClass: 'fill-danger',
    letterClass: 'fill-paper',
    swatchClass: 'bg-danger',
    swatchLetterClass: 'text-paper',
    letter: 'D',
  },
};

// Summary order: the states a buyer asks about first
const SUMMARY_ORDER: ReadonlyArray<[BodyPartCondition, string]> = [
  ['PAINTED', 'boyalı'],
  ['LOCALLY_PAINTED', 'lokal boyalı'],
  ['REPLACED', 'değişen'],
];

export function allOriginalBodyParts(): BodyPartConditions {
  return Object.fromEntries(BODY_PARTS.map((part) => [part, 'ORIGINAL'])) as BodyPartConditions;
}

const NEXT_CONDITION: Record<BodyPartCondition, BodyPartCondition> = {
  ORIGINAL: 'LOCALLY_PAINTED',
  LOCALLY_PAINTED: 'PAINTED',
  PAINTED: 'REPLACED',
  REPLACED: 'ORIGINAL',
};

/** Original → locally painted → painted → replaced → original. */
export function nextBodyPartCondition(condition: BodyPartCondition): BodyPartCondition {
  return NEXT_CONDITION[condition];
}

export function bodyPartLabel(part: BodyPart, condition: BodyPartCondition): string {
  return `${BODY_PART_LABELS[part]}: ${BODY_PART_CONDITION_LABELS[condition]}`;
}

/** "2 boyalı, 1 lokal boyalı, 1 değişen", or "Tüm parçalar orijinal". */
export function summarizeBodyParts(bodyParts: BodyPartConditions): string {
  const conditions = BODY_PARTS.map((part) => bodyParts[part]);
  const counts = SUMMARY_ORDER.flatMap(([condition, label]) => {
    const count = conditions.filter((value) => value === condition).length;
    return count > 0 ? [`${count} ${label}`] : [];
  });
  return counts.length > 0 ? counts.join(', ') : 'Tüm parçalar orijinal';
}

export function nonOriginalBodyParts(bodyParts: BodyPartConditions): BodyPart[] {
  return BODY_PARTS.filter((part) => bodyParts[part] !== 'ORIGINAL');
}
