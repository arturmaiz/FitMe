import { Dumbbell, Play } from 'lucide-react';
import { useState } from 'react';

import { t } from '@shared/i18n/t';

import { Button, type ButtonStatus } from '../../primitives/Button';
import { Checkbox } from '../../primitives/Checkbox';
import { Chip } from '../../primitives/Chip';
import { SegmentedControl } from '../../primitives/SegmentedControl';
import { Stepper } from '../../primitives/Stepper';
import { Tabs } from '../../primitives/Tabs';
import { TextField } from '../../primitives/TextField';
import { Toggle } from '../../primitives/Toggle';
import { ACTIVITIES, type Activity } from '../../tokens/colors';
import { ShowcaseRow, ShowcaseSection } from './ShowcaseSection';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ControlsSection = () => {
  const [status, setStatus] = useState<ButtonStatus>('idle');
  const [selected, setSelected] = useState<Set<Activity>>(new Set(['strength']));
  const [isOn, setIsOn] = useState(true);
  const [isChecked, setIsChecked] = useState(false);
  const [unit, setUnit] = useState<'kg' | 'lb'>('kg');
  const [email, setEmail] = useState('');
  const [isTouched, setIsTouched] = useState(false);
  const [step, setStep] = useState(1);

  const isEmailValid = EMAIL_PATTERN.test(email);
  const runSave = () => {
    setStatus('loading');
    window.setTimeout(() => {
      setStatus('success');
    }, 1200);
    window.setTimeout(() => {
      setStatus('idle');
    }, 2600);
  };

  return (
    <ShowcaseSection id="controls" title={t('showcase.controls')}>
      <ShowcaseRow label={t('showcase.buttons')}>
        <Button isMagnetic leadingIcon={<Play aria-hidden size={18} />}>
          {t('showcase.startWorkout')}
        </Button>
        <Button variant="secondary">{t('showcase.secondary')}</Button>
        <Button variant="ghost">{t('showcase.ghost')}</Button>
        <Button variant="danger">{t('showcase.danger')}</Button>
        <Button size="sm">{t('showcase.small')}</Button>
        <Button size="lg" status={status} onClick={runSave}>
          {t('showcase.saveWorkout')}
        </Button>
        <Button disabled>{t('showcase.disabled')}</Button>
      </ShowcaseRow>
      <ShowcaseRow label={t('showcase.chips')}>
        {ACTIVITIES.map((activity) => (
          <Chip
            key={activity}
            activity={activity}
            isSelected={selected.has(activity)}
            onSelectedChange={(isSelected) => {
              setSelected((previous) => {
                const next = new Set(previous);
                if (isSelected) next.add(activity);
                else next.delete(activity);
                return next;
              });
            }}
            icon={activity === 'strength' ? <Dumbbell aria-hidden size={14} /> : undefined}
          >
            {t(`activity.${activity}`)}
          </Chip>
        ))}
      </ShowcaseRow>
      <ShowcaseRow label={t('showcase.selection')}>
        <div className="flex w-full max-w-sm flex-col gap-2">
          <Toggle
            label={t('showcase.restReminders')}
            description={t('showcase.restRemindersHint')}
            checked={isOn}
            onCheckedChange={setIsOn}
          />
          <Checkbox
            label={t('showcase.parqConfirm')}
            checked={isChecked}
            onCheckedChange={setIsChecked}
          />
          <SegmentedControl
            ariaLabel={t('showcase.units')}
            value={unit}
            onValueChange={setUnit}
            options={[
              { value: 'kg', label: 'kg' },
              { value: 'lb', label: 'lb' },
            ]}
          />
        </div>
      </ShowcaseRow>
      <ShowcaseRow label={t('showcase.fields')}>
        <div className="flex w-full max-w-sm flex-col gap-4">
          <TextField
            label={t('showcase.email')}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
            }}
            onBlur={() => {
              setIsTouched(true);
            }}
            isValid={isEmailValid}
            hint={t('showcase.emailHint')}
            error={isTouched && !isEmailValid ? t('showcase.emailError') : undefined}
          />
          <TextField label={t('showcase.displayName')} autoComplete="nickname" />
        </div>
      </ShowcaseRow>
      <ShowcaseRow label={t('showcase.tabsAndSteps')}>
        <div className="flex w-full max-w-md flex-col gap-6">
          <Tabs
            ariaLabel={t('showcase.tabsLabel')}
            items={[
              {
                value: 'cues',
                label: t('showcase.cues'),
                content: <p className="text-content-secondary">{t('showcase.cuesBody')}</p>,
              },
              {
                value: 'mistakes',
                label: t('showcase.mistakes'),
                content: <p className="text-content-secondary">{t('showcase.mistakesBody')}</p>,
              },
              {
                value: 'muscles',
                label: t('showcase.muscles'),
                content: <p className="text-content-secondary">{t('showcase.musclesBody')}</p>,
              },
            ]}
          />
          <Stepper count={5} current={step} />
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setStep((value) => Math.max(0, value - 1));
              }}
            >
              {t('common.back')}
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setStep((value) => Math.min(4, value + 1));
              }}
            >
              {t('common.next')}
            </Button>
          </div>
        </div>
      </ShowcaseRow>
    </ShowcaseSection>
  );
};
