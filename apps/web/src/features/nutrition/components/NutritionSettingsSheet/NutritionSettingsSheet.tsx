import { useState } from 'react';

import type { NutritionTargets } from '@hayde/domain';

import { toast } from '@design/feedback/Toast';
import { Button } from '@design/primitives/Button';
import { useConfirmDialog } from '@design/primitives/ConfirmDialog';
import { SelectField } from '@design/primitives/SelectField';
import { Sheet } from '@design/primitives/Sheet';
import { TextField } from '@design/primitives/TextField';
import { Toggle } from '@design/primitives/Toggle';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';
import { haptic } from '@shared/utils/haptics';

import { useSaveNutritionSettings } from '../../api/nutrition.queries';
import { TargetsExplainer } from './components/TargetsExplainer';
import { OVERRIDE_FIELDS, parseForm, type SettingsForm, toForm } from './settingsForm';

import type { NutritionSettings } from '../../model/nutrition.types';

interface NutritionSettingsSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  settings: NutritionSettings | null;
  /** The computed targets, without overrides shown as placeholders. */
  targets: NutritionTargets | null;
  isPremium: boolean;
}

/** Targets and display choices: every number can be overridden, within the safe bounds. */
export const NutritionSettingsSheet = ({
  isOpen,
  onOpenChange,
  settings,
  targets,
  isPremium,
}: NutritionSettingsSheetProps) => {
  const save = useSaveNutritionSettings();
  const { confirm, dialog } = useConfirmDialog();
  const [form, setForm] = useState<SettingsForm>(() => toForm(settings));
  const [invalid, setInvalid] = useState<string[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const set = (changes: Partial<SettingsForm>) => {
    setForm((current) => ({ ...current, ...changes }));
  };

  const onSave = () => {
    const parsed = parseForm(form);
    if (!parsed.ok) {
      setInvalid(parsed.fields);
      return;
    }
    setInvalid([]);
    save.mutate(
      { ...parsed.value, training_day_carbs: isPremium && parsed.value.training_day_carbs },
      {
        onSuccess: () => {
          haptic('success');
          setIsSaved(true);
          window.setTimeout(() => {
            setIsSaved(false);
            onOpenChange(false);
          }, 600);
        },
        onError: (error) => {
          toast.error(errorMessage(error));
        },
      },
    );
  };

  const turnOff = async () => {
    const isConfirmed = await confirm({
      title: t('nutrition.turnOffTitle'),
      description: t('nutrition.turnOffDescription'),
      confirmLabel: t('nutrition.turnOff'),
      cancelLabel: t('common.cancel'),
    });
    if (!isConfirmed) return;
    save.mutate({ is_enabled: false });
    onOpenChange(false);
  };

  const numberField = (
    name: keyof SettingsForm,
    label: string,
    hint?: string,
    placeholder?: string,
  ) => (
    <TextField
      key={name}
      id={`nutrition-${name}`}
      label={label}
      inputMode="decimal"
      autoComplete="off"
      value={String(form[name])}
      placeholder={placeholder}
      hint={hint}
      error={invalid.includes(name) ? t('nutrition.invalidField') : undefined}
      onChange={(event) => {
        set({ [name]: event.target.value });
      }}
    />
  );

  return (
    <Sheet
      isOpen={isOpen}
      onOpenChange={(next) => {
        if (next) setForm(toForm(settings));
        onOpenChange(next);
      }}
      title={t('nutrition.settings')}
      description={t('nutrition.settingsDescription')}
    >
      <div className="flex flex-col gap-5">
        {targets && <TargetsExplainer targets={targets} />}
        <Toggle
          id="nutrition-hide-numbers"
          label={t('nutrition.hideNumbers')}
          description={t('nutrition.hideNumbersHint')}
          isChecked={form.hide_numbers}
          onChange={(isChecked) => {
            set({ hide_numbers: isChecked });
          }}
        />
        <SelectField
          id="nutrition-direction"
          label={t('nutrition.field.direction')}
          value={form.direction}
          placeholder={t('nutrition.direction.auto')}
          options={(['lose', 'maintain', 'gain'] as const).map((value) => ({
            value,
            label: t(`nutrition.direction.${value}`),
          }))}
          onChange={(event) => {
            set({ direction: event.target.value });
          }}
        />
        {form.direction !== 'maintain' &&
          numberField(
            'pace_kg_per_week',
            t('nutrition.field.pace'),
            t('nutrition.paceHint'),
            targets ? Math.abs(targets.paceKgPerWeek).toFixed(2) : undefined,
          )}
        <div className="grid grid-cols-2 gap-3">
          {OVERRIDE_FIELDS.map((field) =>
            numberField(
              field.name,
              t(field.label),
              t('nutrition.rangeHint', { min: field.min, max: field.max }),
              targets ? String(targets[field.target]) : undefined,
            ),
          )}
        </div>
        <Toggle
          id="nutrition-training-carbs"
          label={t('nutrition.trainingCarbs')}
          description={isPremium ? t('nutrition.trainingCarbsHint') : t('nutrition.premiumOnly')}
          isChecked={isPremium && form.training_day_carbs}
          isDisabled={!isPremium}
          onChange={(isChecked) => {
            set({ training_day_carbs: isChecked });
          }}
        />
        {numberField(
          'water_goal_ml',
          t('nutrition.field.water'),
          undefined,
          targets ? String(targets.waterMl) : undefined,
        )}
        <Button size="lg" isLoading={save.isPending} isSuccess={isSaved} onClick={onSave}>
          {t('nutrition.saveSettings')}
        </Button>
        <Button variant="ghost" onClick={() => void turnOff()}>
          {t('nutrition.turnOff')}
        </Button>
      </div>
      {dialog}
    </Sheet>
  );
};
