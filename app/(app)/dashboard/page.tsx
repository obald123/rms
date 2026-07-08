"use client";

import { SalesChart } from "@/components/dashboard/sales-chart";
import { MetricCard } from "@/components/dashboard/metric-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn, money } from "@/lib/utils";
import { dashboardService } from "@/services/dashboard.service";
import { useAuthStore } from "@/store/auth.store";
import { useInventoryStore } from "@/store/inventory.store";
import { customerJourneySteps, useRestaurantFlowStore } from "@/store/restaurant-flow.store";
import { useTableWorkflowStore } from "@/store/table-workflow.store";
import type { DashboardMetric } from "@/types/rms";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, CalendarPlus, ChefHat, CircleDollarSign, ClipboardList, CreditCard, Package, Plus, ReceiptText, Table2, Utensils } from "lucide-react";
import Link from "next/link";

interface OverviewData {
  metrics: DashboardMetric[];
  salesSeries: Array<{ hour: string; revenue: number; orders: number }>;
  recentOrders: Array<{ id: string; table: string; server: string; status: string; items: string[]; total: number; createdAt: string }>;
  inventoryAlerts: Array<{ id: string; name: string; unit: string; stock: number; par: number; status: "Healthy" | "Low" | "Critical" }>;
  floorTables: Array<unknown>;
  moduleSummaries: Array<{ title: string; description: string; href: string; stat: string; status: string }>;
}

function DashboardForRole({ role, data }: { role: string; data: OverviewData }) {
  const flow = useRestaurantFlowStore();
  const currentIndex = customerJourneySteps.indexOf(flow.currentStep);
  const workflow = useTableWorkflowStore();
  const inv = useInventoryStore();
  const pendingFood = workflow.tables.filter((t) => t.items.some((i) => i.type === "Food") && (t.orderStatus === "Pending" || t.orderStatus === "Preparing"));
  const activeBills = workflow.tables.filter((t) => t.items.length > 0);
  const criticalStock = inv.items.filter((i) => i.status === "Critical");

  const roleTitle: Record<string, { title: string; desc: string }> = {
    "Super Admin": { title: "Executive dashboard", desc: "Full operational view across all departments." },
    "Restaurant Manager": { title: "Manager dashboard", desc: "Floor service, kitchen production, inventory alerts, and cashier activity." },
    Waiter: { title: "Waiter dashboard", desc: "Your tables, active orders, and customer journey tracker." },
    "Kitchen Staff": { title: "Kitchen dashboard", desc: "Incoming food tickets, preparation queue, and ingredient alerts." },
    "Bar Staff": { title: "Bar dashboard", desc: "Drink orders, preparation queue, and bar stock levels." },
    Cashier: { title: "Cashier dashboard", desc: "Open bills, payment summary, and checkout activity." },
    "Inventory Officer": { title: "Inventory dashboard", desc: "Stock levels, low stock alerts, and purchase recommendations." },
    Accountant: { title: "Finance dashboard", desc: "Revenue, expenses, and daily settlement summary." },
    "Store Keeper": { title: "Store dashboard", desc: "Multi-store stock oversight and inventory movement." },
  };

  const info = roleTitle[role] ?? roleTitle["Restaurant Manager"];

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 shadow-soft lg:flex-row lg:items-center">
        <div>
          <p className="text-sm font-semibold text-primary">Live demo operations</p>
          <h1 className="mt-2 text-2xl font-bold tracking-normal md:text-3xl">{info.title}</h1>
          <p className="mt-2 max-w-3xl text-sm text-foreground/60">{info.desc}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary"><CalendarPlus size={17} /> New reservation</Button>
          <Button><Plus size={17} /> New order</Button>
        </div>
      </section>

      {["Super Admin", "Restaurant Manager", "Waiter", "Cashier"].includes(role) && (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {data.metrics.map((metric) => (
            <MetricCard key={metric.label} metric={metric} />
          ))}
        </section>
      )}

      {role === "Kitchen Staff" && (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard metric={{ label: "Pending food", value: String(pendingFood.filter((t) => t.orderStatus === "Pending").length), change: "Awaiting accept", tone: "warning" }} />
          <MetricCard metric={{ label: "In preparation", value: String(pendingFood.filter((t) => t.orderStatus === "Preparing").length), change: "Cooking now", tone: "neutral" }} />
          <MetricCard metric={{ label: "Kitchen SLA", value: data.metrics[3].value, change: data.metrics[3].change, tone: "good" }} />
          <MetricCard metric={{ label: "Critical stock", value: String(criticalStock.length), change: "Needs ordering", tone: "danger" }} />
        </section>
      )}

      {role === "Bar Staff" && (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard metric={{ label: "Drink tickets", value: String(workflow.tables.filter((t) => t.items.some((i) => i.type === "Drink") && t.orderStatus === "Pending").length), change: "Pending", tone: "warning" }} />
          <MetricCard metric={{ label: "Preparing", value: String(workflow.tables.filter((t) => t.items.some((i) => i.type === "Drink") && t.orderStatus === "Preparing").length), change: "In progress", tone: "neutral" }} />
          <MetricCard metric={{ label: "Ready", value: String(workflow.tables.filter((t) => t.items.some((i) => i.type === "Drink") && t.orderStatus === "Done").length), change: "Pick up", tone: "good" }} />
          <MetricCard metric={{ label: "Bar stock", value: String(inv.items.filter((i) => i.category === "Bar Supplies" || i.category === "Beverages").length), change: "Items tracked", tone: "neutral" }} />
        </section>
      )}

      {role === "Cashier" && (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard metric={{ label: "Open bills", value: String(activeBills.length), change: "Awaiting payment", tone: "warning" }} />
          <MetricCard metric={{ label: "Today's revenue", value: data.metrics[0].value, change: data.metrics[0].change, tone: "good" }} />
          <MetricCard metric={{ label: "Occupied tables", value: data.metrics[2].value, change: data.metrics[2].change, tone: "neutral" }} />
          <MetricCard metric={{ label: "Active orders", value: data.metrics[1].value, change: data.metrics[1].change, tone: "warning" }} />
        </section>
      )}

      {role === "Inventory Officer" && (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard metric={{ label: "Total items", value: String(inv.items.length), change: `${inv.items.filter((i) => i.status === "Healthy").length} healthy`, tone: "good" }} />
          <MetricCard metric={{ label: "Low stock", value: String(inv.items.filter((i) => i.status === "Low").length), change: "Order soon", tone: "warning" }} />
          <MetricCard metric={{ label: "Critical", value: String(criticalStock.length), change: "Order now", tone: "danger" }} />
          <MetricCard metric={{ label: "Stock value", value: `$${inv.items.reduce((s, i) => s + i.stock * i.price, 0).toFixed(0)}`, change: "Total on hand", tone: "neutral" }} />
        </section>
      )}

      {role === "Accountant" && (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard metric={{ label: "Today's revenue", value: data.metrics[0].value, change: data.metrics[0].change, tone: "good" }} />
          <MetricCard metric={{ label: "Active orders", value: data.metrics[1].value, change: data.metrics[1].change, tone: "neutral" }} />
          <MetricCard metric={{ label: "Occupancy", value: data.metrics[2].value, change: data.metrics[2].change, tone: "neutral" }} />
          <MetricCard metric={{ label: "Kitchen SLA", value: data.metrics[3].value, change: data.metrics[3].change, tone: "good" }} />
        </section>
      )}

      {role === "Store Keeper" && (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard metric={{ label: "All items", value: String(inv.items.length), change: "Across categories", tone: "neutral" }} />
          <MetricCard metric={{ label: "Low stock", value: String(inv.items.filter((i) => i.status === "Low").length), change: "Restock needed", tone: "warning" }} />
          <MetricCard metric={{ label: "Critical", value: String(criticalStock.length), change: "Urgent", tone: "danger" }} />
          <MetricCard metric={{ label: "Stock value", value: `$${inv.items.reduce((s, i) => s + i.stock * i.price, 0).toFixed(0)}`, change: "Total value", tone: "neutral" }} />
        </section>
      )}

      <section className="rounded-xl border border-border bg-card p-5 shadow-soft">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">Primary Customer Journey</p>
            <h2 className="mt-1 text-xl font-bold">{flow.customerName} at Table {flow.table.id}</h2>
            <p className="mt-1 text-sm text-foreground/60">
              {flow.currentStep} - order {flow.orderId} - total ${flow.total.toFixed(2)}
            </p>
          </div>
          <StatusBadge tone={flow.table.status === "Available" ? "good" : flow.table.status === "Needs Cleaning" ? "warning" : "neutral"}>
            {flow.table.status}
          </StatusBadge>
        </div>
        <div className="mt-5 grid gap-2 md:grid-cols-4 xl:grid-cols-8">
          {customerJourneySteps.slice(0, 24).map((step, index) => (
            <div
              key={step}
              className={cn("rounded-lg border p-2 text-xs", index === currentIndex
                ? "border-primary bg-primary/10 text-primary"
                : index < currentIndex
                  ? "border-success/30 bg-success/10 text-success"
                  : "border-border bg-background text-foreground/55")}
            >
              {index + 1}. {step}
            </div>
          ))}
        </div>
      </section>

      {["Super Admin", "Restaurant Manager", "Accountant"].includes(role) && (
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
                { icon: ReceiptText, label: "Review daily report", href: "/reports" },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link key={action.href} href={action.href} className="flex items-center gap-3 rounded-lg border border-border p-3 transition hover:bg-muted">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon size={19} /></span>
                    <span className="text-sm font-semibold">{action.label}</span>
                  </Link>
                );
              })}
            </div>
          </article>
        </section>
      )}

      {role === "Waiter" && (
        <section className="grid gap-5 xl:grid-cols-[1.45fr_0.9fr]">
          <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Floor tables</h2>
              <Link className="text-sm font-semibold text-primary" href="/tables">View all</Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {workflow.tables.slice(0, 6).map((table) => (
                <div key={table.id} className="flex items-center justify-between rounded-lg border border-border bg-background p-3">
                  <div>
                    <p className="font-semibold">{table.name}</p>
                    <p className="text-xs text-foreground/55">{table.seats} seats &middot; {table.area}</p>
                  </div>
                  <StatusBadge tone={table.status === "Available" ? "good" : table.status === "Needs Cleaning" ? "warning" : table.status === "Reserved" ? "neutral" : "danger"}>
                    {table.status}
                  </StatusBadge>
                </div>
              ))}
            </div>
          </article>
          <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">My tasks</h2>
              <ArrowUpRight size={18} className="text-foreground/45" />
            </div>
            <div className="grid gap-3">
              {[
                { icon: Table2, label: "Manage tables", href: "/tables" },
                { icon: Utensils, label: "Take orders", href: "/waiter" },
                { icon: ClipboardList, label: "View orders", href: "/orders" },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link key={action.href} href={action.href} className="flex items-center gap-3 rounded-lg border border-border p-3 transition hover:bg-muted">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon size={19} /></span>
                    <span className="text-sm font-semibold">{action.label}</span>
                  </Link>
                );
              })}
            </div>
          </article>
        </section>
      )}

      {role === "Kitchen Staff" && (
        <section className="grid gap-5 xl:grid-cols-[1.45fr_0.9fr]">
          <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Food tickets to prepare</h2>
              <Link className="text-sm font-semibold text-primary" href="/kitchen">Open KDS</Link>
            </div>
            <div className="space-y-3">
              {pendingFood.slice(0, 5).map((table) => (
                <div key={table.id} className="rounded-lg border border-border bg-background p-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold">{table.name}</span>
                    <StatusBadge tone={table.orderStatus === "Pending" ? "warning" : "neutral"}>{table.orderStatus}</StatusBadge>
                  </div>
                  <p className="mt-1 text-sm text-foreground/55">
                    {table.items.filter((i) => i.type === "Food").map((i) => `${i.name} x${i.qty}`).join(", ")}
                  </p>
                </div>
              ))}
              {pendingFood.length === 0 && <p className="text-sm text-foreground/55">No pending food tickets.</p>}
            </div>
          </article>
          <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Quick links</h2>
              <ArrowUpRight size={18} className="text-foreground/45" />
            </div>
            <div className="grid gap-3">
              {[
                { icon: ChefHat, label: "Kitchen display", href: "/kitchen" },
                { icon: Package, label: "Inventory alerts", href: "/inventory" },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link key={action.href} href={action.href} className="flex items-center gap-3 rounded-lg border border-border p-3 transition hover:bg-muted">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon size={19} /></span>
                    <span className="text-sm font-semibold">{action.label}</span>
                  </Link>
                );
              })}
            </div>
          </article>
        </section>
      )}

      {role === "Bar Staff" && (
        <section className="grid gap-5 xl:grid-cols-[1.45fr_0.9fr]">
          <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Drink queue</h2>
              <Link className="text-sm font-semibold text-primary" href="/bar">Open bar</Link>
            </div>
            <div className="space-y-3">
              {workflow.tables.filter((t) => t.items.some((i) => i.type === "Drink") && t.orderStatus !== "Paid").slice(0, 5).map((table) => (
                <div key={table.id} className="rounded-lg border border-border bg-background p-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold">{table.name}</span>
                    <StatusBadge tone={table.orderStatus === "Pending" ? "warning" : table.orderStatus === "Done" ? "good" : "neutral"}>{table.orderStatus}</StatusBadge>
                  </div>
                  <p className="mt-1 text-sm text-foreground/55">
                    {table.items.filter((i) => i.type === "Drink").map((i) => `${i.name} x${i.qty}`).join(", ")}
                  </p>
                </div>
              ))}
            </div>
          </article>
          <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <h2 className="text-lg font-bold">Bar stock</h2>
            <div className="mt-4 space-y-3">
              {inv.items.filter((i) => i.category === "Bar Supplies" || i.category === "Beverages").slice(0, 4).map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border border-border bg-background p-3">
                  <span className="text-sm font-semibold">{item.name}</span>
                  <StatusBadge tone={item.status === "Healthy" ? "good" : item.status === "Low" ? "warning" : "danger"}>{item.status}</StatusBadge>
                </div>
              ))}
            </div>
          </article>
        </section>
      )}

      {role === "Cashier" && (
        <section className="grid gap-5 xl:grid-cols-[1.45fr_0.9fr]">
          <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Open bills</h2>
              <Link className="text-sm font-semibold text-primary" href="/pos">Go to POS</Link>
            </div>
            <div className="space-y-3">
              {activeBills.slice(0, 5).map((table) => (
                <div key={table.id} className="flex items-center justify-between rounded-lg border border-border bg-background p-3">
                  <div>
                    <p className="font-semibold">{table.name}</p>
                    <p className="text-xs text-foreground/55">{table.items.length} items &middot; {table.orderStatus}</p>
                  </div>
                  <p className="font-bold">${table.items.reduce((s, i) => s + i.qty * i.price, 0).toFixed(2)}</p>
                </div>
              ))}
              {activeBills.length === 0 && <p className="text-sm text-foreground/55">No open bills.</p>}
            </div>
          </article>
          <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Quick actions</h2>
              <ArrowUpRight size={18} className="text-foreground/45" />
            </div>
            <div className="grid gap-3">
              {[
                { icon: CreditCard, label: "POS checkout", href: "/pos" },
                { icon: ReceiptText, label: "Daily report", href: "/reports" },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link key={action.href} href={action.href} className="flex items-center gap-3 rounded-lg border border-border p-3 transition hover:bg-muted">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon size={19} /></span>
                    <span className="text-sm font-semibold">{action.label}</span>
                  </Link>
                );
              })}
            </div>
          </article>
        </section>
      )}

      {(role === "Inventory Officer" || role === "Store Keeper") && (
        <section className="grid gap-5 xl:grid-cols-[1.45fr_0.9fr]">
          <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Critical stock alerts</h2>
              <Link className="text-sm font-semibold text-primary" href="/inventory">Manage inventory</Link>
            </div>
            <div className="space-y-3">
              {criticalStock.slice(0, 5).map((item) => (
                <div key={item.id} className="rounded-lg border border-border bg-background p-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold">{item.name}</span>
                    <StatusBadge tone="danger">Critical</StatusBadge>
                  </div>
                  <p className="mt-1 text-sm text-foreground/55">{item.stock} {item.unit} on hand &middot; par {item.par}</p>
                </div>
              ))}
              {criticalStock.length === 0 && <p className="text-sm text-foreground/55">All stock levels are healthy.</p>}
            </div>
          </article>
          <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Quick links</h2>
              <ArrowUpRight size={18} className="text-foreground/45" />
            </div>
            <div className="grid gap-3">
              {[
                { icon: Package, label: "Full inventory", href: "/inventory" },
                { icon: ClipboardList, label: "Purchase orders", href: "/purchases" },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link key={action.href} href={action.href} className="flex items-center gap-3 rounded-lg border border-border p-3 transition hover:bg-muted">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon size={19} /></span>
                    <span className="text-sm font-semibold">{action.label}</span>
                  </Link>
                );
              })}
            </div>
          </article>
        </section>
      )}

      {["Super Admin", "Restaurant Manager", "Waiter", "Cashier", "Accountant"].includes(role) && (
        <section className="grid gap-5 xl:grid-cols-[1fr_0.95fr]">
          <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Recent orders</h2>
              <Link className="text-sm font-semibold text-primary" href="/orders">View all</Link>
            </div>
            <div className="space-y-3">
              {data.recentOrders.map((order) => (
                <div key={order.id} className="grid gap-3 rounded-lg border border-border p-3 md:grid-cols-[1fr_auto] md:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{order.id}</span>
                      <StatusBadge tone={order.status === "Ready" ? "good" : order.status === "New" ? "warning" : "neutral"}>{order.status}</StatusBadge>
                    </div>
                    <p className="mt-1 text-sm text-foreground/60">{order.table} by {order.server} &middot; {order.items.join(", ")}</p>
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
                  <p className="mt-2 text-xs text-foreground/55">{item.stock} {item.unit} on hand &middot; par {item.par}</p>
                </div>
              ))}
            </div>
          </article>
        </section>
      )}

      {["Super Admin", "Restaurant Manager"].includes(role) && (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {data.moduleSummaries.map((mod) => (
            <Link key={mod.href} href={mod.href} className="rounded-xl border border-border bg-card p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-primary/45">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg font-bold">{mod.title}</h2>
                <StatusBadge>{mod.status}</StatusBadge>
              </div>
              <p className="mt-3 text-sm text-foreground/60">{mod.description}</p>
              <p className="mt-5 text-3xl font-bold">{mod.stat}</p>
            </Link>
          ))}
        </section>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const role = user?.role ?? "Restaurant Manager";
  const { data, isLoading, isError } = useQuery({
    queryKey: ["dashboard-overview"],
    queryFn: dashboardService.getOverview,
  });

  if (isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-28" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Skeleton className="h-32" /><Skeleton className="h-32" /><Skeleton className="h-32" /><Skeleton className="h-32" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <section className="rounded-xl border border-border bg-card p-8 text-center shadow-soft">
        <h1 className="text-xl font-bold">Dashboard unavailable</h1>
        <p className="mt-2 text-sm text-foreground/60">The demo service returned an error state.</p>
      </section>
    );
  }

  return <DashboardForRole role={role} data={data} />;
}
