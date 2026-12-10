import { Button } from '@design/primitives/Button';
import { Card } from '@design/primitives/Card';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';
import { formatDate } from '@shared/utils/format/date';

import { useSetHealthConsent } from '../../api/profile.queries';

import type { Profile } from '../../api/profile.api';

interface HealthConsentCardProps {
  profile: Profile;
}

/** Explicit consent to store health data (injuries). Required by RLS before adding an injury. */
export const HealthConsentCard = ({ profile }: HealthConsentCardProps) => {
  const mutation = useSetHealthConsent();
  const consentedAt = profile.health_consent_at;

  return (
    <Card className="flex flex-col gap-3">
      <h2 className="font-semibold">{t('consent.title')}</h2>
      <p className="text-sm text-[var(--color-content-secondary)]">{t('consent.body')}</p>
      <p className="text-xs text-[var(--color-content-muted)]">{t('consent.disclaimer')}</p>
      {consentedAt && (
        <p className="text-sm text-[var(--color-accent)]">
          {t('consent.givenOn', { date: formatDate(consentedAt) })}
        </p>
      )}
      <div>
        <Button
          variant={consentedAt ? 'secondary' : 'primary'}
          isLoading={mutation.isPending}
          onClick={() => {
            mutation.mutate({ id: profile.id, hasConsent: !consentedAt });
          }}
        >
          {consentedAt ? t('consent.withdraw') : t('consent.give')}
        </Button>
      </div>
      {mutation.isError && (
        <p role="alert" className="text-sm text-[var(--color-danger)]">
          {errorMessage(mutation.error)}
        </p>
      )}
    </Card>
  );
};
