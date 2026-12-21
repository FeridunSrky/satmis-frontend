import type { KeyboardEvent } from 'react';
import { BODY_PART_CONDITIONS, BODY_PARTS, type BodyPart } from '@/shared/api/enums';
import { cn } from '@/shared/lib/cn';
import {
  BODY_PART_CONDITION_LABELS,
  BODY_PART_CONDITION_STYLES,
  bodyPartLabel,
} from '../bodyParts';
import type { BodyPartConditions } from '../types';
import { BODY_PART_SHAPES, DIAGRAM_VIEW_BOX, WINDOW_PATHS } from './bodyPartShapes';

interface BodyPartsDiagramProps {
  value: BodyPartConditions;
  /** Form mode: every part becomes a keyboard-usable button. Without it the drawing is read-only. */
  onPartClick?: (part: BodyPart) => void;
  className?: string;
}

export function BodyPartsDiagram({ value, onPartClick, className }: BodyPartsDiagramProps) {
  return (
    <figure className={cn('flex flex-col items-center gap-4', className)}>
      <figcaption className="sr-only">Aracın üstten görünümü, ön taraf yukarıda</figcaption>
      <svg viewBox={DIAGRAM_VIEW_BOX} className="h-auto w-full max-w-56">
        {WINDOW_PATHS.map((path) => (
          <path key={path} d={path} className="fill-asphalt-line" aria-hidden="true" />
        ))}
        {BODY_PARTS.map((part) => (
          <PartShape key={part} part={part} value={value} onPartClick={onPartClick} />
        ))}
      </svg>
      <BodyPartsLegend />
    </figure>
  );
}

interface PartShapeProps {
  part: BodyPart;
  value: BodyPartConditions;
  onPartClick?: (part: BodyPart) => void;
}

function PartShape({ part, value, onPartClick }: PartShapeProps) {
  const condition = value[part];
  const style = BODY_PART_CONDITION_STYLES[condition];
  const shape = BODY_PART_SHAPES[part];
  const label = bodyPartLabel(part, condition);

  const handleKeyDown = (event: KeyboardEvent<SVGPathElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onPartClick?.(part);
    }
  };
  const interactiveProps = onPartClick
    ? {
        role: 'button',
        tabIndex: 0,
        onClick: () => onPartClick(part),
        onKeyDown: handleKeyDown,
      }
    : { role: 'img' };

  return (
    <g>
      <path
        d={shape.path}
        data-part={part}
        aria-label={label}
        className={cn(
          'stroke-paper stroke-2 transition-colors',
          style.fillClass,
          onPartClick && 'cursor-pointer hover:opacity-80',
        )}
        {...interactiveProps}
      >
        <title>{label}</title>
      </path>
      {style.letter && (
        <text
          x={shape.letterX}
          y={shape.letterY}
          textAnchor="middle"
          dominantBaseline="central"
          aria-hidden="true"
          className={cn('pointer-events-none text-sm font-bold', style.letterClass)}
        >
          {style.letter}
        </text>
      )}
    </g>
  );
}

function BodyPartsLegend() {
  return (
    <ul aria-label="Renk açıklaması" className="flex flex-wrap justify-center gap-x-4 gap-y-2">
      {BODY_PART_CONDITIONS.map((condition) => {
        const style = BODY_PART_CONDITION_STYLES[condition];
        return (
          <li key={condition} className="flex items-center gap-2 text-sm">
            <span
              aria-hidden="true"
              className={cn(
                'flex size-5 items-center justify-center rounded text-xs font-bold',
                style.swatchClass,
                style.swatchLetterClass,
              )}
            >
              {style.letter}
            </span>
            {BODY_PART_CONDITION_LABELS[condition]}
          </li>
        );
      })}
    </ul>
  );
}
