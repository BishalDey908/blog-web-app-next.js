import { Skeleton } from '@/components/ui/Skeleton';

export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-publication px-4 pb-12 pt-6 sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading content">
      {/* Hero Skeleton */}
      <div className="glass-panel mb-14 rounded-2xl p-8 sm:p-12">
        <Skeleton className="h-5 w-48 rounded-full" />
        <Skeleton className="mt-5 h-10 w-3/4 max-w-2xl" />
        <Skeleton className="mt-3 h-4 w-2/3 max-w-xl" />
        <div className="mt-7 flex gap-3">
          <Skeleton className="h-10 w-36 rounded-lg" />
          <Skeleton className="h-10 w-36 rounded-lg" />
        </div>
      </div>

      {/* Featured Asymmetric Skeleton */}
      <div className="mb-14 grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-[380px] rounded-2xl lg:col-span-7" />
        <div className="flex flex-col gap-6 lg:col-span-5">
          <Skeleton className="h-[178px] rounded-2xl" />
          <Skeleton className="h-[178px] rounded-2xl" />
        </div>
      </div>

      {/* Feed + Sidebar Skeleton */}
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-44 rounded-xl" />
        </div>
        <div className="space-y-6 lg:col-span-4">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-44 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
