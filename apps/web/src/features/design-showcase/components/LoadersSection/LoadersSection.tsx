import { AnimatePresence } from 'motion/react';
import { useEffect, useState } from 'react';

import { MannequinLoader } from '@design/loaders/MannequinLoader';
import { type GenerationStage, PlanGenerationLoader } from '@design/loaders/PlanGenerationLoader';
import { SplashLoader } from '@design/loaders/SplashLoader';
import { Button } from '@design/primitives/Button';
import { Card } from '@design/primitives/Card';
import { t } from '@shared/i18n/t';

import { ShowcaseSection } from '../ShowcaseSection';

const STAGES: readonly GenerationStage[] = [
  { id: 'profile', label: t('showcase.loaders.stageProfile') },
  { id: 'safety', label: t('showcase.loaders.stageSafety') },
  { id: 'draft', label: t('showcase.loaders.stageDraft') },
  { id: 'validate', label: t('showcase.loaders.stageValidate') },
];

export const LoadersSection = () => {
  const [stageIndex, setStageIndex] = useState(0);
  const [isSplashVisible, setIsSplashVisible] = useState(false);

  // The real loader follows backend job stages; here a timer stands in for them.
  useEffect(() => {
    const timer = window.setInterval(() => {
      setStageIndex((index) => (index + 1) % (STAGES.length + 1));
    }, 1400);
    return () => {
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!isSplashVisible) return;
    const timer = window.setTimeout(() => {
      setIsSplashVisible(false);
    }, 2600);
    return () => {
      window.clearTimeout(timer);
    };
  }, [isSplashVisible]);

  return (
    <ShowcaseSection
      id="loaders"
      title={t('showcase.loaders.title')}
      description={t('showcase.loaders.description')}
    >
      <Card className="grid items-center gap-8 sm:grid-cols-[1fr_auto]">
        <PlanGenerationLoader
          title={t('showcase.loaders.planTitle')}
          stages={STAGES}
          currentStageId={STAGES[stageIndex]?.id ?? 'done'}
        />
        <div className="flex flex-col items-center gap-4">
          <MannequinLoader label={t('common.loading')} />
          <Button
            variant="secondary"
            onClick={() => {
              setIsSplashVisible(true);
            }}
          >
            {t('showcase.loaders.splash')}
          </Button>
        </div>
      </Card>
      <AnimatePresence>
        {isSplashVisible && <SplashLoader label={t('common.loading')} />}
      </AnimatePresence>
    </ShowcaseSection>
  );
};
