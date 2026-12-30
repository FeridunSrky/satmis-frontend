import audiA3 from '@/assets/cars/audi-a3.webp';
import bmw3 from '@/assets/cars/bmw-3.webp';
import mercedesC from '@/assets/cars/mercedes-c.webp';
import porsche911 from '@/assets/cars/porsche-911.webp';
import renaultCaptur from '@/assets/cars/renault-captur.webp';
import teslaModel3 from '@/assets/cars/tesla-model-3.webp';
import toyotaCorolla from '@/assets/cars/toyota-corolla.webp';
import toyotaSupra from '@/assets/cars/toyota-supra.webp';

/** Every convoy photo is this wide; wheel positions below are pixels in that photo. */
export const PHOTO_WIDTH = 560;

export interface ConvoyWheel {
  x: number;
  y: number;
  radius: number;
}

export interface ConvoyCar {
  id: string;
  photo: string;
  photoHeight: number;
  /** Real length, so a Captur stays shorter than a Model 3 on the road. */
  lengthInMetres: number;
  wheels: readonly [ConvoyWheel, ConvoyWheel];
}

export const CONVOY_CARS: readonly ConvoyCar[] = [
  {
    id: 'tesla-model-3',
    photo: teslaModel3,
    photoHeight: 179,
    lengthInMetres: 4.72,
    wheels: [
      { x: 96.5, y: 132.5, radius: 33 },
      { x: 457.5, y: 136.5, radius: 33 },
    ],
  },
  {
    id: 'toyota-corolla',
    photo: toyotaCorolla,
    photoHeight: 186,
    lengthInMetres: 4.37,
    wheels: [
      { x: 92.5, y: 145.5, radius: 32 },
      { x: 427.5, y: 146.5, radius: 32 },
    ],
  },
  {
    id: 'bmw-3',
    photo: bmw3,
    photoHeight: 174,
    lengthInMetres: 4.63,
    wheels: [
      { x: 118.7, y: 134.5, radius: 33 },
      { x: 468.5, y: 133.5, radius: 33 },
    ],
  },
  {
    id: 'toyota-supra',
    photo: toyotaSupra,
    photoHeight: 177,
    lengthInMetres: 4.38,
    wheels: [
      { x: 115.5, y: 131.5, radius: 35 },
      { x: 452.5, y: 131.5, radius: 35 },
    ],
  },
  {
    id: 'mercedes-c',
    photo: mercedesC,
    photoHeight: 181,
    lengthInMetres: 4.69,
    wheels: [
      { x: 96, y: 139.5, radius: 32 },
      { x: 471.5, y: 135.5, radius: 32 },
    ],
  },
  {
    id: 'renault-captur',
    photo: renaultCaptur,
    photoHeight: 221,
    lengthInMetres: 4.12,
    wheels: [
      { x: 83, y: 176, radius: 33 },
      { x: 449.5, y: 172.5, radius: 32 },
    ],
  },
  {
    id: 'porsche-911',
    photo: porsche911,
    photoHeight: 163,
    lengthInMetres: 4.55,
    wheels: [
      { x: 123.5, y: 116.5, radius: 35 },
      { x: 428, y: 118, radius: 33 },
    ],
  },
  {
    id: 'audi-a3',
    photo: audiA3,
    photoHeight: 200,
    lengthInMetres: 4.31,
    wheels: [
      { x: 118.7, y: 161, radius: 33 },
      { x: 460.5, y: 161.5, radius: 33 },
    ],
  },
];
