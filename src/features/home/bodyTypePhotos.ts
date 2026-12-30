import audiA3 from '@/assets/cars/audi-a3.webp';
import bmw3 from '@/assets/cars/bmw-3.webp';
import fordCMax from '@/assets/cars/ford-c-max.webp';
import mercedesEEstate from '@/assets/cars/mercedes-e-estate.webp';
import mercedesSCabrio from '@/assets/cars/mercedes-s-cabrio.webp';
import nissanNavara from '@/assets/cars/nissan-navara.webp';
import porsche911 from '@/assets/cars/porsche-911.webp';
import renaultCaptur from '@/assets/cars/renault-captur.webp';
import type { BodyType } from '@/shared/api/enums';

export const BODY_TYPE_PHOTOS: Record<BodyType, string> = {
  SEDAN: bmw3,
  HATCHBACK: audiA3,
  SUV: renaultCaptur,
  STATION_WAGON: mercedesEEstate,
  COUPE: porsche911,
  CABRIO: mercedesSCabrio,
  PICKUP: nissanNavara,
  MPV: fordCMax,
};
