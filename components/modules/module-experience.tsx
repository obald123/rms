"use client";

import { SalesChart } from "@/components/dashboard/sales-chart";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";
import {
  Bell,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Download,
  Grid2X2,
  KeyRound,
  LogOut,
  MapPin,
  Minus,
  MoreHorizontal,
  Palette,
  Phone,
  Plus,
  Printer,
  Search,
  Settings,
  Shield,
  Sparkles,
  Store,
  Trash2,
  TrendingUp,
  Upload,
  User,
  Utensils,
  X
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useAuthStore } from "@/store/auth.store";

type Tone = "good" | "warning" | "danger" | "neutral";

const toneText: Record<Tone, string> = {
  good: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  neutral: "text-foreground"
};

const toneSoft: Record<Tone, string> = {
  good: "bg-success/10 text-success",
  warning: "bg-warning/15 text-yellow-700 dark:text-yellow-300",
  danger: "bg-danger/10 text-danger",
  neutral: "bg-muted text-foreground"
};

const orderStats = [
  { label: "Total Orders", value: "47", tone: "primary" },
  { label: "Pending", value: "5", tone: "warning" },
  { label: "Preparing", value: "12", tone: "neutral" },
  { label: "Served", value: "19", tone: "good" },
  { label: "Completed", value: "9", tone: "good" },
  { label: "Cancelled", value: "2", tone: "danger" }
];

const tableStats = [
  { label: "Total Tables", value: "42", tone: "primary" },
  { label: "Occupied", value: "14", tone: "danger" },
  { label: "Reserved", value: "8", tone: "neutral" },
  { label: "Available", value: "20", tone: "good" }
];

const tableCards = [
  { id: "T-01", size: "Small", seats: "4 Person", status: "Occupied", amount: "$126.00", tone: "danger" as Tone },
  { id: "T-02", size: "Medium", seats: "6 Person", status: "Available", amount: "$0.00", tone: "good" as Tone },
  { id: "T-03", size: "Large", seats: "8 Person", status: "Reserved", amount: "$80.00", tone: "neutral" as Tone },
  { id: "T-04", size: "Medium", seats: "6 Person", status: "Available", amount: "$0.00", tone: "good" as Tone },
  { id: "T-05", size: "Small", seats: "4 Person", status: "Occupied", amount: "$94.00", tone: "danger" as Tone },
  { id: "T-06", size: "Medium", seats: "6 Person", status: "Available", amount: "$0.00", tone: "good" as Tone },
  { id: "T-07", size: "Large", seats: "8 Person", status: "Reserved", amount: "$120.00", tone: "neutral" as Tone },
  { id: "T-08", size: "Small", seats: "4 Person", status: "Occupied", amount: "$58.00", tone: "danger" as Tone }
];

const tableRows = [
  { number: "24", name: "Sliding Dinner", area: "Outdoor #444", menu: "Autumn", time: "2026/07/08 18:48", status: "In Use" },
  { number: "18", name: "Chef Counter", area: "Indoor #101", menu: "Tasting", time: "2026/07/08 19:00", status: "Enabled" },
  { number: "11", name: "Patio Lounge", area: "Outdoor #201", menu: "Summer", time: "2026/07/08 19:30", status: "Enabled" },
  { number: "06", name: "Window Booth", area: "Indoor #086", menu: "Dinner", time: "2026/07/08 20:00", status: "In Use" }
];

const orderCards = [
  { id: "#202607081001", table: "Table No: 1", date: "2026-07-08", time: "09:32:28", status: "Pending", amount: "$43.00", tone: "warning" as Tone },
  { id: "#202607081002", table: "Table No: 4", date: "2026-07-08", time: "09:38:11", status: "Completed", amount: "$88.00", tone: "good" as Tone },
  { id: "#202607081003", table: "Table No: 9", date: "2026-07-08", time: "09:41:52", status: "Served", amount: "$126.00", tone: "neutral" as Tone },
  { id: "#202607081004", table: "Table No: 2", date: "2026-07-08", time: "09:47:16", status: "Cancelled", amount: "$18.00", tone: "danger" as Tone },
  { id: "#202607081005", table: "Table No: 6", date: "2026-07-08", time: "09:52:40", status: "Preparing", amount: "$64.00", tone: "warning" as Tone },
  { id: "#202607081006", table: "Table No: 8", date: "2026-07-08", time: "10:03:05", status: "Served", amount: "$71.00", tone: "neutral" as Tone }
];

const stores = [
  { name: "Riverside Grill", status: "Open", address: "88 Wenchang Road, Wuxing District", phone: "0572-1234567", revenue: "$52.4k" },
  { name: "Chengxi Store", status: "Open", address: "14 Market Lane, Central Plaza", phone: "0572-9876543", revenue: "$38.2k" },
  { name: "Harbor Kitchen", status: "Not Open", address: "22 Harbor Walk, Waterfront", phone: "0572-3344556", revenue: "$0" },
  { name: "Garden Terrace", status: "Temporarily Closed", address: "7 Garden Avenue, North Side", phone: "0572-7788990", revenue: "$12.8k" },
  { name: "Airport Express", status: "Open", address: "Terminal 2, Departures", phone: "0572-4455667", revenue: "$61.1k" },
  { name: "Old Town Bistro", status: "Not Open", address: "5 Heritage Street, Old Town", phone: "0572-2233445", revenue: "$0" }
];

const reportSeries = [
  { hour: "10:00", revenue: 9200, orders: 80 },
  { hour: "12:00", revenue: 13200, orders: 139 },
  { hour: "14:00", revenue: 10400, orders: 110 },
  { hour: "16:00", revenue: 7200, orders: 74 },
  { hour: "18:00", revenue: 14200, orders: 102 },
  { hour: "20:00", revenue: 9600, orders: 91 }
];

const menuCategories = ["Appetizers", "Main Course", "Desserts", "Drinks"];

const menuItems = [
  {
    name: "Spring Rolls",
    desc: "Crispy vegetable spring rolls with sweet chili sauce",
    price: "$8.97",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80"
  },
  {
    name: "Wonton Soup",
    desc: "Traditional pork wontons in clear broth",
    price: "$7.59",
    image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=500&q=80"
  },
  {
    name: "Edamame",
    desc: "Steamed edamame with sea salt",
    price: "$5.92",
    image: "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=500&q=80"
  },
  {
    name: "Chicken Satay",
    desc: "Grilled skewers with peanut sauce",
    price: "$9.40",
    image: "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=500&q=80"
  }
];

const previewMenuItems = [
  ["Grilled Chicken Burger", "$4.00", "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80"],
  ["Beef Steak", "$10.00", "https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=600&q=80"],
  ["Margherita Pizza", "$8.00", "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=600&q=80"],
  ["Chicken Shawarma", "$7.00", "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=600&q=80"],
  ["Spaghetti Bolognese", "$4.00", "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=600&q=80"],
  ["Fried Rice with Chicken", "$5.00", "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=600&q=80"],
  ["Club Sandwich", "$4.00", "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80"],
  ["Creamy Mushroom Pasta", "$8.00", "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=600&q=80"]
];

const genericData: Record<string, { title: string; subtitle: string; primary: string; records: string[] }> = {
  kitchen: { title: "Kitchen", subtitle: "Manage production lanes, prep timers, and ready notifications.", primary: "Add station", records: ["Grill station", "Pizza station", "Cold prep", "Pastry station"] },
  menu: { title: "Menus", subtitle: "Manage menu items, categories, pricing, and availability.", primary: "Add menu item", records: ["Ribeye steak", "Tuna tartare", "Margherita pizza", "Lime sorbet"] },
  inventory: { title: "Inventory", subtitle: "Track stock levels, waste, adjustments, and ingredient history.", primary: "Adjust stock", records: ["Ribeye steaks", "Limes", "House red", "Flour"] },
  purchases: { title: "Purchasing", subtitle: "Create purchase orders, receive stock, and match invoices.", primary: "Create PO", records: ["Prime Foods", "Fresh Market", "Wine Cellar Co.", "Bakery Supply"] },
  customers: { title: "Customers", subtitle: "Manage guest profiles, loyalty, preferences, and visit history.", primary: "Add customer", records: ["Olivia Morgan", "Daniel Singh", "Grace Lopez", "Ava Nkosi"] },
  employees: { title: "Employees", subtitle: "Plan shifts, roles, attendance, and staff performance.", primary: "Add employee", records: ["Mia Roberts", "Noah Kim", "Amara Stone", "Leo Carter"] },
  accounting: { title: "Accounting", subtitle: "Review income, expenses, settlements, and financial summaries.", primary: "Add expense", records: ["Daily settlement", "Supplier invoice", "Petty cash", "Payroll batch"] },
  notifications: { title: "Notifications", subtitle: "Monitor kitchen, inventory, cashier, and manager alerts.", primary: "Create alert", records: ["Order ready", "Limes critical", "VIP arrived", "Printer offline"] },
  settings: { title: "Settings", subtitle: "Configure restaurant, taxes, printers, roles, permissions, and branches.", primary: "Update settings", records: ["Tax profile", "Kitchen printer", "Manager role", "Branch profile"] },
  profile: { title: "Profile", subtitle: "Manage account preferences, security, active role, and notification rules.", primary: "Save profile", records: ["Ava Morgan", "Password policy", "Theme preference", "Active sessions"] },
  pos: { title: "POS checkout", subtitle: "Manage tabs, split bills, payments, taxes, and receipts.", primary: "New checkout", records: ["Table 12 check", "Bar 6 check", "Table 03 receipt", "Split bill request"] },
  reservations: { title: "Reservations", subtitle: "Manage table bookings, guest notes, waitlist, and seating.", primary: "New reservation", records: ["Morgan party", "Singh party", "Lopez party", "Private room booking"] },
  bar: { title: "Bar", subtitle: "Manage drink queues, prep states, pickup calls, and bar inventory.", primary: "New drink", records: ["Two negronis", "House chardonnay", "Old fashioned", "Mocktail round"] }
};

export function ModuleExperience({ module }: { module: string }) {
  if (module === "tables") return <TablesPage />;
  if (module === "orders") return <OrdersPage />;
  if (module === "reports") return <ReportsPage />;
  if (module === "stores") return <StoresPage />;
  if (module === "menu") return <MenuPage />;
  if (module === "settings") return <SettingsPage />;
  if (module === "profile") return <ProfilePage />;
  return <GenericModulePage module={module} />;
}

function PageTop({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-soft md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-1 text-sm text-foreground/55">{subtitle}</p>
      </div>
      <div className="flex items-center gap-2">
        <Button size="icon" variant="secondary" aria-label="Notifications">
          <Bell size={17} />
        </Button>
        <Button size="icon" variant="secondary" aria-label="Settings">
          <Settings size={17} />
        </Button>
      </div>
    </header>
  );
}

function StatStrip({ stats }: { stats: Array<{ label: string; value: string; tone: string }> }) {
  return (
    <section className="grid overflow-hidden rounded-xl border border-border bg-card shadow-soft md:grid-cols-2 xl:grid-cols-6">
      {stats.map((stat, index) => (
        <article
          key={stat.label}
          className={cn(
            "min-h-24 border-border p-4",
            index > 0 && "border-t md:border-l md:border-t-0",
            stat.tone === "primary" && "bg-primary text-primary-foreground"
          )}
        >
          <p className={cn("text-sm font-semibold", stat.tone === "primary" ? "text-primary-foreground/85" : "text-foreground/70")}>{stat.label}</p>
          <p className={cn("mt-4 text-3xl font-bold", stat.tone !== "primary" && toneText[(stat.tone as Tone) || "neutral"])}>{stat.value}</p>
        </article>
      ))}
    </section>
  );
}

function Toolbar({ tabs, active, onTab, action }: { tabs: string[]; active: string; onTab: (tab: string) => void; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-2 shadow-soft xl:flex-row xl:items-center">
      <div className="grid flex-1 grid-cols-2 gap-1 sm:flex">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => onTab(tab)}
            className={cn("h-9 rounded-md px-4 text-sm font-medium transition", active === tab ? "bg-primary/10 text-primary" : "text-foreground/60 hover:bg-muted")}
          >
            {tab}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="flex h-10 min-w-64 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm text-foreground/50">
          <Search size={16} />
          Search...
          <span className="ml-auto rounded border border-border px-1.5 py-0.5 text-[10px]">⌘K</span>
        </div>
        <button className="flex h-10 items-center justify-between gap-3 rounded-lg border border-border bg-background px-3 text-sm">
          All Statuses <ChevronDown size={15} />
        </button>
        {action}
      </div>
    </div>
  );
}

function TableGlyph({ seats }: { seats: string }) {
  const seatCount = seats.includes("8") ? 8 : seats.includes("6") ? 6 : 4;
  return (
    <div className="relative mx-auto h-16 w-24 text-primary/35">
      <div className="absolute left-1/2 top-1/2 h-9 w-14 -translate-x-1/2 -translate-y-1/2 rounded-lg bg-primary/10 ring-1 ring-primary/15" />
      {Array.from({ length: seatCount }).map((_, index) => (
        <span
          key={index}
          className="absolute h-2.5 w-5 rounded bg-primary/20"
          style={{
            left: index % 2 === 0 ? 12 : 68,
            top: 8 + Math.floor(index / 2) * 12
          }}
        />
      ))}
    </div>
  );
}

function TablesPage() {
  const [tab, setTab] = useState("Analytics");
  const [showAdd, setShowAdd] = useState(false);

  return (
    <div className="space-y-5">
      <PageTop title="Tables" subtitle="Manage table configuration and view real-time status." />
      <StatStrip stats={tableStats} />
      <Toolbar
        tabs={["Analytics", "Table Configuration"]}
        active={tab}
        onTab={setTab}
        action={
          <Button variant="secondary" onClick={() => setShowAdd(true)}>
            <Plus size={16} />
            Create New Table
          </Button>
        }
      />
      {tab === "Analytics" ? (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {tableCards.map((table) => (
            <article key={table.id} className="rounded-xl border border-border bg-card p-4 shadow-soft">
              <div className="flex items-start justify-between">
                <TableGlyph seats={table.seats} />
                <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", toneSoft[table.tone])}>{table.status}</span>
              </div>
              <div className="mt-5 flex items-center justify-between text-sm">
                <span>{table.size}</span>
                <span>{table.seats}</span>
                <span className="font-bold text-primary">{table.amount}</span>
              </div>
              <p className="mt-2 text-center text-sm font-bold">{table.id}</p>
            </article>
          ))}
        </section>
      ) : (
        <section className="overflow-hidden rounded-xl border border-border bg-card shadow-soft">
          <div className="grid grid-cols-[0.6fr_1fr_1fr_1fr_1.2fr_0.7fr_0.5fr] gap-3 bg-muted px-4 py-3 text-xs font-bold uppercase text-foreground/55">
            <span>Table No.</span><span>Table Name</span><span>Area No.</span><span>Linked Menu</span><span>Date & Time</span><span>Status</span><span>Actions</span>
          </div>
          {tableRows.map((row) => (
            <div key={`${row.number}-${row.time}`} className="grid grid-cols-[0.6fr_1fr_1fr_1fr_1.2fr_0.7fr_0.5fr] gap-3 border-t border-border px-4 py-4 text-sm">
              <span>{row.number}</span><span className="font-semibold">{row.name}</span><span>{row.area}</span><span>{row.menu}</span><span>{row.time}</span>
              <span><StatusBadge tone={row.status === "Enabled" ? "good" : "neutral"}>{row.status}</StatusBadge></span>
              <span><MoreHorizontal size={18} /></span>
            </div>
          ))}
        </section>
      )}
      {showAdd && <AddTableModal onClose={() => setShowAdd(false)} />}
    </div>
  );
}

function AddTableModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm">
      <section className="w-full max-w-xl rounded-xl border border-border bg-card p-6 shadow-soft">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <h2 className="text-xl font-bold">Add Table</h2>
          <button onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>
        <div className="mt-5 space-y-4">
          {["Table Number", "Table Name"].map((label) => (
            <label key={label} className="block text-sm font-semibold">
              {label}
              <input className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30" placeholder={`Enter ${label.toLowerCase()}`} />
            </label>
          ))}
          <label className="block text-sm font-semibold">
            Area
            <button className="mt-2 flex h-11 w-full items-center justify-between rounded-lg border border-border bg-background px-3 text-sm font-normal text-foreground/60">
              No Area <ChevronDown size={16} />
            </button>
          </label>
          <div className="rounded-lg bg-muted/45 p-4">
            <p className="text-sm font-semibold">Linked Menus</p>
            <div className="mt-3 grid gap-2 text-sm">
              {["Spring Menu", "Summer Menu", "Autumn Menu", "Winter Menu"].map((menu) => (
                <label key={menu} className="flex items-center gap-2"><input type="checkbox" className="accent-primary" /> {menu}</label>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-3 text-sm font-semibold">Status <input type="checkbox" className="h-5 w-5 accent-primary" defaultChecked /></label>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={onClose}>Add</Button>
        </div>
      </section>
    </div>
  );
}

function OrdersPage() {
  const [tab, setTab] = useState("All");
  const filtered = useMemo(() => (tab === "All" ? orderCards : orderCards.filter((order) => order.status === tab)), [tab]);

  return (
    <div className="space-y-5">
      <PageTop title="Orders" subtitle="Manage all orders of the restaurant." />
      <StatStrip stats={orderStats} />
      <Toolbar tabs={["All", "Pending", "Preparing", "Served", "Completed", "Cancelled"]} active={tab} onTab={setTab} action={<Button size="icon" variant="secondary" aria-label="Grid"><Grid2X2 size={17} /></Button>} />
      <section className="grid gap-4 xl:grid-cols-2">
        {filtered.map((order) => (
          <article key={order.id} className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-bold">Order {order.id}</h2>
                  <span className="text-xs text-foreground/55">{order.table}</span>
                </div>
                <p className="mt-2 text-xs text-foreground/55">{order.date} <span className="ml-4">{order.time}</span></p>
              </div>
              <StatusBadge tone={order.tone}>{order.status}</StatusBadge>
            </div>
            <div className="mt-5 flex items-end justify-between">
              <p className="text-2xl font-bold">{order.amount}</p>
              <button className="flex items-center gap-2 text-sm font-semibold">View Details <ChevronRight size={15} /></button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

function ReportsPage() {
  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-soft lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Data Overview</h1>
          <p className="mt-1 text-sm text-foreground/55">View or export the operating data of all stores within your account.</p>
        </div>
        <div className="flex rounded-lg border border-border bg-background p-1">
          <button className="rounded-md bg-primary/10 px-8 py-2 text-sm font-semibold text-primary">Analytics</button>
          <button className="px-8 py-2 text-sm font-semibold text-foreground/55">Subscription</button>
        </div>
      </header>
      <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-soft xl:flex-row xl:items-center">
        <button className="flex h-14 items-center gap-3 rounded-lg border border-border bg-background px-3">
          <span className="h-10 w-10 rounded-lg bg-primary/15" />
          <span className="font-semibold">Riverside Grill</span>
          <ChevronDown size={16} />
        </button>
        <div className="grid flex-1 grid-cols-2 gap-1 rounded-lg border border-border bg-background p-1 md:grid-cols-5">
          {["Today", "Yesterday", "Last 7 Days", "Last 30 Days", "Custom"].map((range, index) => (
            <button key={range} className={cn("rounded-md px-3 py-3 text-sm font-medium", index === 0 ? "bg-primary/10 text-primary" : "text-foreground/60")}>{range}</button>
          ))}
        </div>
        <Button variant="secondary"><Download size={16} /> Export Data</Button>
      </section>
      <section className="rounded-xl border border-border bg-card p-5 shadow-soft">
        <h2 className="text-lg font-bold">Business Data</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {[
            ["Revenue", "$532,000", "18%"],
            ["Number of Orders", "13,450", "2%"],
            ["Average Order Value", "$39.5", "4%"],
            ["Active Store", "7 stores", "10%"]
          ].map(([label, value, change]) => (
            <article key={label} className="rounded-lg border border-border bg-background p-4">
              <div className="flex items-center justify-between text-sm"><span>{label}</span><StatusBadge tone={change === "2%" ? "danger" : "good"}>{change} ↑</StatusBadge></div>
              <p className="mt-8 text-3xl font-bold">{value}</p>
            </article>
          ))}
        </div>
        <h2 className="mt-8 text-lg font-bold">Efficiency Analysis</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {["Average Order Acceptance Time|2min:18sec|18%", "Average Meal Preparation Time|12min:40sec|8%", "Table Turnover Rate|3.6 times/day|0.4%"].map((item) => {
            const [label, value, change] = item.split("|");
            return (
              <article key={label} className="rounded-lg border border-border bg-background p-4">
                <p className="text-sm text-foreground/70">{label}</p>
                <div className="mt-8 flex items-end justify-between"><p className="text-2xl font-bold">{value}</p><StatusBadge tone="good">{change} ↑</StatusBadge></div>
              </article>
            );
          })}
        </div>
      </section>
      <section className="grid gap-5 xl:grid-cols-[1.35fr_0.85fr]">
        <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <h2 className="text-xl font-bold">Sales Statistics</h2>
          <div className="mt-5"><SalesChart data={reportSeries} /></div>
        </article>
        <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <h2 className="text-xl font-bold">Peak Business Hours Distribution</h2>
          <div className="mt-8 space-y-5">
            {[["12:00-14:00 (Peak Period)", "139 Orders", 88], ["18:00-20:00 (Dinner)", "102 Orders", 68], ["10:00-12:00 (Lunch Prep)", "80 Orders", 52]].map(([label, value, width]) => (
              <div key={label as string}>
                <div className="mb-2 flex justify-between text-sm"><span>{label}</span><strong>{value}</strong></div>
                <div className="h-3 rounded-full bg-muted"><div className="h-3 rounded-full bg-primary" style={{ width: `${width}%` }} /></div>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}

function StoresPage() {
  const [showAdd, setShowAdd] = useState(false);

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-soft lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">Store Management</h1>
            <StatusBadge tone="neutral">8 Stores</StatusBadge>
          </div>
          <p className="mt-1 text-sm text-foreground/55">View and manage all of your store information in one place.</p>
        </div>
        <Button onClick={() => setShowAdd(true)}><Plus size={16} /> Add Store</Button>
      </header>
      <div className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-card p-1 shadow-soft md:grid-cols-5">
        {["All", "Open", "Not Open", "Out for a Break", "Temporarily Closed"].map((tab, index) => (
          <button key={tab} className={cn("rounded-lg px-3 py-3 text-sm font-semibold", index === 0 ? "bg-primary/10 text-primary" : "text-foreground/60")}>{tab}</button>
        ))}
      </div>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {stores.map((store) => (
          <article key={store.name} className="rounded-xl border border-border bg-card p-3 shadow-soft">
            <div className="relative h-36 overflow-hidden rounded-lg bg-gradient-to-br from-primary/35 via-foreground/10 to-muted">
              <StatusBadge tone={store.status === "Open" ? "good" : store.status === "Not Open" ? "warning" : "danger"}>{store.status}</StatusBadge>
              <button className="absolute right-3 top-3 rounded-full bg-background/90 p-2"><MoreHorizontal size={16} /></button>
              <button className="absolute bottom-3 right-3 flex items-center gap-1 text-sm font-semibold text-white">View Details <ChevronRight size={14} /></button>
            </div>
            <h2 className="mt-4 text-lg font-bold">{store.name}</h2>
            <p className="mt-3 flex gap-2 text-sm text-foreground/60"><MapPin size={16} className="shrink-0" /> {store.address}</p>
            <p className="mt-2 flex gap-2 text-sm text-foreground/60"><Phone size={16} /> {store.phone}</p>
            <div className="mt-4 flex items-center justify-between rounded-lg bg-muted p-3 text-sm"><span>Revenue</span><strong>{store.revenue}</strong></div>
          </article>
        ))}
      </section>
      {showAdd && <AddStoreModal onClose={() => setShowAdd(false)} />}
    </div>
  );
}

function AddStoreModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm">
      <section className="w-full max-w-2xl rounded-xl border border-border bg-card p-6 shadow-soft">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <h2 className="text-xl font-bold">Add Store</h2>
          <button onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>
        <div className="mt-5 space-y-5">
          {[
            ["Store Name", "Enter store name", "Name will appear in all services of the system."],
            ["Store Address", "Enter store address", "Recommended: detailed address for customer convenience."],
            ["Store Phone Number", "Enter store phone number", "Recommended: customer service phone number."]
          ].map(([label, placeholder, help]) => (
            <label key={label} className="block text-sm font-semibold">
              {label}
              <input className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30" placeholder={placeholder} />
              <span className="mt-2 block text-xs font-normal text-foreground/55">{help}</span>
            </label>
          ))}
          <label className="block text-sm font-semibold">
            Store Status
            <button className="mt-2 flex h-10 w-44 items-center justify-between rounded-full border border-border bg-background px-4 text-sm font-normal">
              Not Open <ChevronDown size={15} />
            </button>
          </label>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={onClose}>Add</Button>
        </div>
      </section>
    </div>
  );
}

function MenuPage() {
  const [tab, setTab] = useState("Menu Editing");

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <button className="mb-3 text-sm text-foreground/60">Back to Menu List</button>
          <h1 className="text-2xl font-bold">Summer Seasonal Menu</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-foreground/55">All changes saved</span>
          <Button variant="secondary">
            <Upload size={16} />
            Publish Menu
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-3 gap-1 rounded-lg border border-border bg-card p-1 shadow-soft">
        {["Menu Editing", "Preview", "Settings"].map((item) => (
          <button
            key={item}
            onClick={() => setTab(item)}
            className={cn("rounded-md px-3 py-3 text-sm font-semibold", tab === item ? "bg-primary/10 text-primary" : "text-foreground/60")}
          >
            {item}
          </button>
        ))}
      </div>

      {tab === "Menu Editing" && <MenuEditing />}
      {tab === "Preview" && <MenuPreview />}
      {tab === "Settings" && <MenuSettings />}
    </div>
  );
}

function MenuEditing() {
  return (
    <section className="grid gap-5 xl:grid-cols-[0.75fr_1.9fr_0.8fr]">
      <aside className="rounded-xl border border-border bg-card p-4 shadow-soft">
        <h2 className="font-bold">Dish Categories</h2>
        <div className="mt-4 space-y-2">
          {menuCategories.map((category, index) => (
            <button
              key={category}
              className={cn("flex w-full items-center justify-between rounded-lg px-3 py-3 text-sm font-semibold", index === 0 ? "bg-primary/10 text-primary" : "hover:bg-muted")}
            >
              <span className="flex items-center gap-3">
                <Grid2X2 size={15} />
                {category}
              </span>
              <MoreHorizontal size={16} />
            </button>
          ))}
        </div>
        <Button className="mt-5 w-full" variant="secondary">
          <Plus size={16} />
          New Category
        </Button>
      </aside>

      <article className="rounded-xl border border-border bg-card p-4 shadow-soft">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-bold">Appetizers</h2>
            <p className="text-xs text-foreground/55">5 items, visible to customers</p>
          </div>
          <Settings size={17} className="text-foreground/50" />
        </div>
        <div className="space-y-3">
          {menuItems.map((item) => (
            <div key={item.name} className="grid gap-3 rounded-lg border border-border bg-background p-3 sm:grid-cols-[5rem_1fr_auto] sm:items-center">
              <img alt="" className="h-20 w-full rounded-lg object-cover sm:w-20" src={item.image} />
              <div>
                <h3 className="font-bold">{item.name}</h3>
                <p className="mt-1 text-sm text-foreground/55">{item.desc}</p>
                <p className="mt-2 font-semibold">{item.price}</p>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <label className="flex items-center gap-2">
                  Sales Status:
                  <input type="checkbox" className="h-5 w-5 accent-primary" defaultChecked />
                </label>
                <button className="font-medium text-foreground/70">Edit</button>
                <button className="font-medium text-danger">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </article>

      <aside className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-soft">
        <Button className="w-full" variant="secondary">
          <Plus size={16} />
          Add Dish
        </Button>
        <Button className="w-full" variant="secondary">
          <Sparkles size={16} />
          Continue Recognition
        </Button>
        <Button className="w-full" variant="secondary">
          <Grid2X2 size={16} />
          Dish Sorting
        </Button>
      </aside>
    </section>
  );
}

function MenuPreview() {
  return (
    <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {previewMenuItems.map(([name, price, image]) => (
        <article key={name} className="rounded-xl border border-border bg-card p-3 shadow-soft">
          <div className="relative">
            <img alt="" className="h-36 w-full rounded-lg object-cover" src={image} />
            <button className="absolute bottom-3 right-3 rounded-full bg-background/95 p-2 shadow-soft">
              <MoreHorizontal size={16} />
            </button>
          </div>
          <h2 className="mt-3 font-bold">{name}</h2>
          <div className="mt-6 flex items-center justify-between">
            <span className="text-lg font-bold">{price}</span>
            <div className="flex items-center gap-2">
              <button className="flex h-7 w-7 items-center justify-center rounded-md border border-border">
                <Minus size={15} />
              </button>
              <span className="text-sm font-bold">0</span>
              <button className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Plus size={15} />
              </button>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}

function MenuSettings() {
  return (
    <section className="grid gap-5 xl:grid-cols-[1.6fr_0.8fr]">
      <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
        <button className="mb-5 text-sm text-foreground/60">Back to Menu Details</button>
        <h2 className="text-lg font-bold">Add Product</h2>
        <div className="mt-6 space-y-5">
          <label className="grid gap-2 text-sm font-semibold md:grid-cols-[9rem_1fr] md:items-center">
            Category
            <button className="flex h-11 items-center justify-between rounded-lg border border-border bg-background px-3 font-normal">
              Appetizer <ChevronDown size={16} />
            </button>
          </label>
          <div className="grid gap-2 text-sm font-semibold md:grid-cols-[9rem_1fr]">
            Product Image
            <div className="flex h-36 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background text-center">
              <Upload className="text-primary" />
              <p className="mt-2 font-bold">Upload Image</p>
              <p className="text-sm font-normal text-foreground/55">Drag and drop or click to upload a new image</p>
            </div>
          </div>
          {["Product Name *", "Price"].map((label, index) => (
            <label key={label} className="grid gap-2 text-sm font-semibold md:grid-cols-[9rem_1fr] md:items-center">
              {label}
              <input className="h-11 rounded-lg border border-border bg-background px-3 font-normal outline-none focus:ring-2 focus:ring-primary/30" defaultValue={index === 0 ? "Spring Rolls" : "USD"} />
            </label>
          ))}
          <label className="grid gap-2 text-sm font-semibold md:grid-cols-[9rem_1fr]">
            Description
            <div className="relative">
              <textarea className="h-24 w-full resize-none rounded-lg border border-border bg-background p-3 font-normal outline-none focus:ring-2 focus:ring-primary/30" defaultValue="Please enter a description" />
              <Button className="absolute right-3 top-3" size="sm" variant="secondary">
                <Sparkles size={14} />
                AI Generate
              </Button>
            </div>
          </label>
          <div className="grid gap-2 text-sm font-semibold md:grid-cols-[9rem_1fr]">
            Attribute
            <div className="rounded-lg border border-border bg-background p-4">
              <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                <input className="h-10 rounded-lg border border-border bg-card px-3 text-sm" placeholder="Attribute Name" />
                <input className="h-10 rounded-lg border border-border bg-card px-3 text-sm" placeholder="Option name" />
                <Button size="icon" variant="secondary">
                  <Trash2 size={16} />
                </Button>
              </div>
              <Button className="mt-4 w-full" variant="secondary">
                <Plus size={16} />
                Add Attribute
              </Button>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <Button variant="secondary">Cancel</Button>
            <Button>Save Menu</Button>
          </div>
        </div>
      </article>
      <aside className="rounded-xl border border-border bg-card p-5 shadow-soft">
        <h2 className="font-bold">Product Settings</h2>
        <div className="mt-4 space-y-5 rounded-lg border border-border bg-background p-4">
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" className="accent-primary" />
            Set as Featured
          </label>
          <div>
            <p className="mb-3 text-sm font-semibold">Visibility</p>
            <label className="flex items-center gap-2 text-sm"><input name="visibility" type="radio" className="accent-primary" defaultChecked /> Visible to Customers</label>
            <label className="mt-2 flex items-center gap-2 text-sm"><input name="visibility" type="radio" className="accent-primary" /> Hidden</label>
          </div>
        </div>
      </aside>
    </section>
  );
}

function SettingsPage() {
  const sections = [
    { icon: Store, title: "Restaurant", text: "Brand, branch, opening hours, and service profile.", value: "Main branch" },
    { icon: Printer, title: "Printers", text: "Kitchen, bar, receipt, and station routing.", value: "6 online" },
    { icon: Shield, title: "Roles & Permissions", text: "RBAC rules for manager, cashier, waiter, kitchen, and inventory.", value: "9 roles" },
    { icon: KeyRound, title: "Security", text: "Session policy, future MFA, password rules, and audit log.", value: "Healthy" },
    { icon: TrendingUp, title: "Taxes", text: "Tax profiles, service charges, rounding, and receipt display.", value: "8.5%" },
    { icon: Palette, title: "Appearance", text: "Theme, density, sidebar behavior, and dashboard defaults.", value: "System" }
  ];

  return (
    <div className="space-y-5">
      <PageTop title="Settings" subtitle="Configure restaurant operations, devices, permissions, and system preferences." />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <article key={section.title} className="rounded-xl border border-border bg-card p-5 shadow-soft">
              <div className="flex items-start justify-between gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon size={20} />
                </span>
                <StatusBadge tone="neutral">{section.value}</StatusBadge>
              </div>
              <h2 className="mt-5 text-lg font-bold">{section.title}</h2>
              <p className="mt-2 text-sm text-foreground/60">{section.text}</p>
              <Button className="mt-5 w-full" variant="secondary">Manage</Button>
            </article>
          );
        })}
      </section>
      <section className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <h2 className="text-lg font-bold">Permission Matrix</h2>
          <div className="mt-4 overflow-hidden rounded-lg border border-border">
            {["Manager|Full access|Approved", "Cashier|POS, receipts, payments|Active", "Waiter|Tables and orders|Active", "Kitchen Staff|KDS and item status|Active"].map((row) => {
              const [role, access, status] = row.split("|");
              return (
                <div key={role} className="grid gap-3 border-b border-border p-4 text-sm last:border-b-0 md:grid-cols-[1fr_1.5fr_auto]">
                  <strong>{role}</strong>
                  <span className="text-foreground/60">{access}</span>
                  <StatusBadge tone="good">{status}</StatusBadge>
                </div>
              );
            })}
          </div>
        </article>
        <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <h2 className="text-lg font-bold">Device Health</h2>
          <div className="mt-4 space-y-3">
            {["POS Terminal 01|Online|good", "Kitchen Printer|Offline|danger", "Bar KDS|Online|good", "Receipt Printer|Low paper|warning"].map((row) => {
              const [device, status, tone] = row.split("|");
              return (
                <div key={device} className="flex items-center justify-between rounded-lg border border-border bg-background p-3">
                  <span className="text-sm font-semibold">{device}</span>
                  <StatusBadge tone={tone as Tone}>{status}</StatusBadge>
                </div>
              );
            })}
          </div>
        </article>
      </section>
    </div>
  );
}

function ProfilePage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  function handleSignOut() {
    logout();
    toast.success("Signed out");
    router.push("/auth/login");
  }

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-border bg-card p-5 shadow-soft">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 text-2xl font-bold text-primary">
              {user?.avatarInitials ?? "AM"}
            </span>
            <div>
              <h1 className="text-2xl font-bold">{user?.name ?? "Ava Morgan"}</h1>
              <p className="mt-1 text-sm text-foreground/60">{user?.email ?? "manager@rms.local"}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <StatusBadge tone="good">{user?.role ?? "Restaurant Manager"}</StatusBadge>
                <StatusBadge tone="neutral">Main branch</StatusBadge>
              </div>
            </div>
          </div>
          <Button variant="danger" onClick={handleSignOut}>
            <LogOut size={16} />
            Sign out
          </Button>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1fr_0.9fr]">
        <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <h2 className="text-lg font-bold">Account Details</h2>
          <div className="mt-5 grid gap-4">
            {[
              ["Full Name", user?.name ?? "Ava Morgan"],
              ["Email", user?.email ?? "manager@rms.local"],
              ["Active Role", user?.role ?? "Restaurant Manager"],
              ["Default Store", "Riverside Grill"]
            ].map(([label, value]) => (
              <label key={label} className="block text-sm font-semibold">
                {label}
                <input className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 font-normal outline-none focus:ring-2 focus:ring-primary/30" defaultValue={value} />
              </label>
            ))}
          </div>
          <Button className="mt-5">Save Profile</Button>
        </article>
        <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <h2 className="text-lg font-bold">Preferences</h2>
          <div className="mt-5 space-y-3">
            {[
              { icon: Bell, label: "Priority notifications", value: "Kitchen, inventory, VIP guests" },
              { icon: Clock, label: "Session timeout", value: "8 hours" },
              { icon: Palette, label: "Theme", value: "System default" },
              { icon: User, label: "Profile visibility", value: "Internal team only" }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-3 rounded-lg border border-border bg-background p-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon size={18} />
                  </span>
                  <div>
                    <p className="text-sm font-bold">{item.label}</p>
                    <p className="text-xs text-foreground/55">{item.value}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      </section>
    </div>
  );
}

function GenericModulePage({ module }: { module: string }) {
  const data = genericData[module] ?? { title: "Workspace", subtitle: "Mock-first frontend workspace.", primary: "Create", records: ["Sample record", "Mock service", "Backend contract", "Responsive state"] };

  return (
    <div className="space-y-5">
      <PageTop title={data.title} subtitle={data.subtitle} />
      <StatStrip
        stats={[
          { label: "Total", value: "128", tone: "primary" },
          { label: "Active", value: "84", tone: "good" },
          { label: "Pending", value: "12", tone: "warning" },
          { label: "Attention", value: "3", tone: "danger" }
        ]}
      />
      <Toolbar tabs={["Analytics", "Configuration"]} active="Analytics" onTab={() => undefined} action={<Button><Plus size={16} /> {data.primary}</Button>} />
      <section className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <h2 className="text-lg font-bold">Operational Cards</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {data.records.map((record, index) => (
              <div key={record} className="rounded-lg border border-border bg-background p-4">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">{index % 2 ? <Utensils size={18} /> : <Store size={18} />}</span>
                  <StatusBadge tone={index === 2 ? "warning" : "good"}>{index === 2 ? "Review" : "Active"}</StatusBadge>
                </div>
                <h3 className="mt-5 font-bold">{record}</h3>
                <p className="mt-1 text-sm text-foreground/55">Mock data prepared for future API integration.</p>
              </div>
            ))}
          </div>
        </article>
        <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <h2 className="text-lg font-bold">Workflow Health</h2>
          <div className="mt-5 space-y-4">
            {[["Service layer", "Ready", "good"], ["Validation", "Prepared", "neutral"], ["Mock events", "Active", "good"], ["Backend contract", "Draft", "warning"]].map(([label, value, tone]) => (
              <div key={label} className="flex items-center justify-between rounded-lg border border-border bg-background p-3">
                <span className="text-sm font-medium">{label}</span>
                <StatusBadge tone={tone as Tone}>{value}</StatusBadge>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
