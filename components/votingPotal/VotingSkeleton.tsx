// /app/voting/components/VotingSkeleton.tsx
import { Skeleton } from "@/components/ui/skeleton";

export function VotingSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Hero Header Skeleton */}
      <header className="relative overflow-hidden border-b border-border bg-gradient-to-b from-muted/50 to-background py-12">
        <div className="container">
          {/* Icons */}
          <div className="flex items-center justify-center gap-3">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-10 w-10 rounded-full" />
            <Skeleton className="h-8 w-8 rounded-full" />
          </div>

          {/* Title */}
          <Skeleton className="mx-auto mt-4 h-12 w-3/4 md:w-1/2" />

          {/* Subtitle */}
          <Skeleton className="mx-auto mt-4 h-4 w-1/2 md:w-1/3" />

          {/* Progress Bar */}
          <div className="mx-auto mt-8 max-w-md">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-20" />
            </div>
            <Skeleton className="mt-2 h-2 w-full rounded-full" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        <div className="space-y-4">
          {[1, 2, 3].map((index) => (
            <AccordionSkeleton key={index} />
          ))}
        </div>
      </main>
    </div>
  );
}

function AccordionSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      {/* Accordion Header */}
      <div className="px-6 py-4">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="flex-1">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="mt-2 h-4 w-1/2" />
          </div>
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-5 w-5 rounded-full" />
        </div>
      </div>

      {/* Accordion Content */}
      <div className="px-6 pb-6">
        {/* Leaderboard Skeleton */}
        <div className="mb-4 rounded-lg border border-border bg-muted/30 p-4">
          <Skeleton className="mb-3 h-4 w-32" />
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-md px-3 py-2 bg-muted/50"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="h-6 w-6 rounded-full" />
                  <Skeleton className="h-4 w-32" />
                </div>
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
            ))}
          </div>
        </div>

        {/* Nominees Grid Skeleton */}
        <div className="grid gap-4 pt-2 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <NomineeCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

function NomineeCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      {/* Image */}
      <Skeleton className="aspect-square w-full rounded-none" />

      {/* Content */}
      <div className="p-4">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="mt-1 h-4 w-1/2" />
        <Skeleton className="mt-3 h-4 w-20" />
        <Skeleton className="mt-4 h-10 w-full" />
      </div>
    </div>
  );
}
