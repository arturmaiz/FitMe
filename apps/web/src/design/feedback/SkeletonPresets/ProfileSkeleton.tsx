import { Skeleton } from '../Skeleton';
import { SkeletonRegion } from './SkeletonRegion';

/** Shaped like the profile page: avatar header and settings rows. */
export const ProfileSkeleton = () => (
  <SkeletonRegion className="flex flex-col gap-6">
    <div className="flex items-center gap-4">
      <Skeleton shape="circle" className="size-16" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton shape="text" className="w-40 text-title" />
        <Skeleton shape="text" className="w-28" />
      </div>
    </div>
    {Array.from({ length: 4 }, (_, index) => (
      <Skeleton key={index} className="h-14 w-full" />
    ))}
  </SkeletonRegion>
);
