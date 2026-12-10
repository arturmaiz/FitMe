import { Skeleton, SkeletonRegion } from '../Skeleton';

interface SkeletonWeekProps {
  label: string;
}

/** Loading state for the plan's week view: seven day columns with session cards. */
export const SkeletonWeek = ({ label }: SkeletonWeekProps) => (
  <SkeletonRegion label={label} className="grid grid-cols-7 gap-2">
    {Array.from({ length: 7 }, (_, index) => (
      <div key={index} className="flex flex-col items-center gap-2">
        <Skeleton className="h-3 w-6" />
        <Skeleton className="size-9 rounded-full" />
        {index % 2 === 0 && <Skeleton className="h-16 w-full rounded-xl" />}
      </div>
    ))}
  </SkeletonRegion>
);
