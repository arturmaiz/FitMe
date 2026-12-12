import { AnimatePresence, m } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { scaleNutrients } from '@hayde/domain';

import { Icon } from '@design/icons/Icon';
import { EASING, SPRING } from '@design/motion';
import { Button } from '@design/primitives/Button';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';
import { haptic } from '@shared/utils/haptics';

import { formatAmount, formatGrams, formatKcal } from '../../utils/formatNutrition';
import { isPadKey, PAD_KEYS, type PadKey, pressKey, quickAmounts } from './gramPad.utils';

import type { FoodOption } from '../../model/nutrition.types';

interface GramPadProps {
  food: FoodOption;
  initialGrams: number | null;
  confirmLabel: (amount: string) => string;
  isSaving: boolean;
  isSuccess: boolean;
  isNumbersHidden: boolean;
  onConfirm: (grams: number) => void;
}

/**
 * A number pad built for reading off a kitchen scale: big keys, one-tap portions and a live
 * preview of what the amount adds. The physical keyboard works too (digits, dot, Backspace,
 * Enter).
 */
export const GramPad = ({
  food,
  initialGrams,
  confirmLabel,
  isSaving,
  isSuccess,
  isNumbersHidden,
  onConfirm,
}: GramPadProps) => {
  const [text, setText] = useState(initialGrams === null ? '' : String(initialGrams));
  // A suggested amount is replaced by the first digit typed, like a selected field.
  const [isFresh, setIsFresh] = useState(true);
  const applyKey = (key: PadKey) => {
    setText((current) => pressKey(isFresh && key !== 'back' ? '' : current, key));
    setIsFresh(false);
  };
  const grams = Number(text);
  const isValid = text !== '' && grams >= 1;
  const preview = scaleNutrients(
    { ...food, fiber_g: null, sugar_g: null, sodium_mg: null },
    isValid ? grams : 0,
  );
  const unit = food.unit;

  const press = (key: PadKey) => {
    haptic('tap');
    applyKey(key);
  };

  // The physical keyboard drives the pad too, unless focus is in a text field.
  const handlers = useRef<{ confirm: () => void; key: (key: PadKey) => void } | null>(null);
  useEffect(() => {
    handlers.current = {
      confirm: () => {
        if (isValid) onConfirm(grams);
      },
      key: applyKey,
    };
  });
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
      const key = event.key === 'Backspace' ? 'back' : event.key;
      if (isPadKey(key)) {
        event.preventDefault();
        handlers.current?.key(key);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        handlers.current?.confirm();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <output
        aria-live="polite"
        aria-label={t('nutrition.amount')}
        className="bg-surface-1 border-border flex min-h-20 items-baseline justify-center gap-2 overflow-hidden rounded-2xl border px-4 py-3"
      >
        <AnimatePresence initial={false} mode="popLayout">
          <m.span
            key={text}
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ duration: 0.14, ease: EASING.standard }}
            className={cn(
              'type-figure rounded-lg px-1 text-5xl',
              text === '' && 'text-content-muted',
              isFresh && text !== '' && 'bg-accent/15',
            )}
          >
            {text === '' ? '0' : text}
          </m.span>
        </AnimatePresence>
        <span className="text-content-secondary text-lg">{unit}</span>
      </output>

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {quickAmounts(food.serving_g, food.last_grams).map((amount) => (
          <m.button
            key={amount}
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={SPRING.snappy}
            onClick={() => {
              haptic('tap');
              setText(String(amount));
              setIsFresh(true);
            }}
            className={cn(
              'border-border min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors',
              grams === amount ? 'border-accent bg-accent/12' : 'hover:border-border-strong',
            )}
          >
            {amount === food.serving_g
              ? t('nutrition.serving', { amount: formatAmount(amount, unit) })
              : formatAmount(amount, unit)}
          </m.button>
        ))}
      </div>

      <dl className="text-content-secondary grid grid-cols-4 gap-2 text-center text-xs">
        {(
          [
            ['nutrition.kcalShort', formatKcal(preview.kcal), !isNumbersHidden],
            ['nutrition.protein', formatGrams(preview.protein_g), true],
            ['nutrition.carbs', formatGrams(preview.carbs_g), !isNumbersHidden],
            ['nutrition.fat', formatGrams(preview.fat_g), !isNumbersHidden],
          ] as const
        ).map(([label, value, isShown]) =>
          isShown ? (
            <div key={label} className="flex flex-col">
              <dt>{t(label)}</dt>
              <dd className="text-content-primary type-figure text-xl">{value}</dd>
            </div>
          ) : null,
        )}
      </dl>

      <div className="grid grid-cols-3 gap-2" role="group" aria-label={t('nutrition.keypad')}>
        {PAD_KEYS.map((key) => (
          <m.button
            key={key}
            type="button"
            whileTap={{ scale: 0.9 }}
            transition={SPRING.snappy}
            onClick={() => {
              press(key);
            }}
            aria-label={key === 'back' ? t('nutrition.deleteDigit') : undefined}
            className="bg-surface-2 hover:bg-surface-3 active:bg-surface-3 type-figure flex min-h-14 items-center justify-center rounded-xl text-2xl transition-colors"
          >
            {key === 'back' ? <Icon name="backspace" size={24} /> : key}
          </m.button>
        ))}
      </div>

      <Button
        size="lg"
        disabled={!isValid}
        isLoading={isSaving}
        isSuccess={isSuccess}
        onClick={() => {
          onConfirm(grams);
        }}
      >
        {confirmLabel(isValid ? formatAmount(grams, unit) : '')}
      </Button>
    </div>
  );
};
