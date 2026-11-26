import { cn } from "cn";

export type Metric = {
  label: string;
  value: string;
  note?: string;
  accent?: boolean;
};

export function MetricStrip({
  metrics,
  className,
}: {
  metrics: Metric[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-x-5 gap-y-5 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-slate-100",
        className
      )}
    >
      {metrics.map((metric, index) => (
        <div
          key={metric.label}
          className={cn(
            "min-w-0 sm:px-5",
            index === 0 && "sm:pl-0",
            index === metrics.length - 1 && "sm:pr-0"
          )}
        >
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            {metric.label}
          </p>
          <p
            className={cn(
              "mt-1 font-heading text-xl font-semibold tabular-nums tracking-tight sm:text-2xl",
              metric.accent ? "text-teal-700" : "text-slate-900"
            )}
          >
            {metric.value}
          </p>
          {metric.note ? (
            <p className="mt-0.5 text-[11px] text-slate-500">{metric.note}</p>
          ) : null}
        </div>
      ))}
    </div>
  );
}
