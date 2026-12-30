import audiA3 from '@/assets/cars/audi-a3.webp';
import bmw3 from '@/assets/cars/bmw-3.webp';
import mercedesC from '@/assets/cars/mercedes-c.webp';
import porsche911 from '@/assets/cars/porsche-911.webp';
import renaultCaptur from '@/assets/cars/renault-captur.webp';
import teslaModel3 from '@/assets/cars/tesla-model-3.webp';
import toyotaCorolla from '@/assets/cars/toyota-corolla.webp';
import toyotaSupra from '@/assets/cars/toyota-supra.webp';

export interface ConvoyCar {
  photo: string;
  /** Real length, so a Captur stays shorter than a Model 3 on the road. */
  lengthInMetres: number;
  /** Free road in front of the car; uneven on purpose, as drivers never keep one distance. */
  gapInMetres: number;
}

export const CONVOY_CARS: readonly ConvoyCar[] = [
  { photo: teslaModel3, lengthInMetres: 4.72, gapInMetres: 6.5 },
  { photo: toyotaCorolla, lengthInMetres: 4.37, gapInMetres: 8.5 },
  { photo: bmw3, lengthInMetres: 4.63, gapInMetres: 5.5 },
  { photo: toyotaSupra, lengthInMetres: 4.38, gapInMetres: 7.5 },
  { photo: mercedesC, lengthInMetres: 4.69, gapInMetres: 6 },
  { photo: renaultCaptur, lengthInMetres: 4.12, gapInMetres: 9 },
  { photo: porsche911, lengthInMetres: 4.55, gapInMetres: 5.5 },
  { photo: audiA3, lengthInMetres: 4.31, gapInMetres: 7 },
];
