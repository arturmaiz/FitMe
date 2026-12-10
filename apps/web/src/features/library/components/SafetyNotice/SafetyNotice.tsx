import { Link } from 'react-router';

import {
  findSubstitutes,
  type Equipment,
  type Exercise,
  type SafetyContext,
  type SafetyVerdict,
} from '@hayde/domain';

import { Icon } from '@design/icons/Icon';
import { formatRegions } from '@shared/i18n/formatRegions';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import { reasonLines } from '../../utils/safetyCopy';

interface SafetyNoticeProps {
  exercise: Exercise;
  verdict: SafetyVerdict;
  safety: SafetyContext;
  equipment: readonly Equipment[] | null;
}

/**
 * Why an exercise is off-limits or needs care for this user, and safe alternatives. The verdict
 * comes from the same deterministic engine the planner uses.
 */
export const SafetyNotice = ({ exercise, verdict, safety, equipment }: SafetyNoticeProps) => {
  if (verdict.status === 'allowed') return null;
  const isBlocked = verdict.status === 'blocked';
  const substitutes = findSubstitutes(exercise, safety, equipment ? { equipment } : {});

  return (
    <section
      aria-labelledby="safety-notice-title"
      className={cn(
        'flex flex-col gap-3 rounded-2xl border p-4',
        isBlocked
          ? 'border-[oklch(from_var(--color-danger)_l_c_h/0.4)] bg-[oklch(from_var(--color-danger)_l_c_h/0.08)]'
          : 'border-[oklch(from_var(--color-warning)_l_c_h/0.4)] bg-[oklch(from_var(--color-warning)_l_c_h/0.08)]',
      )}
    >
      <h2 id="safety-notice-title" className="flex items-center gap-2 font-semibold">
        <Icon
          name={isBlocked ? 'alert' : 'info'}
          className={isBlocked ? 'text-(--color-danger)' : 'text-(--color-warning)'}
        />
        {t(isBlocked ? 'library.notice.blockedTitle' : 'library.notice.cautionTitle')}
      </h2>
      <ul className="text-content-secondary list-disc pl-5 text-sm">
        {reasonLines(verdict).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      {!isBlocked && <p className="text-sm">{t('library.notice.cautionBody')}</p>}
      {substitutes.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">{t('library.notice.alternatives')}</h3>
          <ul className="flex flex-col gap-1.5">
            {substitutes.map(({ exercise: alternative, protects }) => (
              <li key={alternative.id} className="text-sm">
                <Link
                  to={`/library/${alternative.id}`}
                  className="text-accent font-medium underline-offset-2 hover:underline"
                >
                  {alternative.name}
                </Link>
                {protects.length > 0 && (
                  <span className="text-content-secondary">
                    {' · '}
                    {t('library.notice.protects', {
                      regions: formatRegions(protects),
                    })}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};
