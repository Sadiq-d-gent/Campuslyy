import { Skeleton } from "@/components/ui/skeleton";

export const CardSkeleton = () => (
  <div className="bg-card rounded-2xl p-4 shadow-card space-y-3">
    <div className="flex items-center gap-3">
      <Skeleton className="w-10 h-10 rounded-xl" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-3/4 rounded-lg" />
        <Skeleton className="h-3 w-1/2 rounded-lg" />
      </div>
    </div>
  </div>
);

export const FeedSkeleton = () => (
  <div className="bg-card rounded-2xl p-4 shadow-card space-y-3">
    <div className="flex items-center gap-2">
      <Skeleton className="w-8 h-8 rounded-full" />
      <div className="space-y-1.5 flex-1">
        <Skeleton className="h-3.5 w-24 rounded-lg" />
        <Skeleton className="h-3 w-16 rounded-lg" />
      </div>
    </div>
    <Skeleton className="h-4 w-full rounded-lg" />
    <Skeleton className="h-4 w-2/3 rounded-lg" />
  </div>
);

export const HomeSkeleton = () => (
  <div className="space-y-6">
    <Skeleton className="h-24 rounded-2xl" />
    <div className="grid grid-cols-3 gap-3">
      {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 rounded-2xl" />)}
    </div>
    <div className="space-y-2">
      {[1, 2, 3].map(i => <CardSkeleton key={i} />)}
    </div>
  </div>
);

export const ProfileSkeleton = () => (
  <div className="space-y-4">
    <div className="bg-card rounded-2xl p-5 shadow-card">
      <div className="grid grid-cols-3 gap-4 text-center">
        {[1, 2, 3].map(i => (
          <div key={i} className="flex flex-col items-center gap-1">
            <Skeleton className="h-8 w-12 rounded-lg" />
            <Skeleton className="h-3 w-14 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
    <Skeleton className="h-40 rounded-2xl" />
    <Skeleton className="h-32 rounded-2xl" />
  </div>
);
