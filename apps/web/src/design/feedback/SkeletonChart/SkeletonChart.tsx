import { Skeleton, SkeletonRegion } from '../Skeleton';

interface SkeletonChartProps {
  label: string;
}

const BAR_HEIGHTS = ['45%', '70%', '55%', '85%', '40%', '65%', '75%'];

/** Loading state for progress charts: a title, a legend line and bars on a baseline. */
export const SkeletonChart = ({ label }: SkeletonChartProps) => (
  <SkeletonRegion
    label={label}
    className="border-border bg-surface-1 flex flex-col gap-4 rounded-2xl border p-4 sm:p-5"
  >
    <div className="flex items-center justify-between">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-8 w-24 rounded-lg" />
    </div>
    <div className="border-border flex h-40 items-end gap-2 border-b pb-px">
      {BAR_HEIGHTS.map((height, index) => (
        <Skeleton key={index} className="flex-1 rounded-t-md rounded-b-none" style={{ height }} />
      ))}
    </div>
  </SkeletonRegion>
);
