import type { ReactNode } from 'react';
import bosphorusRoad from '@/assets/cars/bosphorus-road.webp';
import { cn } from '@/shared/lib/cn';

// Pixels of the artwork: the car itself, and the room around it for light, shadow and reflection
const CAR_WIDTH = 560;
const CAR_LEFT = 70;
const CAR_BOTTOM = 84;
const CANVAS_WIDTH = 960;

/**
 * A night road along the Bosphorus, filling the bottom of a positioned parent. Everything is
 * measured in em with 1em = one metre; the parent sets that scale as `--metre`, at least
 * 1/26 of its width so the photo reaches both edges.
 */
export function NightRoad({ children }: { children?: ReactNode }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden text-[length:var(--metre)] select-none"
    >
      <div
        className="absolute inset-x-0 bottom-0 h-[11.96em] bg-size-[auto_100%] bg-position-[22%_100%]"
        style={{ backgroundImage: `url("${bosphorusRoad}")` }}
      />
      {/* Blends the sky into the section and keeps the text on top of it readable */}
      <div className="absolute inset-x-0 bottom-[5em] h-[7em] bg-linear-to-b from-asphalt via-asphalt/45 to-transparent" />
      {children}
    </div>
  );
}

interface NightCarProps {
  photo: string;
  lengthInMetres: number;
  className?: string;
}

/** One car standing on the lane of `NightRoad`; the caller sets its horizontal place. */
export function NightCar({ photo, lengthInMetres, className }: NightCarProps) {
  const toEm = (pixels: number) => `${(pixels / CAR_WIDTH) * lengthInMetres}em`;
  return (
    <img
      src={photo}
      alt=""
      decoding="async"
      className={cn('absolute bottom-[1.52em] h-auto max-w-none', className)}
      style={{
        width: toEm(CANVAS_WIDTH),
        marginLeft: `-${toEm(CAR_LEFT)}`,
        marginBottom: `-${toEm(CAR_BOTTOM)}`,
      }}
    />
  );
}
