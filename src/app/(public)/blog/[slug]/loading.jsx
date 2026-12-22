import { Skeleton } from '@/components/ui/Skeleton';

export default function ArticleLoading() {
  return (
    <div className="mx-auto max-w-publication px-4 py-10 sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading article">
      <Skeleton className="mb-6 h-4 w-64" />
      <div className="max-w-4xl space-y-4 border-b border-border pb-8">
        <div className="flex gap-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-5 w-24" />
        </div>
        <Skeleton className="h-11 w-full max-w-3xl" />
        <Skeleton className="h-5 w-2/3" />
        <div className="flex items-center gap-3 pt-2">
          <Skeleton className="h-9 w-9 rounded-full" />
          <Skeleton className="h-4 w-44" />
        </div>
      </div>

      <Skeleton className="my-8 aspect-[16/9] max-w-4xl rounded-xl" />

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-40 w-full rounded-lg" />
        </div>
        <div className="lg:col-span-4">
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
