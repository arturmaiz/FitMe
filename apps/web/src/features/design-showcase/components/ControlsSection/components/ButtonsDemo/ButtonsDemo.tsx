import { useEffect, useState } from 'react';

import { Icon } from '@design/icons/Icon';
import { Button } from '@design/primitives/Button';
import { Tooltip } from '@design/primitives/Tooltip';
import { t } from '@shared/i18n/t';

type DemoState = 'idle' | 'loading' | 'success';

/** Buttons, including the label → spinner → check morph, and a tooltip. */
export const ButtonsDemo = () => {
  const [state, setState] = useState<DemoState>('idle');

  useEffect(() => {
    if (state === 'idle') return;
    const timer = window.setTimeout(
      () => {
        setState(state === 'loading' ? 'success' : 'idle');
      },
      state === 'loading' ? 1200 : 1400,
    );
    return () => {
      window.clearTimeout(timer);
    };
  }, [state]);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        isMagnetic
        isLoading={state === 'loading'}
        isSuccess={state === 'success'}
        onClick={() => {
          setState('loading');
        }}
      >
        {t('showcase.controls.save')}
      </Button>
      <Button variant="secondary">{t('common.edit')}</Button>
      <Button variant="ghost">{t('common.cancel')}</Button>
      <Button variant="danger">{t('common.delete')}</Button>
      <Button size="sm" variant="secondary">
        <Icon name="plus" size={16} />
        {t('showcase.controls.small')}
      </Button>
      <Tooltip content={t('showcase.controls.tooltip')}>
        <button
          type="button"
          aria-label={t('showcase.controls.info')}
          className="text-content-secondary hover:bg-surface-2 flex size-11 items-center justify-center rounded-full"
        >
          <Icon name="info" />
        </button>
      </Tooltip>
    </div>
  );
};
