import { Skeleton } from '../Skeleton';
import { SkeletonRegion } from './SkeletonRegion';

const DAYS = 7;

/** Shaped like the Plan week: a day strip and session rows. */
export const PlanWeekSkeleton = () => (
  <SkeletonRegion className="flex flex-col gap-4">
    <div className="grid grid-cols-7 gap-2">
      {Array.from({ length: DAYS }, (_, index) => (
        <Skeleton key={index} className="h-16" />
      ))}
    </div>
    {Array.from({ length: 3 }, (_, index) => (
      <div key={index} className="flex items-center gap-4 rounded-lg bg-surface-1 p-4">
        <Skeleton shape="circle" className="size-12" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton shape="text" className="w-1/2" />
          <Skeleton shape="text" className="w-1/3 text-caption" />
        </div>
      </div>
    ))}
  </SkeletonRegion>
);
