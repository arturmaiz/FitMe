import { Skeleton, SkeletonRegion } from '../Skeleton';

interface SkeletonCardListProps {
  label: string;
  count?: number;
}

/** Loading state for list screens (workouts, goals, injuries): rows of cards. */
export const SkeletonCardList = ({ label, count = 3 }: SkeletonCardListProps) => (
  <SkeletonRegion label={label} className="flex flex-col gap-3">
    {Array.from({ length: count }, (_, index) => (
      <div
        key={index}
        className="border-border bg-surface-1 flex items-center gap-4 rounded-2xl border p-4 sm:p-5"
      >
        <Skeleton className="size-11 shrink-0 rounded-xl" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-2/5" />
          <Skeleton className="h-3 w-3/5" />
        </div>
        <Skeleton className="h-9 w-16 rounded-lg" />
      </div>
    ))}
  </SkeletonRegion>
);
