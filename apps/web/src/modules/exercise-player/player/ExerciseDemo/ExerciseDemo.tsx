import { useState } from 'react';

import { Icon } from '@design/icons/Icon';
import { t } from '@shared/i18n/t';

import { exerciseVideos } from '../../videos';

interface ExerciseDemoProps {
  exerciseId: string;
  name: string;
}

/** Match the exact variation, including its equipment, before offering an inline demo. */
export const ExerciseDemo = ({ exerciseId, name }: ExerciseDemoProps) => {
  const videoId = exerciseVideos.get(exerciseId);
  const [loaded, setLoaded] = useState<string>();
  if (!videoId) return null;
  return (
    <section className="mx-auto w-full max-w-2xl">
      <div className="relative aspect-video min-h-[200px] overflow-hidden rounded-2xl bg-black shadow-2">
        {loaded !== videoId && (
          <div
            role="status"
            className="bg-surface-2 absolute inset-0 flex flex-col items-center justify-center gap-3 text-sm"
          >
            <span className="border-accent size-8 animate-spin rounded-full border-3 border-t-transparent motion-reduce:animate-none" />
            {t('library.videoLoading')}
          </div>
        )}
        <iframe
          key={videoId}
          className="absolute inset-0 size-full"
          style={{ visibility: loaded === videoId ? 'visible' : 'hidden' }}
          src={`https://www.youtube-nocookie.com/embed/${videoId}?playsinline=1&rel=0`}
          title={t('library.videoTitle', { name })}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => {
            setLoaded(videoId);
          }}
        />
      </div>
      <a
        href={`https://www.youtube.com/watch?v=${videoId}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-content-secondary hover:text-accent inline-flex min-h-11 items-center gap-1.5 text-sm"
      >
        <Icon name="play" size={16} />
        {t('library.watch')}
        <Icon name="arrowRight" className="-rotate-45" size={16} />
      </a>
    </section>
  );
};
