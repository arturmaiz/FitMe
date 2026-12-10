import { Skeleton } from '../Skeleton';
import { SkeletonRegion } from './SkeletonRegion';

const BAR_HEIGHTS = ['h-1/3', 'h-1/2', 'h-2/5', 'h-3/4', 'h-3/5', 'h-full', 'h-2/3'];

/** Shaped like a progress chart card: title, value and bars. */
export const ChartSkeleton = () => (
  <SkeletonRegion className="flex flex-col gap-3 rounded-xl bg-surface-1 p-5">
    <Skeleton shape="text" className="w-1/3" />
    <Skeleton shape="text" className="w-1/4 text-headline" />
    <div className="flex h-36 items-end gap-2">
      {BAR_HEIGHTS.map((height, index) => (
        <Skeleton key={index} className={`flex-1 ${height}`} />
      ))}
    </div>
  </SkeletonRegion>
);
