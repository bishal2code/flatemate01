import { cn } from "cn";

export function LoadingGrid({
  count = 6,
  variant = "listing",
  className,
}: {
  count?: number;
  variant?: "listing" | "flatmate";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid gap-5",
        variant === "listing"
          ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
          : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
        className
      )}
      aria-label="Loading"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white"
        >
          {variant === "listing" ? (
            <div className="aspect-[16/9] animate-pulse bg-slate-100" />
          ) : null}
          <div className="space-y-3 p-4">
            <div className="flex items-center gap-3">
              {variant === "flatmate" ? (
                <div className="h-10 w-10 animate-pulse rounded-full bg-slate-100" />
              ) : null}
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-3/4 animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
            <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
            <div className="h-3 w-5/6 animate-pulse rounded bg-slate-100" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
