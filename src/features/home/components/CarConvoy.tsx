import { useState, type CSSProperties } from 'react';
import { CONVOY_CARS, PHOTO_WIDTH, type ConvoyCar, type ConvoyWheel } from '../convoyCars';

// In the convoy 1em is one metre, so sizes, gaps and speed all scale with a single font size
const GAP_IN_METRES = 3.2;
const SPEED_IN_METRES_PER_SECOND = 2.4;
const TYRE_CIRCUMFERENCE_IN_METRES = 2.07;

const convoyLength = CONVOY_CARS.reduce(
  (total, car) => total + car.lengthInMetres + GAP_IN_METRES,
  0,
);

const convoyStyle = {
  '--convoy-duration': `${convoyLength / SPEED_IN_METRES_PER_SECOND}s`,
  // Wheels turn exactly as fast as the car moves, otherwise they look like they are skidding
  '--wheel-duration': `${TYRE_CIRCUMFERENCE_IN_METRES / SPEED_IN_METRES_PER_SECOND}s`,
} as CSSProperties;

/** Cars driving along the hero's road, one after another in an endless loop. */
export function CarConvoy() {
  const [isPaused, setIsPaused] = useState(false);

  return (
    <div className="relative" style={convoyStyle}>
      <div
        aria-hidden="true"
        data-paused={isPaused}
        className="convoy relative overflow-hidden pt-4 pb-14 text-[clamp(2.3rem,4.3vw,4.6rem)]"
      >
        <span className="absolute inset-x-0 bottom-0 h-[5.25rem] border-t border-white/10 bg-linear-to-b from-black/35 to-black/15" />
        <span className="lane-dashes absolute inset-x-0 bottom-6 h-1" />
        {/* The second copy enters exactly where the first one ends, which hides the loop */}
        <div className="convoy-track relative flex w-max">
          <ConvoyGroup />
          <ConvoyGroup />
        </div>
      </div>
      {/* Movement that lasts over five seconds needs a way to stop it (WCAG 2.2.2) */}
      <button
        type="button"
        onClick={() => setIsPaused((paused) => !paused)}
        aria-label={isPaused ? 'Araç geçişini başlat' : 'Araç geçişini durdur'}
        className="press absolute right-4 bottom-2.5 grid size-9 place-items-center rounded-full bg-asphalt-raised text-white/80 hover:bg-asphalt-line hover:text-white motion-reduce:hidden"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className="size-4">
          <path d={isPaused ? 'M5 3v10l8-5z' : 'M4 3h3v10H4zM9 3h3v10H9z'} />
        </svg>
      </button>
    </div>
  );
}

function ConvoyGroup() {
  return (
    <div className="flex shrink-0 items-end">
      {CONVOY_CARS.map((car) => (
        <ConvoyCarPhoto key={car.id} car={car} />
      ))}
    </div>
  );
}

function ConvoyCarPhoto({ car }: { car: ConvoyCar }) {
  return (
    <div
      className="relative shrink-0"
      style={{ width: `${car.lengthInMetres}em`, marginRight: `${GAP_IN_METRES}em` }}
    >
      <span className="car-shadow absolute inset-x-[2%] -bottom-[0.14em] h-[0.34em]" />
      <img
        src={car.photo}
        alt=""
        width={PHOTO_WIDTH}
        height={car.photoHeight}
        decoding="async"
        className="relative w-full"
      />
      {car.wheels.map((wheel) => (
        <span key={wheel.x} className="convoy-wheel" style={wheelStyle(car, wheel)} />
      ))}
    </div>
  );
}

/** Cuts the rim out of the car's own photo and lays it over itself, so it can turn alone. */
function wheelStyle(car: ConvoyCar, { x, y, radius }: ConvoyWheel): CSSProperties {
  const toEm = (pixels: number) => `${(pixels / PHOTO_WIDTH) * car.lengthInMetres}em`;
  return {
    left: toEm(x - radius),
    top: toEm(y - radius),
    width: toEm(radius * 2),
    height: toEm(radius * 2),
    backgroundImage: `url("${car.photo}")`,
    backgroundSize: `${car.lengthInMetres}em auto`,
    backgroundPosition: `${toEm(radius - x)} ${toEm(radius - y)}`,
  };
}
