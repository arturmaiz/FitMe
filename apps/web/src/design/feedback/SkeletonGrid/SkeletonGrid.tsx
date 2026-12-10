import { Skeleton, SkeletonRegion } from '../Skeleton';

interface SkeletonGridProps {
  label: string;
  count?: number;
}

/** Loading state for grids (stat tiles, the exercise library): a thumbnail and two lines each. */
export const SkeletonGrid = ({ label, count = 6 }: SkeletonGridProps) => (
  <SkeletonRegion label={label} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
    {Array.from({ length: count }, (_, index) => (
      <div
        key={index}
        className="border-border bg-surface-1 flex flex-col gap-3 rounded-2xl border p-3"
      >
        <Skeleton className="aspect-[4/3] w-full rounded-xl" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    ))}
  </SkeletonRegion>
);
