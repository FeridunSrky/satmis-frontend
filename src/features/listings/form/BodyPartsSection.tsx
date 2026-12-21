import { useId } from 'react';
import { useController, useFormContext } from 'react-hook-form';
import { BODY_PARTS, type BodyPart, type BodyPartCondition } from '@/shared/api/enums';
import { SelectField } from '@/shared/components/SelectField';
import { toOptions } from '@/shared/config/vehicleLabels';
import {
  allOriginalBodyParts,
  BODY_PART_CONDITION_LABELS,
  BODY_PART_LABELS,
  nextBodyPartCondition,
} from '../bodyParts';
import { BodyPartsDiagram } from '../components/BodyPartsDiagram';
import type { BodyPartConditions } from '../types';
import { FormSection } from './FormSection';
import type { ListingFormInput } from './listingFormSchema';

const CONDITION_OPTIONS = toOptions(BODY_PART_CONDITION_LABELS);

export function BodyPartsSection() {
  const { control } = useFormContext<ListingFormInput>();
  const { field, fieldState } = useController({ control, name: 'vehicle.bodyParts' });
  const choiceName = useId();
  const errorId = useId();
  const bodyParts = field.value;
  const error = fieldState.error?.message;

  const setPart = (part: BodyPart, condition: BodyPartCondition) => {
    if (bodyParts) {
      field.onChange({ ...bodyParts, [part]: condition });
    }
  };

  return (
    <FormSection
      title="Boya / değişen"
      description="İsteğe bağlı. Şemada bir parçaya tıkladıkça durumu sırayla değişir."
    >
      <fieldset
        aria-describedby={error ? errorId : undefined}
        className="flex flex-col gap-2 sm:col-span-2"
      >
        <legend className="mb-1 text-sm font-semibold text-ink">Parça durumları</legend>
        <ChoiceRadio
          name={choiceName}
          label="Belirtmek istemiyorum"
          checked={bodyParts === null}
          onSelect={() => field.onChange(null)}
          inputRef={field.ref}
        />
        <ChoiceRadio
          name={choiceName}
          label="Parça durumlarını gir"
          checked={bodyParts !== null}
          onSelect={() => field.onChange(bodyParts ?? allOriginalBodyParts())}
        />
        {error && (
          <p id={errorId} className="text-sm font-medium text-danger">
            {error}
          </p>
        )}
      </fieldset>
      {bodyParts && (
        <>
          <BodyPartsDiagram
            value={bodyParts}
            onPartClick={(part) => setPart(part, nextBodyPartCondition(bodyParts[part]))}
          />
          <PartSelects value={bodyParts} onChange={setPart} />
        </>
      )}
    </FormSection>
  );
}

interface ChoiceRadioProps {
  name: string;
  label: string;
  checked: boolean;
  onSelect: () => void;
  inputRef?: (element: HTMLInputElement | null) => void;
}

function ChoiceRadio({ name, label, checked, onSelect, inputRef }: ChoiceRadioProps) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-base">
      <input
        ref={inputRef}
        type="radio"
        name={name}
        checked={checked}
        onChange={onSelect}
        className="size-4 accent-brand-600"
      />
      {label}
    </label>
  );
}

interface PartSelectsProps {
  value: BodyPartConditions;
  onChange: (part: BodyPart, condition: BodyPartCondition) => void;
}

// The same state as the drawing, for anyone who prefers a plain list or a screen reader
function PartSelects({ value, onChange }: PartSelectsProps) {
  return (
    <div className="grid content-start gap-3 sm:grid-cols-2">
      {BODY_PARTS.map((part) => (
        <SelectField
          key={part}
          label={BODY_PART_LABELS[part]}
          options={CONDITION_OPTIONS}
          value={value[part]}
          onChange={(event) => onChange(part, event.target.value as BodyPartCondition)}
        />
      ))}
    </div>
  );
}
