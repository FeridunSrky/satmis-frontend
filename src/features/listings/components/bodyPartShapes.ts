import type { BodyPart } from '@/shared/api/enums';

// Hand-drawn top view of a sedan in a 220 × 440 box. The front points up and the car's left
// side is on the drawing's left, as seen from above with the driver facing forward.
export const DIAGRAM_VIEW_BOX = '0 0 220 440';

interface PartShape {
  path: string;
  /** Where the condition letter is drawn. */
  letterX: number;
  letterY: number;
}

export const BODY_PART_SHAPES: Record<BodyPart, PartShape> = {
  FRONT_BUMPER: { path: 'M50 20 Q110 6 170 20 L182 40 L38 40 Z', letterX: 110, letterY: 30 },
  HOOD: { path: 'M58 44 L162 44 L156 128 L64 128 Z', letterX: 110, letterY: 86 },
  ROOF: { path: 'M78 172 L142 172 L142 290 L78 290 Z', letterX: 110, letterY: 231 },
  TRUNK_LID: { path: 'M70 328 L150 328 L156 392 L64 392 Z', letterX: 110, letterY: 360 },
  REAR_BUMPER: { path: 'M38 396 L182 396 L172 418 Q110 432 48 418 Z', letterX: 110, letterY: 409 },
  LEFT_FRONT_FENDER: {
    path: 'M34 44 L54 44 L60 128 L30 128 Q28 80 34 44 Z',
    letterX: 44,
    letterY: 86,
  },
  LEFT_FRONT_DOOR: { path: 'M30 134 L62 134 L70 214 L30 214 Z', letterX: 48, letterY: 174 },
  LEFT_REAR_DOOR: { path: 'M30 218 L70 218 L70 298 L30 298 Z', letterX: 50, letterY: 258 },
  LEFT_REAR_FENDER: {
    path: 'M30 302 L66 302 L60 392 L36 392 Q28 350 30 302 Z',
    letterX: 46,
    letterY: 346,
  },
  RIGHT_FRONT_FENDER: {
    path: 'M186 44 L166 44 L160 128 L190 128 Q192 80 186 44 Z',
    letterX: 176,
    letterY: 86,
  },
  RIGHT_FRONT_DOOR: { path: 'M190 134 L158 134 L150 214 L190 214 Z', letterX: 172, letterY: 174 },
  RIGHT_REAR_DOOR: { path: 'M190 218 L150 218 L150 298 L190 298 Z', letterX: 170, letterY: 258 },
  RIGHT_REAR_FENDER: {
    path: 'M190 302 L154 302 L160 392 L184 392 Q192 350 190 302 Z',
    letterX: 174,
    letterY: 346,
  },
};

/** Glass between the panels; drawn for the silhouette only, not a selectable part. */
export const WINDOW_PATHS = [
  'M66 134 L154 134 L144 166 L76 166 Z',
  'M78 296 L142 296 L150 322 L70 322 Z',
];
