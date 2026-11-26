import { percent } from "@/lib/format";

export function ProgressBar({
  label,
  value,
  total,
  valueLabel,
}: {
  label: string;
  value: number;
  total: number;
  valueLabel: string;
}) {
  const pct = percent(value, total);

  return (
    <div>
      <div className="flex items-center justify-between gap-4 text-xs">
        <span className="text-slate-500">{label}</span>
        <span className="font-mono tabular-nums text-slate-700">{valueLabel}</span>
      </div>
      <div
        className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-label={label}
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-teal-700 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
