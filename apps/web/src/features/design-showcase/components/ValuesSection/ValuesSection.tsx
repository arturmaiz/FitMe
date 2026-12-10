import { useState } from 'react';

import { Button } from '@design/primitives/Button';
import { Card } from '@design/primitives/Card';
import { NumberTicker } from '@design/primitives/NumberTicker';
import { ProgressRing } from '@design/primitives/ProgressRing';
import { Stepper } from '@design/primitives/Stepper';
import { activityColor } from '@design/tokens';
import { t } from '@shared/i18n/t';

import { ShowcaseSection } from '../ShowcaseSection';

const STEPS = 6;
const formatKg = (value: number) => value.toFixed(1);

export const ValuesSection = () => {
  const [done, setDone] = useState(3);
  const [volume, setVolume] = useState(12450);
  const [step, setStep] = useState(1);

  return (
    <ShowcaseSection
      id="values"
      title={t('showcase.values.title')}
      description={t('showcase.values.description')}
    >
      <Card className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-6">
          <ProgressRing value={done / 4} label={t('showcase.values.ringLabel', { n: done })}>
            <span className="text-2xl font-semibold">
              <NumberTicker value={done} />
              <span className="text-content-muted text-sm">/4</span>
            </span>
          </ProgressRing>
          <ProgressRing
            value={0.72}
            size={72}
            strokeWidth={6}
            color={activityColor('running')}
            label={t('showcase.values.percent', { n: 72 })}
          />
          <div className="flex flex-col">
            <span className="text-content-secondary text-sm">{t('showcase.values.volume')}</span>
            <span className="text-3xl font-semibold tracking-tight">
              <NumberTicker value={volume} />{' '}
              <span className="text-content-muted text-lg">{t('showcase.values.kg')}</span>
            </span>
            <span className="text-content-secondary text-sm">
              <NumberTicker value={volume / 160} format={formatKg} />{' '}
              {t('showcase.values.kgPerMin')}
            </span>
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              setDone((current) => (current + 1) % 5);
              setVolume(Math.round(8000 + Math.random() * 9000));
            }}
          >
            {t('showcase.values.randomize')}
          </Button>
        </div>
        <div className="flex flex-col gap-3">
          <Stepper
            count={STEPS}
            current={step}
            label={t('showcase.values.step', { n: step + 1, total: STEPS })}
          />
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              disabled={step === 0}
              onClick={() => {
                setStep((current) => current - 1);
              }}
            >
              {t('showcase.values.back')}
            </Button>
            <span className="text-content-secondary text-sm">
              {t('showcase.values.step', { n: step + 1, total: STEPS })}
            </span>
            <Button
              disabled={step === STEPS - 1}
              onClick={() => {
                setStep((current) => current + 1);
              }}
            >
              {t('showcase.values.next')}
            </Button>
          </div>
        </div>
      </Card>
    </ShowcaseSection>
  );
};
