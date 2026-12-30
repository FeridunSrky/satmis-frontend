import { useState, type CSSProperties } from 'react';
import { NightCar, NightRoad } from '@/shared/components/NightRoad';
import { CONVOY_CARS } from '../convoyCars';

const SPEED_IN_METRES_PER_SECOND = 4.5;

const convoyLength = CONVOY_CARS.reduce(
  (total, car) => total + car.lengthInMetres + car.gapInMetres,
  0,
);

const trackStyle = {
  '--convoy-duration': `${convoyLength / SPEED_IN_METRES_PER_SECOND}s`,
} as CSSProperties;

/** The hero's backdrop: cars driving along the night road, one after another in a loop. */
export function CarConvoy() {
  const [isPaused, setIsPaused] = useState(false);

  return (
    <>
      <NightRoad>
        <div
          data-paused={isPaused}
          className="convoy-track absolute inset-y-0 left-0 flex w-max"
          style={trackStyle}
        >
          {/* The second copy enters exactly where the first one ends, which hides the loop */}
          <ConvoyGroup />
          <ConvoyGroup />
        </div>
      </NightRoad>
      {/* Movement that lasts over five seconds needs a way to stop it (WCAG 2.2.2) */}
      <button
        type="button"
        onClick={() => setIsPaused((paused) => !paused)}
        aria-label={isPaused ? 'Araç geçişini başlat' : 'Araç geçişini durdur'}
        className="press absolute right-4 bottom-3 z-10 grid size-9 place-items-center rounded-full bg-black/50 text-white/80 hover:bg-black/70 hover:text-white motion-reduce:hidden"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className="size-4">
          <path d={isPaused ? 'M5 3v10l8-5z' : 'M4 3h3v10H4zM9 3h3v10H9z'} />
        </svg>
      </button>
    </>
  );
}

function ConvoyGroup() {
  return CONVOY_CARS.map((car) => (
    <div
      key={car.photo}
      className="relative shrink-0"
      style={{ width: `${car.lengthInMetres + car.gapInMetres}em` }}
    >
      <NightCar photo={car.photo} lengthInMetres={car.lengthInMetres} className="left-0" />
    </div>
  ));
}
