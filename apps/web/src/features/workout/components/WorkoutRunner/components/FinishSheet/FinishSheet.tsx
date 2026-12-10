import { useId, useState } from 'react';

import { Button } from '@design/primitives/Button';
import { Chip } from '@design/primitives/Chip';
import { Sheet } from '@design/primitives/Sheet';
import { TextAreaField } from '@design/primitives/TextAreaField';
import { t, tOption } from '@shared/i18n/t';

import type { FinishDetails } from '../../../../model/activeWorkout.schema';

const RPE_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
const MOOD_VALUES = [1, 2, 3, 4, 5] as const;

interface FinishSheetProps {
  doneSets: number;
  onClose: () => void;
  onFinish: (details: FinishDetails) => void;
}

/** Wrap-up: how hard it felt and how the user feels, then save. Mount it only while open. */
export const FinishSheet = ({ doneSets, onClose, onFinish }: FinishSheetProps) => {
  const [rpe, setRpe] = useState<number | null>(null);
  const [mood, setMood] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const notesId = useId();

  return (
    <Sheet
      isOpen
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
      title={t('guided.finish.title')}
      description={t('guided.finish.description', { n: doneSets })}
    >
      <div className="flex flex-col gap-5">
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{t('workout.sessionRpe')}</legend>
          <div className="flex flex-wrap gap-2">
            {RPE_VALUES.map((value) => (
              <Chip
                key={value}
                isSelected={rpe === value}
                onToggle={(isSelected) => {
                  setRpe(isSelected ? value : null);
                }}
                className="min-w-11 justify-center px-0"
              >
                {value}
              </Chip>
            ))}
          </div>
          <p className="text-content-muted mt-1 text-xs">{t('workout.rpeHint')}</p>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{t('workout.mood')}</legend>
          <div className="flex flex-wrap gap-2">
            {MOOD_VALUES.map((value) => (
              <Chip
                key={value}
                isSelected={mood === value}
                onToggle={(isSelected) => {
                  setMood(isSelected ? value : null);
                }}
              >
                {tOption('mood', value)}
              </Chip>
            ))}
          </div>
        </fieldset>
        <TextAreaField
          id={notesId}
          label={t('workout.notes')}
          maxLength={1000}
          value={notes}
          onChange={(event) => {
            setNotes(event.target.value);
          }}
        />
        <Button
          size="lg"
          disabled={doneSets === 0}
          onClick={() => {
            onFinish({ rpe, mood, notes });
          }}
        >
          {t('guided.finish.save')}
        </Button>
        {doneSets === 0 && (
          <p className="text-content-muted text-sm">{t('guided.finish.nothingDone')}</p>
        )}
      </div>
    </Sheet>
  );
};
