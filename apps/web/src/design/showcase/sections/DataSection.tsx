import { motion } from 'motion/react';
import { useState } from 'react';

import { t } from '@shared/i18n/t';

import { Button } from '../../primitives/Button';
import { Card } from '../../primitives/Card';
import { NumberTicker } from '../../primitives/NumberTicker';
import { ProgressRing } from '../../primitives/ProgressRing';
import { SharedElement } from '../../transitions/SharedElement';
import { StaggerItem, StaggerList } from '../../transitions/StaggerList';
import { ShowcaseRow, ShowcaseSection } from './ShowcaseSection';

const SESSIONS = [
  'showcase.sessionA',
  'showcase.sessionB',
  'showcase.sessionC',
  'showcase.sessionD',
] as const;

export const DataSection = () => {
  const [ratio, setRatio] = useState(0.62);
  const [volume, setVolume] = useState(12480);
  const [listKey, setListKey] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <ShowcaseSection id="data" title={t('showcase.dataAndMotion')}>
      <ShowcaseRow label={t('showcase.values')}>
        <ProgressRing value={ratio} label={t('showcase.weeklyGoal')} size={136}>
          <div className="flex flex-col items-center">
            <NumberTicker value={Math.round(ratio * 100)} className="text-title font-semibold" />
            <span className="text-caption text-content-muted">%</span>
          </div>
        </ProgressRing>
        <ProgressRing
          value={ratio * 0.7}
          label={t('activity.running')}
          color="activity-running"
          size={88}
          strokeWidth={8}
        />
        <div className="flex flex-col gap-1">
          <span className="text-caption text-content-muted">{t('showcase.volume')}</span>
          <NumberTicker value={volume} className="text-headline font-semibold" />
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            setRatio(Math.random());
            setVolume(Math.round(8000 + Math.random() * 9000));
          }}
        >
          {t('showcase.randomize')}
        </Button>
      </ShowcaseRow>
      <ShowcaseRow label={t('showcase.cards')}>
        <Card isInteractive hasGrain className="w-64">
          <p className="text-caption text-content-muted">{t('showcase.cardEyebrow')}</p>
          <p className="text-title-sm font-semibold">{t('showcase.cardTitle')}</p>
        </Card>
        <Card elevation={2} className="w-64">
          <p className="text-body text-content-secondary">{t('showcase.cardStatic')}</p>
        </Card>
      </ShowcaseRow>
      <ShowcaseRow label={t('showcase.stagger')}>
        <div className="flex w-full max-w-sm flex-col gap-3">
          <StaggerList key={listKey} className="flex flex-col gap-2">
            {SESSIONS.map((key) => (
              <StaggerItem key={key} className="rounded-lg bg-surface-2 p-4 text-body">
                {t(key)}
              </StaggerItem>
            ))}
          </StaggerList>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setListKey((value) => value + 1);
            }}
          >
            {t('showcase.replay')}
          </Button>
        </div>
      </ShowcaseRow>
      <ShowcaseRow label={t('showcase.sharedElement')}>
        <div className="w-full max-w-md">
          {isExpanded ? (
            <SharedElement
              sharedId="showcase-card"
              className="flex flex-col gap-3 rounded-2xl bg-activity-strength p-6 text-surface-0"
            >
              <motion.p layout="position" className="text-headline font-semibold">
                {t('showcase.sessionA')}
              </motion.p>
              <p className="text-body">{t('showcase.sharedBody')}</p>
              <Button
                variant="secondary"
                onClick={() => {
                  setIsExpanded(false);
                }}
              >
                {t('common.close')}
              </Button>
            </SharedElement>
          ) : (
            <SharedElement
              sharedId="showcase-card"
              className="rounded-xl bg-activity-strength p-4 text-surface-0"
            >
              <button
                type="button"
                className="w-full text-left"
                onClick={() => {
                  setIsExpanded(true);
                }}
              >
                <motion.p layout="position" className="text-title-sm font-semibold">
                  {t('showcase.sessionA')}
                </motion.p>
                <span className="text-caption">{t('showcase.tapToExpand')}</span>
              </button>
            </SharedElement>
          )}
        </div>
      </ShowcaseRow>
    </ShowcaseSection>
  );
};
