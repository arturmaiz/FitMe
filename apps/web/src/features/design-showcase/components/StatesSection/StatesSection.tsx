import { useState } from 'react';

import { EmptyState } from '@design/feedback/EmptyState';
import { ErrorState } from '@design/feedback/ErrorState';
import { SkeletonCardList } from '@design/feedback/SkeletonCardList';
import { SkeletonChart } from '@design/feedback/SkeletonChart';
import { SkeletonGrid } from '@design/feedback/SkeletonGrid';
import { SkeletonWeek } from '@design/feedback/SkeletonWeek';
import { Button } from '@design/primitives/Button';
import { Card } from '@design/primitives/Card';
import { Tabs } from '@design/primitives/Tabs';
import { StaggerList } from '@design/transitions/StaggerList';
import { t } from '@shared/i18n/t';

import { ShowcaseSection } from '../ShowcaseSection';

type SkeletonKind = 'list' | 'grid' | 'chart' | 'week';

const LIST_ITEMS = [
  t('showcase.states.item1'),
  t('showcase.states.item2'),
  t('showcase.states.item3'),
  t('showcase.states.item4'),
];

export const StatesSection = () => {
  const [kind, setKind] = useState<SkeletonKind>('list');
  const [listKey, setListKey] = useState(0);
  const loading = t('common.loading');

  return (
    <ShowcaseSection
      id="states"
      title={t('showcase.states.title')}
      description={t('showcase.states.description')}
    >
      <Card className="flex flex-col gap-6">
        <Tabs
          label={t('showcase.states.skeletons')}
          value={kind}
          onValueChange={setKind}
          items={[
            {
              value: 'list',
              label: t('showcase.states.list'),
              content: <SkeletonCardList label={loading} />,
            },
            {
              value: 'grid',
              label: t('showcase.states.grid'),
              content: <SkeletonGrid label={loading} />,
            },
            {
              value: 'chart',
              label: t('showcase.states.chart'),
              content: <SkeletonChart label={loading} />,
            },
            {
              value: 'week',
              label: t('showcase.states.week'),
              content: <SkeletonWeek label={loading} />,
            },
          ]}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <EmptyState
            illustration="workouts"
            title={t('workout.empty')}
            description={t('workout.emptyHint')}
            action={<Button>{t('workout.add')}</Button>}
          />
          <ErrorState
            title={t('common.loadFailed')}
            description={t('showcase.states.errorHint')}
            action={<Button variant="secondary">{t('common.tryAgain')}</Button>}
          />
        </div>
        <div className="flex flex-col gap-3">
          <StaggerList key={listKey} label={t('showcase.states.stagger')}>
            {LIST_ITEMS.map((item) => (
              <div key={item} className="bg-surface-2 rounded-xl px-4 py-3 text-sm">
                {item}
              </div>
            ))}
          </StaggerList>
          <Button
            variant="ghost"
            className="self-start"
            onClick={() => {
              setListKey((key) => key + 1);
            }}
          >
            {t('showcase.replay')}
          </Button>
        </div>
      </Card>
    </ShowcaseSection>
  );
};
