import { Skeleton } from '../Skeleton';
import { SkeletonRegion } from './SkeletonRegion';

/** Shaped like the exercise library: filter chips and a card grid. */
export const LibraryGridSkeleton = ({ count = 6 }: { count?: number }) => (
  <SkeletonRegion className="flex flex-col gap-4">
    <div className="flex gap-2">
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={index} className="h-11 w-20 rounded-full" />
      ))}
    </div>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex flex-col gap-2">
          <Skeleton className="aspect-square w-full rounded-lg" />
          <Skeleton shape="text" className="w-3/4" />
        </div>
      ))}
    </div>
  </SkeletonRegion>
);
