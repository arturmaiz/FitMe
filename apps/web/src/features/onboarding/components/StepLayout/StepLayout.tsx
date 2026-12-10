import { type ReactNode } from 'react';

import { Button } from '@design/primitives/Button';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';

import type { StepNavigation } from '../../model/onboarding.types';

interface StepLayoutProps extends StepNavigation {
  title: string;
  description?: string;
  onContinue: () => void;
  continueLabel?: string;
  isContinueDisabled?: boolean;
  children: ReactNode;
}

/**
 * One wizard screen: a question, its controls, and a footer pinned to the thumb zone. The whole
 * step is a form, so Enter continues from any field.
 */
export const StepLayout = ({
  title,
  description,
  onContinue,
  continueLabel = t('onboarding.continue'),
  isContinueDisabled = false,
  onBack,
  isSaving,
  error,
  children,
}: StepLayoutProps) => (
  <form
    noValidate
    className="flex flex-1 flex-col"
    onSubmit={(event) => {
      event.preventDefault();
      if (!isContinueDisabled && !isSaving) onContinue();
    }}
  >
    <div className="flex flex-col gap-2 pb-6">
      <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{title}</h1>
      {description && <p className="text-content-secondary text-pretty">{description}</p>}
    </div>

    <div className="flex flex-1 flex-col gap-6">{children}</div>

    {error !== null && (
      <p role="alert" className="text-danger pt-4 text-sm">
        {errorMessage(error)}
      </p>
    )}

    <div className="bg-surface-0/85 sticky bottom-0 -mx-4 mt-6 flex items-center gap-3 px-4 pt-3 pb-[max(env(safe-area-inset-bottom),1rem)] backdrop-blur-md sm:-mx-6 sm:px-6">
      {onBack && (
        <Button variant="ghost" size="lg" onClick={onBack} disabled={isSaving}>
          {t('onboarding.back')}
        </Button>
      )}
      <Button
        type="submit"
        size="lg"
        isMagnetic
        className="ml-auto min-w-40"
        isLoading={isSaving}
        disabled={isContinueDisabled}
      >
        {continueLabel}
      </Button>
    </div>
  </form>
);
