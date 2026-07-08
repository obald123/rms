"use client";

import { SalesChart } from "@/components/dashboard/sales-chart";
import { MetricCard } from "@/components/dashboard/metric-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import { money } from "@/lib/utils";
import { dashboardService } from "@/services/dashboard.service";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, CalendarPlus, ChefHat, CircleDollarSign, ClipboardList, Plus, ReceiptText } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["dashboard-overview"],
    queryFn: dashboardService.getOverview
  });

  if (isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-28" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <section className="rounded-xl border border-border bg-card p-8 text-center shadow-soft">
        <h1 className="text-xl font-bold">Dashboard unavailable</h1>
        <p className="mt-2 text-sm text-foreground/60">The mock service returned an error state.</p>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 shadow-soft lg:flex-row lg:items-center">
        <div>
          <p className="text-sm font-semibold text-primary">Live mock operations</p>
          <h1 className="mt-2 text-2xl font-bold tracking-normal md:text-3xl">Restaurant dashboard</h1>
          <p className="mt-2 max-w-3xl text-sm text-foreground/60">
            A real-time operating view for floor service, kitchen production, inventory alerts, and cashier activity.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary">
            <CalendarPlus size={17} />
            New reservation
          </Button>
          <Button>
            <Plus size={17} />
            New order
          </Button>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {data.metrics.map((metric) => (
          <MetricCard key={metric.label} metric={metric} />
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.45fr_0.9fr]">
        <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">Sales flow</h2>
              <p className="text-sm text-foreground/60">Revenue by service hour</p>
            </div>
            <StatusBadge tone="good">Updated live</StatusBadge>
          </div>
          <SalesChart data={data.salesSeries} />
        </article>

        <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold">Quick actions</h2>
            <ArrowUpRight size={18} className="text-foreground/45" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            {[
              { icon: ClipboardList, label: "Open order queue", href: "/orders" },
              { icon: ChefHat, label: "View kitchen display", href: "/kitchen" },
              { icon: CircleDollarSign, label: "Go to POS checkout", href: "/pos" },
              { icon: ReceiptText, label: "Review daily report", href: "/reports" }
            ].map((action) => {
              const Icon = action.icon;
              return (
                <Link key={action.href} href={action.href} className="flex items-center gap-3 rounded-lg border border-border p-3 transition hover:bg-muted">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon size={19} />
                  </span>
                  <span className="text-sm font-semibold">{action.label}</span>
                </Link>
              );
            })}
          </div>
        </article>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1fr_0.95fr]">
        <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold">Recent orders</h2>
            <Link className="text-sm font-semibold text-primary" href="/orders">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {data.recentOrders.map((order) => (
              <div key={order.id} className="grid gap-3 rounded-lg border border-border p-3 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{order.id}</span>
                    <StatusBadge tone={order.status === "Ready" ? "good" : order.status === "New" ? "warning" : "neutral"}>{order.status}</StatusBadge>
                  </div>
                  <p className="mt-1 text-sm text-foreground/60">
                    {order.table} by {order.server} · {order.items.join(", ")}
                  </p>
                </div>
                <div className="text-left md:text-right">
                  <p className="font-bold">{money(order.total)}</p>
                  <p className="text-xs text-foreground/50">{order.createdAt}</p>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <h2 className="text-lg font-bold">Low stock alerts</h2>
          <div className="mt-4 space-y-3">
            {data.inventoryAlerts.map((item) => (
              <div key={item.id} className="rounded-lg border border-border p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold">{item.name}</span>
                  <StatusBadge tone={item.status === "Critical" ? "danger" : "warning"}>{item.status}</StatusBadge>
                </div>
                <div className="mt-3 h-2 rounded-full bg-muted">
                  <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.min(100, (item.stock / item.par) * 100)}%` }} />
                </div>
                <p className="mt-2 text-xs text-foreground/55">
                  {item.stock} {item.unit} on hand · par {item.par}
                </p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {data.moduleSummaries.map((module) => (
          <Link key={module.href} href={module.href} className="rounded-xl border border-border bg-card p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-primary/45">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-bold">{module.title}</h2>
              <StatusBadge>{module.status}</StatusBadge>
            </div>
            <p className="mt-3 text-sm text-foreground/60">{module.description}</p>
            <p className="mt-5 text-3xl font-bold">{module.stat}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
