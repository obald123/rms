import { cn } from "@/lib/utils";

const toneMap = {
  good: "bg-success/10 text-success ring-success/20",
  warning: "bg-warning/15 text-yellow-700 ring-warning/25 dark:text-yellow-300",
  danger: "bg-danger/10 text-danger ring-danger/20",
  neutral: "bg-muted text-foreground ring-border"
};

export function StatusBadge({
  children,
  tone = "neutral",
  icon
}: {
  children: React.ReactNode;
  tone?: keyof typeof toneMap;
  icon?: React.ReactNode;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1", toneMap[tone])}>
      {icon}
      {children}
    </span>
  );
}
