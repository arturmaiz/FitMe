import { useState } from 'react';

import { t } from '@shared/i18n/t';

import { EmptyState } from '../../feedback/EmptyState';
import { ErrorState } from '../../feedback/ErrorState';
import { OfflineBanner } from '../../feedback/OfflineBanner';
import {
  ChartSkeleton,
  LibraryGridSkeleton,
  PlanWeekSkeleton,
  ProfileSkeleton,
  TodayCardSkeleton,
} from '../../feedback/SkeletonPresets';
import { Button } from '../../primitives/Button';
import { SegmentedControl } from '../../primitives/SegmentedControl';
import { ShowcaseRow, ShowcaseSection } from './ShowcaseSection';

type NetworkDemo = 'online' | 'offline' | 'syncing';

export const FeedbackSection = () => {
  const [network, setNetwork] = useState<NetworkDemo>('online');

  return (
    <ShowcaseSection id="feedback" title={t('showcase.feedback')}>
      <ShowcaseRow label={t('showcase.skeletons')}>
        <div className="grid w-full gap-6 md:grid-cols-2">
          <TodayCardSkeleton />
          <ChartSkeleton />
          <PlanWeekSkeleton />
          <ProfileSkeleton />
          <div className="md:col-span-2">
            <LibraryGridSkeleton />
          </div>
        </div>
      </ShowcaseRow>
      <ShowcaseRow label={t('showcase.states')}>
        <div className="grid w-full gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-surface-1">
            <EmptyState
              title={t('showcase.emptyTitle')}
              description={t('showcase.emptyBody')}
              action={<Button>{t('showcase.emptyAction')}</Button>}
            />
          </div>
          <div className="rounded-xl bg-surface-1">
            <ErrorState onRetry={() => undefined} />
          </div>
        </div>
      </ShowcaseRow>
      <ShowcaseRow label={t('showcase.network')}>
        <SegmentedControl<NetworkDemo>
          ariaLabel={t('showcase.network')}
          value={network}
          onValueChange={setNetwork}
          options={[
            { value: 'online', label: t('showcase.online') },
            { value: 'offline', label: t('showcase.offline') },
            { value: 'syncing', label: t('showcase.syncing') },
          ]}
        />
        <OfflineBanner
          isOffline={network === 'offline'}
          pendingCount={network === 'syncing' ? 3 : 0}
        />
      </ShowcaseRow>
    </ShowcaseSection>
  );
};
