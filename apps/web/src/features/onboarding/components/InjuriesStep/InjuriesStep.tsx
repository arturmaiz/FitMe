import { useState } from 'react';

import type { BodyRegion, BodySide } from '@hayde/domain';

import { Sheet } from '@design/primitives/Sheet';
import {
  HealthConditionForm,
  useCreateHealthCondition,
  useDeleteHealthCondition,
  useHealthConditions,
} from '@features/injuries';
import { HealthConsentCard, type Profile } from '@features/profile';
import { t } from '@shared/i18n/t';

import { StepLayout } from '../StepLayout';
import { BodyMap, spotLabel } from './components/BodyMap';
import { ConditionList } from './components/ConditionList';

import type { StepNavigation } from '../../model/onboarding.types';

interface Spot {
  region: BodyRegion;
  side: BodySide;
}

interface InjuriesStepProps extends StepNavigation {
  profile: Profile;
  onContinue: () => void;
}

/**
 * Health consent comes first: the database refuses injuries without it. Injuries save as soon as
 * they are added, so this step needs nothing extra when the user continues.
 */
export const InjuriesStep = ({ profile, onContinue, ...navigation }: InjuriesStepProps) => {
  const hasConsent = Boolean(profile.health_consent_at);
  const conditions = useHealthConditions();
  const create = useCreateHealthCondition();
  const remove = useDeleteHealthCondition();
  const [spot, setSpot] = useState<Spot | null>(null);
  const recorded = hasConsent ? (conditions.data ?? []) : [];

  const continueLabel = !hasConsent
    ? t('onboarding.injuries.skip')
    : recorded.length === 0
      ? t('onboarding.injuries.none')
      : t('onboarding.continue');

  // The sheet stays outside StepLayout: React events bubble through portals, so a submit inside
  // the sheet would otherwise also submit the step.
  return (
    <>
      <StepLayout
        title={t('onboarding.injuries.title')}
        description={t(
          hasConsent ? 'onboarding.injuries.description' : 'onboarding.injuries.consentFirst',
        )}
        continueLabel={continueLabel}
        onContinue={onContinue}
        {...navigation}
      >
        {hasConsent ? (
          <>
            <BodyMap
              conditions={recorded}
              onSelect={(region, side) => {
                create.reset();
                setSpot({ region, side });
              }}
            />
            <ConditionList
              conditions={recorded}
              removingId={remove.isPending ? remove.variables : undefined}
              onRemove={(id) => {
                remove.mutate(id);
              }}
            />
          </>
        ) : (
          <>
            <HealthConsentCard profile={profile} />
            <p className="text-content-muted text-sm">{t('onboarding.injuries.skipHint')}</p>
          </>
        )}
      </StepLayout>

      <Sheet
        isOpen={spot !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setSpot(null);
        }}
        title={spot ? spotLabel(spot.region, spot.side) : ''}
        description={t('onboarding.injuries.sheetDescription')}
      >
        {spot && (
          <HealthConditionForm
            initialRegion={spot.region}
            initialSide={spot.side}
            isSaving={create.isPending}
            error={create.error}
            onCancel={() => {
              setSpot(null);
            }}
            onSubmit={(input) => {
              create.mutate(input, {
                onSuccess: () => {
                  setSpot(null);
                },
              });
            }}
          />
        )}
      </Sheet>
    </>
  );
};
