import { StatusBadge } from "@/components/ui/status-badge";
import type { DashboardMetric } from "@/types/rms";

export function MetricCard({ metric }: { metric: DashboardMetric }) {
  return (
    <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-foreground/60">{metric.label}</p>
          <p className="mt-3 text-3xl font-bold">{metric.value}</p>
        </div>
        <StatusBadge tone={metric.tone}>{metric.change}</StatusBadge>
      </div>
    </article>
  );
}
