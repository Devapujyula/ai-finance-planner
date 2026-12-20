/**
 * this component simulates:
 * chart loading
 * AL thinking
 * portfolio generation
 * without empty screen
 */
import { Skeleton } from "@/components/ui/skeleton";

export function PortfolioSkeleton({ stage }: { stage: string }) {
  return (
    <div className="space-y-6 rounded-xl border border-neutral-800 bg-neutral-950 p-6">
      <div className="space-y-3">
        <Skeleton className="h-8 w-full max-w-[250px]" />

        <Skeleton className="h-4 w-full" />

        <Skeleton className="h-4 w-[80%]" />
      </div>

      <div className="flex items-center gap-3 text-sm text-neutral-400">
        <div className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />

        <span>{stage}</span>
      </div>

      <Skeleton className="h-[350px] w-full rounded-xl" />

      <div className="space-y-3">
        <Skeleton className="h-16 w-full" />

        <Skeleton className="h-16 w-full" />

        <Skeleton className="h-16 w-full" />
      </div>
    </div>
  );
}
