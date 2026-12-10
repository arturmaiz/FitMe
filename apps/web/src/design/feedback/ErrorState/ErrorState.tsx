import { RotateCw } from 'lucide-react';

import { t } from '@shared/i18n/t';

import { ErrorIllustration } from '../../icons/illustrations';
import { Button } from '../../primitives/Button';
import { EmptyState } from '../EmptyState';

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}

/** Something failed: say so plainly and offer a retry. Never shows raw error details. */
export const ErrorState = ({
  title = t('error.title'),
  description = t('error.description'),
  onRetry,
  className,
}: ErrorStateProps) => (
  <div role="alert" className={className}>
    <EmptyState
      title={title}
      description={description}
      illustration={<ErrorIllustration />}
      action={
        onRetry ? (
          <Button
            variant="secondary"
            onClick={onRetry}
            leadingIcon={<RotateCw aria-hidden size={18} />}
          >
            {t('common.retry')}
          </Button>
        ) : undefined
      }
    />
  </div>
);
