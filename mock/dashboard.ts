import type { DashboardMetric, InventoryItem, ModuleSummary, Order, RestaurantTable } from "@/types/rms";

export const dashboardMetrics: DashboardMetric[] = [
  { label: "Today's revenue", value: "$18,420", change: "+12.4%", tone: "good" },
  { label: "Active orders", value: "47", change: "8 urgent", tone: "warning" },
  { label: "Occupied tables", value: "31/42", change: "74% floor load", tone: "neutral" },
  { label: "Kitchen SLA", value: "11m", change: "-3m vs avg", tone: "good" }
];

export const salesSeries = [
  { hour: "10:00", revenue: 1200, orders: 8 },
  { hour: "11:00", revenue: 2100, orders: 14 },
  { hour: "12:00", revenue: 4300, orders: 29 },
  { hour: "13:00", revenue: 5200, orders: 35 },
  { hour: "14:00", revenue: 3900, orders: 24 },
  { hour: "15:00", revenue: 2800, orders: 18 },
  { hour: "16:00", revenue: 3600, orders: 22 },
  { hour: "17:00", revenue: 6100, orders: 41 }
];

export const recentOrders: Order[] = [
  { id: "ORD-1048", table: "T12", server: "Mia", status: "Preparing", items: ["Ribeye", "Caesar", "Still water"], total: 86, createdAt: "4 min ago" },
  { id: "ORD-1047", table: "T03", server: "Noah", status: "Ready", items: ["Margherita", "Negroni"], total: 42, createdAt: "8 min ago" },
  { id: "ORD-1046", table: "Bar 6", server: "Liam", status: "Paid", items: ["Old Fashioned", "Fries"], total: 31, createdAt: "12 min ago" },
  { id: "ORD-1045", table: "T21", server: "Emma", status: "New", items: ["Salmon", "Chardonnay"], total: 74, createdAt: "15 min ago" }
];

export const floorTables: RestaurantTable[] = [
  { id: "t-01", label: "T01", seats: 2, status: "Available" },
  { id: "t-02", label: "T02", seats: 4, status: "Occupied", server: "Mia", bill: 68 },
  { id: "t-03", label: "T03", seats: 4, status: "Reserved", server: "Noah" },
  { id: "t-04", label: "T04", seats: 6, status: "Cleaning" },
  { id: "t-05", label: "T05", seats: 2, status: "Occupied", server: "Emma", bill: 112 },
  { id: "t-06", label: "T06", seats: 8, status: "Available" }
];

export const inventoryAlerts: InventoryItem[] = [
  { id: "i-01", name: "Ribeye steaks", unit: "pcs", stock: 18, par: 40, status: "Low" },
  { id: "i-02", name: "Limes", unit: "kg", stock: 4, par: 15, status: "Critical" },
  { id: "i-03", name: "House red", unit: "bottles", stock: 11, par: 24, status: "Low" }
];

export const moduleSummaries: ModuleSummary[] = [
  { title: "POS", description: "Checkout, discounts, taxes, receipts, and split bills.", href: "/pos", stat: "$7.8k", status: "Open tabs" },
  { title: "Kitchen", description: "Live production queue with prep timers and ready calls.", href: "/kitchen", stat: "18", status: "In queue" },
  { title: "Inventory", description: "Stock levels, adjustments, waste, and movement history.", href: "/inventory", stat: "3", status: "Low stock" },
  { title: "Reservations", description: "Bookings, guest notes, table assignment, and calendar view.", href: "/reservations", stat: "26", status: "Today" }
];
