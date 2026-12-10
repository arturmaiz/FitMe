import { useState } from 'react';

import { getExercise, regionsLoadedBy, type BodyRegion } from '@hayde/domain';

import { Skeleton } from '@design/feedback/Skeleton';
import { Icon } from '@design/icons/Icon';
import { Button } from '@design/primitives/Button';
import { Chip } from '@design/primitives/Chip';
import { Sheet } from '@design/primitives/Sheet';
import { formatRegions } from '@shared/i18n/formatRegions';
import { t, tOption } from '@shared/i18n/t';

import { usePainSubstitutes } from './usePainSubstitutes';

interface PainSwapSheetProps {
  exerciseId: string;
  onClose: () => void;
  onSwap: (substituteId: string) => void;
  onNoteOnly: () => void;
  onSkip: () => void;
}

/**
 * "This hurts": the user marks where, and gets safe swaps from the safety engine (never from the
 * AI). They can also just note the pain, or skip the exercise. Mount it only while open.
 */
export const PainSwapSheet = ({
  exerciseId,
  onClose,
  onSwap,
  onNoteOnly,
  onSkip,
}: PainSwapSheetProps) => {
  const exercise = getExercise(exerciseId);
  const loaded = exercise ? regionsLoadedBy(exercise) : [];
  // Nothing preselected: the user says where it hurts, so the swaps spare exactly that.
  const [regions, setRegions] = useState<BodyRegion[]>([]);
  const needsRegion = loaded.length > 0 && regions.length === 0;
  const { substitutes, isPending } = usePainSubstitutes(exercise, regions);

  return (
    <Sheet
      isOpen
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
      title={t('guided.pain.title')}
      description={t('guided.pain.description')}
    >
      <div className="flex flex-col gap-5">
        {loaded.length > 0 && (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">{t('guided.pain.where')}</legend>
            <div className="flex flex-wrap gap-2">
              {loaded.map((region) => (
                <Chip
                  key={region}
                  isSelected={regions.includes(region)}
                  onToggle={(isSelected) => {
                    setRegions((current) =>
                      isSelected ? [...current, region] : current.filter((r) => r !== region),
                    );
                  }}
                >
                  {tOption('body_region', region)}
                </Chip>
              ))}
            </div>
          </fieldset>
        )}

        <section aria-labelledby="pain-options" className="flex flex-col gap-2">
          <h3 id="pain-options" className="text-sm font-medium">
            {t('guided.pain.options')}
          </h3>
          {needsRegion && (
            <p className="text-content-secondary text-sm">{t('guided.pain.pickRegion')}</p>
          )}
          {!needsRegion && isPending && <Skeleton className="h-16 w-full rounded-xl" />}
          {!needsRegion && !isPending && substitutes.length === 0 && (
            <p className="text-content-secondary text-sm">{t('guided.pain.none')}</p>
          )}
          {!needsRegion &&
            !isPending &&
            substitutes.map(({ exercise: option, protects }) => (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  onSwap(option.id);
                }}
                className="bg-surface-2 hover:bg-surface-3 flex min-h-11 items-center justify-between gap-3 rounded-xl p-3 text-left transition-colors"
              >
                <span className="flex flex-col gap-0.5">
                  <span className="font-medium">{option.name}</span>
                  {protects.length > 0 && (
                    <span className="text-success flex items-center gap-1 text-xs">
                      <Icon name="shield" size={14} />
                      {t('guided.pain.protects', {
                        regions: formatRegions(protects),
                      })}
                    </span>
                  )}
                </span>
                <Icon name="chevronRight" size={16} />
              </button>
            ))}
        </section>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={onNoteOnly}>
            {t('guided.pain.noteOnly')}
          </Button>
          <Button variant="ghost" onClick={onSkip}>
            {t('guided.pain.skip')}
          </Button>
        </div>
        <p className="text-content-muted text-xs">{t('guided.pain.disclaimer')}</p>
      </div>
    </Sheet>
  );
};
