import { AnimatePresence } from 'motion/react';
import { useEffect, useState } from 'react';

import { t } from '@shared/i18n/t';

import { MannequinLoader } from '../../loaders/MannequinLoader';
import { PlanGenerationLoader, type GenerationStage } from '../../loaders/PlanGenerationLoader';
import { SplashLoader } from '../../loaders/SplashLoader';
import { Button } from '../../primitives/Button';
import { ShowcaseRow, ShowcaseSection } from './ShowcaseSection';

const STAGE_MS = 1400;
const SPLASH_MS = 2400;

export const LoadersSection = () => {
  const stages: GenerationStage[] = [
    {
      id: 'profile',
      label: t('showcase.stageProfile'),
      narrative: t('showcase.stageProfileNarrative'),
    },
    {
      id: 'safety',
      label: t('showcase.stageSafety'),
      narrative: t('showcase.stageSafetyNarrative'),
    },
    {
      id: 'design',
      label: t('showcase.stageDesign'),
      narrative: t('showcase.stageDesignNarrative'),
    },
    {
      id: 'validate',
      label: t('showcase.stageValidate'),
      narrative: t('showcase.stageValidateNarrative'),
    },
  ];
  const [stageIndex, setStageIndex] = useState(0);
  const [isSplashShown, setIsSplashShown] = useState(false);
  const isComplete = stageIndex >= stages.length;

  useEffect(() => {
    if (isComplete) return;
    const timer = window.setTimeout(() => {
      setStageIndex((value) => value + 1);
    }, STAGE_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [stageIndex, isComplete]);

  useEffect(() => {
    if (!isSplashShown) return;
    const timer = window.setTimeout(() => {
      setIsSplashShown(false);
    }, SPLASH_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [isSplashShown]);

  return (
    <ShowcaseSection id="loaders" title={t('showcase.loaders')}>
      <ShowcaseRow label={t('showcase.planGeneration')}>
        <div className="flex w-full flex-col gap-4 rounded-xl bg-surface-1 p-6">
          <PlanGenerationLoader
            stages={stages}
            currentStageId={stages[stageIndex]?.id ?? null}
            isComplete={isComplete}
          />
          <Button
            variant="ghost"
            size="sm"
            className="self-start"
            onClick={() => {
              setStageIndex(0);
            }}
          >
            {t('showcase.replay')}
          </Button>
        </div>
      </ShowcaseRow>
      <ShowcaseRow label={t('showcase.mannequinAndSplash')}>
        <div className="rounded-xl bg-surface-1 p-4">
          <MannequinLoader />
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            setIsSplashShown(true);
          }}
        >
          {t('showcase.showSplash')}
        </Button>
        <AnimatePresence>{isSplashShown && <SplashLoader />}</AnimatePresence>
      </ShowcaseRow>
    </ShowcaseSection>
  );
};
