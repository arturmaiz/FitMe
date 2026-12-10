import { Skeleton } from '../Skeleton';
import { SkeletonRegion } from './SkeletonRegion';

/** Shaped like the Today hero card: activity, title, meta row and CTA. */
export const TodayCardSkeleton = () => (
  <SkeletonRegion className="rounded-xl border border-border/60 bg-surface-1 p-5">
    <div className="flex flex-col gap-4">
      <Skeleton className="h-6 w-24 rounded-full" />
      <Skeleton shape="text" className="w-3/4 text-headline" />
      <div className="flex gap-3">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-5 w-20" />
        <Skeleton className="h-5 w-14" />
      </div>
      <Skeleton className="mt-2 h-14 w-full rounded-full" />
    </div>
  </SkeletonRegion>
);
