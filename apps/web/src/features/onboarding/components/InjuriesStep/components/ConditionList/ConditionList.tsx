import { AnimatePresence, m } from 'motion/react';

import { BODY_SIDES, BODY_REGIONS, pickOption } from '@hayde/domain';

import { Icon } from '@design/icons/Icon';
import { fadeUp } from '@design/motion';
import { Button } from '@design/primitives/Button';
import type { HealthCondition } from '@features/injuries';
import { t, tOption } from '@shared/i18n/t';

import { spotLabel } from '../BodyMap';

interface ConditionListProps {
  conditions: readonly HealthCondition[];
  removingId: string | undefined;
  onRemove: (id: string) => void;
}

/** The injuries recorded so far, each removable in place. */
export const ConditionList = ({ conditions, removingId, onRemove }: ConditionListProps) => (
  <ul aria-label={t('onboarding.injuries.recorded')} className="flex flex-col gap-2">
    <AnimatePresence initial={false}>
      {conditions.map((condition) => {
        const region = pickOption(BODY_REGIONS, condition.body_region) ?? 'knee';
        const side = pickOption(BODY_SIDES, condition.side) ?? 'both';
        return (
          <m.li
            key={condition.id}
            layout="position"
            variants={fadeUp}
            initial="initial"
            animate="enter"
            exit="exit"
            className="border-border bg-surface-1 flex items-center gap-3 rounded-xl border py-2 pr-2 pl-4"
          >
            <span className="flex flex-1 flex-col">
              <span className="font-medium">{spotLabel(region, side)}</span>
              <span className="text-content-secondary text-sm">
                {tOption('severity', condition.severity)} ·{' '}
                {tOption('condition_type', condition.condition_type)}
              </span>
            </span>
            <Button
              variant="ghost"
              size="sm"
              aria-label={t('onboarding.injuries.remove', { spot: spotLabel(region, side) })}
              isLoading={removingId === condition.id}
              onClick={() => {
                onRemove(condition.id);
              }}
            >
              <Icon name="trash" size={18} />
            </Button>
          </m.li>
        );
      })}
    </AnimatePresence>
  </ul>
);
