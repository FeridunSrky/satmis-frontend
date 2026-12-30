import cabrio from '@/assets/body-types/cabrio.webp';
import coupe from '@/assets/body-types/coupe.webp';
import hatchback from '@/assets/body-types/hatchback.webp';
import mpv from '@/assets/body-types/mpv.webp';
import pickup from '@/assets/body-types/pickup.webp';
import sedan from '@/assets/body-types/sedan.webp';
import stationWagon from '@/assets/body-types/station-wagon.webp';
import suv from '@/assets/body-types/suv.webp';
import type { BodyType } from '@/shared/api/enums';

export const BODY_TYPE_PHOTOS: Record<BodyType, string> = {
  SEDAN: sedan,
  HATCHBACK: hatchback,
  SUV: suv,
  STATION_WAGON: stationWagon,
  COUPE: coupe,
  CABRIO: cabrio,
  PICKUP: pickup,
  MPV: mpv,
};
