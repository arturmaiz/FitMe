import { useState } from 'react';

import { Card } from '@design/primitives/Card';
import { Checkbox } from '@design/primitives/Checkbox';
import { Chip } from '@design/primitives/Chip';
import { PasswordStrengthMeter } from '@design/primitives/PasswordStrengthMeter';
import { Tabs } from '@design/primitives/Tabs';
import { TextField } from '@design/primitives/TextField';
import { Toggle } from '@design/primitives/Toggle';
import { activityColor, type ActivityHue } from '@design/tokens';
import { tOption, t } from '@shared/i18n/t';
import { scorePassword } from '@shared/utils/passwordStrength';

import { ShowcaseSection } from '../ShowcaseSection';
import { ButtonsDemo } from './components/ButtonsDemo';

const ACTIVITIES: ActivityHue[] = ['strength', 'running', 'yoga', 'hiit'];
const STRENGTH_LABELS = [
  '',
  t('password.strength.weak'),
  t('password.strength.fair'),
  t('password.strength.good'),
  t('password.strength.strong'),
] as const;

export const ControlsSection = () => {
  const [selected, setSelected] = useState<ActivityHue[]>(['strength']);
  const [isOn, setIsOn] = useState(true);
  const [tab, setTab] = useState<'week' | 'month' | 'year'>('week');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const isEmailValid = /^\S+@\S+\.\S+$/.test(email);

  return (
    <ShowcaseSection
      id="controls"
      title={t('showcase.controls.title')}
      description={t('showcase.controls.description')}
    >
      <Card className="flex flex-col gap-6">
        <ButtonsDemo />
        <div className="flex flex-wrap gap-2">
          {ACTIVITIES.map((activity) => (
            <Chip
              key={activity}
              tone={activityColor(activity)}
              isSelected={selected.includes(activity)}
              onToggle={(isSelected) => {
                setSelected((current) =>
                  isSelected ? [...current, activity] : current.filter((a) => a !== activity),
                );
              }}
            >
              {tOption('activity', activity)}
            </Chip>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <Toggle
            id="showcase-toggle"
            label={t('showcase.controls.toggle')}
            description={t('showcase.controls.toggleHint')}
            isChecked={isOn}
            onChange={setIsOn}
          />
          <Checkbox id="showcase-check" label={t('showcase.controls.checkbox')} />
        </div>
        <Tabs
          label={t('showcase.controls.tabs')}
          value={tab}
          onValueChange={setTab}
          items={[
            { value: 'week', label: t('showcase.controls.week') },
            { value: 'month', label: t('showcase.controls.month') },
            { value: 'year', label: t('showcase.controls.year') },
          ]}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            id="showcase-email"
            type="email"
            label={t('auth.email')}
            value={email}
            isValid={isEmailValid}
            error={email.length > 3 && !isEmailValid ? t('validation.email') : undefined}
            onChange={(event) => {
              setEmail(event.target.value);
            }}
          />
          <div className="flex flex-col gap-2">
            <TextField
              id="showcase-password"
              type="password"
              label={t('auth.password')}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
              }}
            />
            <PasswordStrengthMeter score={scorePassword(password)} labels={STRENGTH_LABELS} />
          </div>
        </div>
      </Card>
    </ShowcaseSection>
  );
};
