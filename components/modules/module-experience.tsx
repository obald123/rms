"use client";

import { SalesChart } from "@/components/dashboard/sales-chart";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn, roleToTargets } from "@/lib/utils";
import {
  AlertTriangle,
  Bell,
  Calendar,
  Check,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  Download,
  FileText,
  Grid2X2,
  KeyRound,
  LogOut,
  MapPin,
  Minus,
  MoreHorizontal,
  Package,
  Palette,
  Phone,
  Plus,
  Printer,
  Search,
  Settings,
  Shield,
  Sparkles,
  Store,
  Timer,
  Trash2,
  TrendingUp,
  Upload,
  User,
  UserPlus,
  Utensils,
  X
} from "lucide-react";
import { navigationItems } from "@/constants/navigation";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useAuthStore } from "@/store/auth.store";
import { QRCodeSVG } from "qrcode.react";
import { customerJourneySteps, useRestaurantFlowStore } from "@/store/restaurant-flow.store";
import { getTableTotal, QrTable, useTableWorkflowStore } from "@/store/table-workflow.store";
import { inventoryCategories, useInventoryStore } from "@/store/inventory.store";
import type { InventoryItem as InvItem } from "@/store/inventory.store";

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

interface PageBlueprint {
  title: string;
  purpose: string;
  users: string[];
  workflow: string[];
  rules: string[];
  primary: string;
  stats: Array<{ label: string; value: string; tone: string }>;
  records: Array<{ title: string; meta: string; status: string; value: string; tone: Tone }>;
  tableHeaders: string[];
  api: string[];
  events: string[];
  empty: string;
  validation: string;
}

const pageBlueprints: Record<string, PageBlueprint> = {
  waiter: {
    title: "Waiter Order Screen",
    purpose: "Let waiters select a table, search menu items, add modifiers, capture notes, and send orders to kitchen instantly.",
    users: ["Waiter", "Manager"],
    workflow: ["Select table", "Search menu", "Add items", "Add notes/modifiers", "Send order", "Kitchen receives instantly"],
    rules: ["A table is required before sending.", "Unavailable menu items cannot be added.", "Every modifier affects the running total."],
    primary: "Send Order",
    stats: [
      { label: "Open Tables", value: "18", tone: "primary" },
      { label: "Active Carts", value: "7", tone: "warning" },
      { label: "Avg Timer", value: "10m", tone: "neutral" },
      { label: "Ready Pickup", value: "5", tone: "good" }
    ],
    records: [
      { title: "Table A1 - Burger x2", meta: "Customer: Thabo | Dine In | No onions", status: "Draft", value: "$20", tone: "warning" },
      { title: "Table B4 - Pizza x1", meta: "Customer: Morgan | Dine In | Extra cheese", status: "Sent", value: "$12", tone: "good" },
      { title: "Takeaway - Fries x3", meta: "Customer: Walk-in | Collection counter", status: "Preparing", value: "$12", tone: "neutral" }
    ],
    tableHeaders: ["Order", "Customer", "Type", "Timer", "Total"],
    api: ["GET /tables/available", "GET /menu/items", "POST /orders", "POST /orders/:id/notes"],
    events: ["order.created", "kitchen.ticket.received", "table.status.changed"],
    empty: "No active waiter carts. Select a table to start an order.",
    validation: "Require table, item quantity greater than zero, and notes under 240 characters."
  },
  kitchen: {
    title: "Kitchen Display System",
    purpose: "Track new food tickets from pending to cooking, ready, and served with timers and chef ownership.",
    users: ["Kitchen Staff", "Manager"],
    workflow: ["New order arrives", "Chef accepts", "Cooking starts", "Ready notification", "Waiter serves"],
    rules: ["Priority orders stay pinned.", "Ready tickets notify waiters.", "Over-SLA tickets are highlighted."],
    primary: "Mark Ready",
    stats: [
      { label: "Pending", value: "9", tone: "primary" },
      { label: "Cooking", value: "14", tone: "warning" },
      { label: "Ready", value: "6", tone: "good" },
      { label: "Over SLA", value: "2", tone: "danger" }
    ],
    records: [
      { title: "Order #251 - Table A5", meta: "Burger x2, Fries x1 | Chef: Maya | 10 minutes", status: "Cooking", value: "10m", tone: "warning" },
      { title: "Order #252 - Table C2", meta: "Pizza x1, Salad x1 | Chef: Sipho", status: "Pending", value: "3m", tone: "neutral" },
      { title: "Order #253 - Table B7", meta: "Steak medium rare | Chef: Lina", status: "Ready", value: "Now", tone: "good" }
    ],
    tableHeaders: ["Ticket", "Items", "Chef", "Timer", "Priority"],
    api: ["GET /kitchen/tickets", "PUT /kitchen/tickets/:id/status", "POST /kitchen/tickets/:id/ready"],
    events: ["kitchen.ticket.created", "kitchen.ticket.status_changed", "waiter.notified"],
    empty: "No kitchen tickets in this lane.",
    validation: "Chef assignment is required before cooking can start."
  },
  bar: {
    title: "Bar Display",
    purpose: "Manage drink queues, bartender assignment, ready notifications, and served status.",
    users: ["Bar Staff", "Waiter", "Manager"],
    workflow: ["Drink ordered", "Appears in queue", "Bartender prepares", "Ready", "Served"],
    rules: ["Ready drinks notify assigned waiter.", "Age-restricted drinks require staff role permission."],
    primary: "Mark Drink Ready",
    stats: [
      { label: "Drink Queue", value: "14", tone: "primary" },
      { label: "Preparing", value: "6", tone: "warning" },
      { label: "Ready", value: "5", tone: "good" },
      { label: "Avg Prep", value: "4m", tone: "neutral" }
    ],
    records: [
      { title: "Negroni x2", meta: "Table B4 | Bartender: Leo", status: "Preparing", value: "3m", tone: "warning" },
      { title: "House Chardonnay", meta: "Table A1 | Waiter: John", status: "Ready", value: "2 glasses", tone: "good" },
      { title: "Mocktail Round", meta: "Table C8 | No alcohol", status: "Pending", value: "4 drinks", tone: "neutral" }
    ],
    tableHeaders: ["Drink", "Table", "Bartender", "Timer", "Status"],
    api: ["GET /bar/orders", "PUT /bar/orders/:id/status", "POST /bar/orders/:id/notify"],
    events: ["bar.drink.created", "bar.drink.ready", "waiter.notified"],
    empty: "No drinks waiting at the bar.",
    validation: "Bartender assignment is required for prepared status."
  },
  pos: {
    title: "POS / Cashier",
    purpose: "Review bills, apply discounts, take cash/card/mobile payments, split bills, and preview receipts.",
    users: ["Cashier", "Manager"],
    workflow: ["Open order", "Review items", "Apply discount", "Receive payment", "Print receipt", "Close order"],
    rules: ["Manager approval required for discounts above 15%.", "Paid orders close tables automatically."],
    primary: "Take Payment",
    stats: [
      { label: "Open Bills", value: "47", tone: "primary" },
      { label: "Cash", value: "$520", tone: "good" },
      { label: "Card", value: "$1.8k", tone: "neutral" },
      { label: "Split Bills", value: "5", tone: "warning" }
    ],
    records: [
      { title: "Bill #009 - Table A1", meta: "Burger x2, Fries x1 | Cash payment", status: "Unpaid", value: "$52", tone: "warning" },
      { title: "Bill #010 - Table B4", meta: "Pizza, Negroni | Split 2 ways", status: "Partial", value: "$43", tone: "neutral" },
      { title: "Bill #011 - Takeaway", meta: "Mobile money received", status: "Paid", value: "$18", tone: "good" }
    ],
    tableHeaders: ["Bill", "Items", "Payment", "Tax", "Total"],
    api: ["GET /pos/orders", "POST /payments", "POST /payments/split", "GET /receipts/:id"],
    events: ["payment.completed", "receipt.printed", "table.released"],
    empty: "No open bills for checkout.",
    validation: "Payment amount must equal grand total before closing."
  },
  inventory: {
    title: "Inventory Management",
    purpose: "Track ingredients, current stock, minimum stock, suppliers, expiry, history, and low-stock alerts.",
    users: ["Inventory Officer", "Manager", "Kitchen Staff"],
    workflow: ["Receive stock", "Store ingredients", "Kitchen consumes", "Stock reduces", "Manager alerted"],
    rules: ["Low stock alerts trigger below minimum.", "Expired ingredients cannot be issued to kitchen."],
    primary: "Adjust Stock",
    stats: [
      { label: "Ingredients", value: "186", tone: "primary" },
      { label: "Low Stock", value: "8", tone: "warning" },
      { label: "Critical", value: "2", tone: "danger" },
      { label: "Stock Value", value: "$42.6k", tone: "good" }
    ],
    records: [
      { title: "Chicken", meta: "Supplier: Prime Foods | Category: Protein | Expiry: 2026-07-15", status: "Healthy", value: "125kg", tone: "good" },
      { title: "Limes", meta: "Supplier: Fresh Market | Bar stock | Expiry: 2026-07-10", status: "Low", value: "4kg", tone: "danger" },
      { title: "Burger Buns", meta: "Supplier: Bakery Co. | Minimum 80 units", status: "Low", value: "54", tone: "warning" }
    ],
    tableHeaders: ["Ingredient", "Supplier", "Stock", "Minimum", "Expiry"],
    api: ["GET /inventory", "POST /inventory/adjustments", "GET /inventory/history", "POST /inventory/waste"],
    events: ["inventory.stock_decreased", "inventory.low_stock", "inventory.expired"],
    empty: "No ingredients match the current filters.",
    validation: "Adjustment reason and unit are required."
  },
  purchases: {
    title: "Purchase Orders",
    purpose: "Create supplier orders from low-stock alerts, receive goods, attach invoices, and update stock.",
    users: ["Inventory Officer", "Manager", "Accountant"],
    workflow: ["Low stock", "Create PO", "Send supplier", "Receive goods", "Stock updated"],
    rules: ["Receiving cannot exceed ordered quantity without manager approval.", "Invoices must match received stock."],
    primary: "Create PO",
    stats: [
      { label: "Open POs", value: "12", tone: "primary" },
      { label: "Due Today", value: "4", tone: "warning" },
      { label: "Received", value: "7", tone: "good" },
      { label: "Invoice Issues", value: "2", tone: "danger" }
    ],
    records: [
      { title: "PO-780 Prime Foods", meta: "Chicken, beef, bacon | Expected: 2026-07-09", status: "Receiving", value: "$4,820", tone: "warning" },
      { title: "PO-781 Fresh Market", meta: "Limes, herbs, salad greens", status: "Approved", value: "$1,240", tone: "good" },
      { title: "PO-782 Wine Cellar Co.", meta: "Invoice variance requires review", status: "Exception", value: "$3,410", tone: "danger" }
    ],
    tableHeaders: ["PO", "Supplier", "Expected", "Received", "Invoice"],
    api: ["GET /purchase-orders", "POST /purchase-orders", "POST /receiving", "POST /invoices"],
    events: ["purchase_order.created", "stock.received", "invoice.exception"],
    empty: "No purchase orders for this period.",
    validation: "Supplier, expected date, and at least one product are required."
  },
  customers: {
    title: "Customers",
    purpose: "Manage customer profiles, phone numbers, visits, favorite meals, loyalty points, and last visit.",
    users: ["Manager", "Cashier", "Waiter"],
    workflow: ["Customer visits", "Profile created", "Order history stored", "Loyalty updated", "Future marketing"],
    rules: ["Phone must be unique.", "Allergy notes show on waiter and kitchen screens."],
    primary: "Add Customer",
    stats: [
      { label: "Profiles", value: "8,420", tone: "primary" },
      { label: "Visits Today", value: "312", tone: "good" },
      { label: "VIP Guests", value: "6", tone: "warning" },
      { label: "Loyalty Points", value: "92k", tone: "neutral" }
    ],
    records: [
      { title: "Olivia Morgan", meta: "+27 72 555 0190 | Favorite: Beef steak | Last visit: Today", status: "VIP", value: "1,840 pts", tone: "good" },
      { title: "Daniel Singh", meta: "+27 82 220 4411 | Favorite: Pizza | Last visit: 3 days ago", status: "Gold", value: "920 pts", tone: "neutral" },
      { title: "Grace Lopez", meta: "+27 61 100 8822 | Favorite: Burger | QR signup", status: "New", value: "60 pts", tone: "warning" }
    ],
    tableHeaders: ["Customer", "Phone", "Visits", "Favorite", "Points"],
    api: ["GET /customers", "POST /customers", "GET /customers/:id/orders", "PUT /customers/:id/loyalty"],
    events: ["customer.created", "loyalty.points_added", "vip.arrived"],
    empty: "No customers found.",
    validation: "Name and valid phone number are required."
  },
  reservations: {
    title: "Reservations",
    purpose: "Manage booking calendar, guest count, arrival times, notes, status, check-in, and completion.",
    users: ["Manager", "Host", "Waiter"],
    workflow: ["Customer calls", "Reserve table", "Arrival", "Check in", "Dining", "Complete"],
    rules: ["Reserved tables cannot be assigned twice.", "Large parties require manager confirmation."],
    primary: "New Reservation",
    stats: [
      { label: "Today", value: "26", tone: "primary" },
      { label: "Confirmed", value: "18", tone: "good" },
      { label: "Waitlist", value: "5", tone: "warning" },
      { label: "Cancelled", value: "2", tone: "danger" }
    ],
    records: [
      { title: "Morgan Party", meta: "4 guests | Table VIP 2 | Anniversary note", status: "Confirmed", value: "18:30", tone: "good" },
      { title: "Singh Party", meta: "6 guests | Window request | Deposit paid", status: "Arrived", value: "19:00", tone: "neutral" },
      { title: "Lopez Party", meta: "2 guests | Patio | High chair", status: "Waitlist", value: "19:15", tone: "warning" }
    ],
    tableHeaders: ["Guest", "Count", "Arrival", "Table", "Status"],
    api: ["GET /reservations", "POST /reservations", "PUT /reservations/:id/check-in", "PUT /reservations/:id/status"],
    events: ["reservation.created", "reservation.arrived", "table.reserved"],
    empty: "No reservations for the selected date.",
    validation: "Guest name, phone, count, date, and time are required."
  },
  employees: {
    title: "Employees",
    purpose: "Create employees, assign roles, manage shifts, attendance, departments, and performance.",
    users: ["Manager", "Accountant"],
    workflow: ["Create employee", "Assign role", "Schedule", "Attendance", "Performance review"],
    rules: ["Only managers can edit permissions.", "Clock-out requires open cash/order handover checks."],
    primary: "Add Employee",
    stats: [
      { label: "Waiters", value: "12", tone: "primary" },
      { label: "Chefs", value: "4", tone: "good" },
      { label: "Cashiers", value: "2", tone: "neutral" },
      { label: "Late", value: "3", tone: "warning" }
    ],
    records: [
      { title: "John Waiter", meta: "Department: Floor | Shift: 14:00-22:00 | Tables: 8", status: "On Shift", value: "96%", tone: "good" },
      { title: "Maya Kitchen", meta: "Department: Kitchen | Station: Grill", status: "Station Lead", value: "91%", tone: "good" },
      { title: "Leo Cashier", meta: "Department: POS | Drawer #2", status: "Late", value: "12m", tone: "warning" }
    ],
    tableHeaders: ["Employee", "Department", "Shift", "Attendance", "Performance"],
    api: ["GET /employees", "POST /employees", "GET /shifts", "POST /attendance/clock"],
    events: ["employee.clocked_in", "shift.started", "performance.updated"],
    empty: "No employees match the selected department.",
    validation: "Name, role, department, and shift are required."
  },
  accounting: {
    title: "Accounting",
    purpose: "Track income, expenses, profit summaries, supplier invoices, cash variance, and settlements.",
    users: ["Accountant", "Manager"],
    workflow: ["Review sales", "Match payments", "Record expenses", "Reconcile drawer", "Export summary"],
    rules: ["Cash variance over $50 requires manager approval.", "Supplier invoice must match purchase order."],
    primary: "Add Expense",
    stats: [
      { label: "Income", value: "$18.4k", tone: "primary" },
      { label: "Expenses", value: "$4.2k", tone: "warning" },
      { label: "Profit", value: "$9.8k", tone: "good" },
      { label: "Variance", value: "$126", tone: "danger" }
    ],
    records: [
      { title: "Daily Settlement", meta: "Card, cash, mobile money | Drawer #2", status: "Reconciling", value: "$18,420", tone: "warning" },
      { title: "Prime Foods Invoice", meta: "Linked to PO-780", status: "Matched", value: "$4,820", tone: "good" },
      { title: "Cleaning Supplies", meta: "Petty cash expense", status: "Pending", value: "$126", tone: "neutral" }
    ],
    tableHeaders: ["Entry", "Type", "Status", "Owner", "Amount"],
    api: ["GET /accounting/summary", "POST /expenses", "POST /settlements", "GET /profit-loss"],
    events: ["payment.settled", "expense.created", "cash.variance_detected"],
    empty: "No accounting entries for this filter.",
    validation: "Amount, category, payment method, and reference are required."
  },
  notifications: {
    title: "Notifications",
    purpose: "Show unread/read operational alerts with priority filtering for kitchen, inventory, tables, and POS.",
    users: ["Manager", "Waiter", "Kitchen Staff", "Cashier", "Inventory Officer"],
    workflow: ["Kitchen ready", "Waiter notified", "Customer served", "Notification resolved"],
    rules: ["Critical alerts stay unread until acknowledged.", "Role-based alerts only show to relevant teams."],
    primary: "Create Alert",
    stats: [
      { label: "Unread", value: "18", tone: "primary" },
      { label: "Priority", value: "6", tone: "warning" },
      { label: "Resolved", value: "92", tone: "good" },
      { label: "Critical", value: "2", tone: "danger" }
    ],
    records: [
      { title: "Order #245 Ready", meta: "Kitchen to waiter John | Table A1", status: "Unread", value: "Now", tone: "good" },
      { title: "Low Stock: Chicken", meta: "Inventory below minimum threshold", status: "Critical", value: "125kg", tone: "danger" },
      { title: "VIP 2 Reserved", meta: "Reservation arriving in 15 minutes", status: "Priority", value: "18:30", tone: "warning" }
    ],
    tableHeaders: ["Notification", "Team", "Priority", "Time", "State"],
    api: ["GET /notifications", "PUT /notifications/:id/read", "POST /notifications", "GET /events/stream"],
    events: ["notification.created", "notification.read", "low_stock.alert"],
    empty: "No notifications in this filter.",
    validation: "Notification message and target role are required."
  }
};

export function ModuleExperience({ module }: { module: string }) {
  const user = useAuthStore((state) => state.user);
  const router = useRouter();
  const navItem = navigationItems.find((item) => item.href === `/${module}`);

  useEffect(() => {
    if (navItem && user && !navItem.roles.includes(user.role)) {
      toast.error(`Access denied. ${user.role} cannot access this page.`);
      router.push("/dashboard");
    }
  }, [module, user, navItem, router]);

  if (navItem && user && !navItem.roles.includes(user.role)) {
    return null;
  }

  if (module === "tables") return <TablesPage />;
  if (module === "orders") return <OrdersPage />;
  if (module === "reports") return <ReportsPage />;
  if (module === "stores") return <StoresPage />;
  if (module === "menu") return <MenuPage />;
  if (module === "settings") return <SettingsPage />;
  if (module === "profile") return <ProfilePage />;
  if (module === "waiter") return <WaiterPage />;
  if (module === "kitchen") return <KitchenOpsPage />;
  if (module === "bar") return <BarOpsPage />;
  if (module === "pos") return <PosPage />;
  if (module === "inventory") return <InventoryOpsPage />;
  if (module === "notifications") return <NotificationsOpsPage />;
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

const stepIcons: Record<string, React.ReactNode> = {
  "Customer Arrived": <UserPlus size={14} />,
  Greeted: <User size={14} />,
  "Table Assigned": <MapPin size={14} />,
  Seated: <User size={14} />,
  "Table Opened": <Plus size={14} />,
  "Order Taken": <FileText size={14} />,
  "Sent To Kitchen/Bar": <Utensils size={14} />,
  Accepted: <Check size={14} />,
  Preparing: <Timer size={14} />,
  Ready: <CheckCircle size={14} />,
  Notified: <Bell size={14} />,
  Served: <Utensils size={14} />,
  "Additional Items": <Plus size={14} />,
  "Bill Requested": <FileText size={14} />,
  "Payment Review": <Search size={14} />,
  Paid: <CheckCircle size={14} />,
  "Receipt Sent": <Printer size={14} />,
  Closed: <X size={14} />,
  "Inventory Updated": <Package size={14} />,
  "Reports Updated": <TrendingUp size={14} />,
  "Loyalty Updated": <Sparkles size={14} />,
  "Needs Cleaning": <Trash2 size={14} />,
  Available: <Circle size={14} />,
  "Customer Left": <LogOut size={14} />
};

function JourneyPanel({ module }: { module: string }) {
  const flow = useRestaurantFlowStore();
  const currentIndex = customerJourneySteps.indexOf(flow.currentStep);
  const visibleSteps = customerJourneySteps.slice(Math.max(0, currentIndex - 2), Math.min(customerJourneySteps.length, currentIndex + 4));
  const stationItems = flow.items.filter((item) =>
    module === "kitchen" ? item.station === "Kitchen" : module === "bar" ? item.station === "Bar" : true
  );

  return (
    <section className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
      <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">Connected Customer Journey</p>
            <h2 className="mt-1 text-xl font-bold">{flow.customerName} - Table {flow.table.id}</h2>
            <p className="mt-1 text-sm text-foreground/60">
              Current step: {flow.currentStep}. This same demo lifecycle feeds every department page.
            </p>
          </div>
          <StatusBadge tone={flow.table.status === "Available" ? "good" : flow.table.status === "Needs Cleaning" ? "warning" : "neutral"} icon={flow.table.status === "Available" ? <Circle size={12} /> : flow.table.status === "Needs Cleaning" ? <AlertTriangle size={12} /> : <Clock size={12} />}>
            {flow.table.status}
          </StatusBadge>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {visibleSteps.map((step) => {
            const index = customerJourneySteps.indexOf(step);
            const done = index < currentIndex;
            const active = index === currentIndex;
            return (
              <div key={step} className={cn("rounded-lg border p-3", active ? "border-primary bg-primary/10" : "border-border bg-background")}>
                <div className="flex items-center gap-2">
                  <span className={cn("flex h-7 w-7 items-center justify-center rounded-full", done || active ? "bg-primary text-primary-foreground" : "bg-muted text-foreground/55")}>
                    {stepIcons[step]}
                  </span>
                  <span className="text-sm font-semibold">{step}</span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <FlowActionButtons module={module} />
        </div>
      </article>

      <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
        <h2 className="text-lg font-bold">Active Order {flow.orderId}</h2>
        <div className="mt-4 space-y-3">
          {stationItems.map((item) => (
            <div key={item.id} className="rounded-lg border border-border bg-background p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold">{item.name} x{item.qty}</span>
                <StatusBadge tone={item.status === "Ready" || item.status === "Served" ? "good" : item.status === "Preparing" ? "warning" : "neutral"}>
                  {item.status}
                </StatusBadge>
              </div>
              <p className="mt-1 text-xs text-foreground/55">{item.station} - {item.type}{item.isNew ? " - new item only" : ""}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-lg bg-muted p-3 text-sm">
          <div className="flex justify-between"><span>Subtotal</span><strong>${flow.subtotal.toFixed(2)}</strong></div>
          <div className="mt-1 flex justify-between"><span>Tax</span><strong>${flow.tax.toFixed(2)}</strong></div>
          <div className="mt-1 flex justify-between"><span>Service</span><strong>${flow.serviceCharge.toFixed(2)}</strong></div>
          <div className="mt-2 flex justify-between border-t border-border pt-2 text-base"><span>Total</span><strong>${flow.total.toFixed(2)}</strong></div>
        </div>
      </article>
    </section>
  );
}

function FlowActionButtons({ module }: { module: string }) {
  const flow = useRestaurantFlowStore();
  const actions = [
    { label: "Assign & Seat", show: module === "tables" || module === "reservations", onClick: flow.assignTable },
    { label: "Send Order", show: module === "waiter" || module === "orders", onClick: flow.sendOrder },
    { label: "Kitchen Ready", show: module === "kitchen", onClick: flow.markKitchenReady },
    { label: "Bar Ready", show: module === "bar", onClick: flow.markBarReady },
    { label: "Serve Items", show: module === "waiter" || module === "orders", onClick: flow.serveItems },
    { label: "Add Items", show: module === "waiter" || module === "orders", onClick: flow.addAdditionalItems },
    { label: "Request Bill", show: module === "waiter" || module === "pos", onClick: flow.requestBill },
    { label: "Confirm Payment", show: module === "pos" || module === "accounting", onClick: flow.confirmPayment },
    { label: "Clean Table", show: module === "tables", onClick: flow.cleanTable },
    { label: "Reset Flow", show: true, onClick: flow.resetFlow, variant: "secondary" as const }
  ].filter((action) => action.show);

  return (
    <>
      {actions.map((action) => (
        <Button key={action.label} size="sm" variant={action.variant ?? "primary"} onClick={action.onClick}>
          {action.label}
        </Button>
      ))}
    </>
  );
}

function AuditLogPanel() {
  const { auditLog, notifications } = useRestaurantFlowStore();
  const user = useAuthStore((state) => state.user);
  const targets = roleToTargets(user?.role);
  const filteredNotifications = notifications.filter(
    (note) => targets.includes(note.target)
  );

  return (
    <section className="grid gap-5 xl:grid-cols-2">
      <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
        <h2 className="text-lg font-bold">Audit Log</h2>
        <div className="mt-4 max-h-80 space-y-3 overflow-auto pr-1">
          {auditLog.slice(0, 8).map((entry) => (
            <div key={entry.id} className="rounded-lg border border-border bg-background p-3 text-sm">
              <span className="font-mono text-xs text-foreground/50" suppressHydrationWarning>{entry.time}</span>
              <p className="mt-1 font-medium">{entry.message}</p>
            </div>
          ))}
        </div>
      </article>
      <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
        <h2 className="text-lg font-bold">Live Notifications</h2>
        <div className="mt-4 max-h-80 space-y-3 overflow-auto pr-1">
          {filteredNotifications.slice(0, 8).map((note) => (
            <div key={note.id} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background p-3 text-sm">
              <span className="flex-1">{note.message}</span>
              <StatusBadge tone={note.priority === "Critical" ? "danger" : note.priority === "High" ? "warning" : "neutral"}>{note.target}</StatusBadge>
            </div>
          ))}
        </div>
      </article>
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
  const flow = useRestaurantFlowStore();
  const tableWorkflow = useTableWorkflowStore();
  const selectedTable = tableWorkflow.tables.find((table) => table.id === tableWorkflow.selectedTableId);
  const liveCards = tableWorkflow.tables.map((table) => ({
    id: table.id,
    size: table.area,
    seats: `${table.seats} Person`,
    status: table.status,
    amount: `$${getTableTotal(table).toFixed(2)}`,
    tone: table.status === "Available" ? ("good" as Tone) : table.status === "Needs Cleaning" ? ("warning" as Tone) : table.status === "Reserved" ? ("neutral" as Tone) : ("danger" as Tone)
  }));

  return (
    <div className="space-y-5">
      <PageTop title="Tables" subtitle="Manage table configuration and view real-time status." />
      <JourneyPanel module="tables" />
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
          {liveCards.map((table) => (
            <button key={table.id} onClick={() => tableWorkflow.openTable(table.id)} className="rounded-xl border border-border bg-card p-4 text-left shadow-soft transition hover:-translate-y-0.5 hover:border-primary/50">
              <div className="flex items-start justify-between">
                <TableGlyph seats={table.seats} />
                <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold", toneSoft[table.tone])}>
                  {table.tone === "good" ? <Circle size={12} /> : table.tone === "warning" ? <AlertTriangle size={12} /> : table.tone === "neutral" ? <Calendar size={12} /> : <Utensils size={12} />}
                  {table.status}
                </span>
              </div>
              <div className="mt-5 flex items-center justify-between text-sm">
                <span>{table.size}</span>
                <span>{table.seats}</span>
                <span className="font-bold text-primary">{table.amount}</span>
              </div>
              <p className="mt-2 text-center text-sm font-bold">{table.id}</p>
            </button>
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
      <AuditLogPanel />
      {selectedTable && <TableDetailDrawer table={selectedTable} onClose={tableWorkflow.closeTable} />}
      {showAdd && <AddTableModal onClose={() => setShowAdd(false)} />}
    </div>
  );
}

function QrCode({ label, payload }: { label: string; payload: string }) {
  const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
  const fullUrl = `${baseUrl}${payload}`;
  return (
    <div className="rounded-lg border border-border bg-background p-3">
      <p className="text-sm font-bold">{label}</p>
      <div className="mt-3">
        <QRCodeSVG value={fullUrl} size={128} level="M" />
      </div>
      <p className="mt-3 break-all font-mono text-xs text-foreground/55">{fullUrl}</p>
    </div>
  );
}

function TableDetailDrawer({ table, onClose }: { table: QrTable; onClose: () => void }) {
  const workflow = useTableWorkflowStore();
  const flow = useRestaurantFlowStore();
  const food = table.items.filter((item) => item.type === "Food");
  const drinks = table.items.filter((item) => item.type === "Drink");

  function simulateOrderScan() {
    workflow.simulateOrderQrScan(table.id);
    flow.assignTable();
    flow.sendOrder();
    toast.success("Order QR scanned. Waiter assigned and Kitchen/Bar notified.");
  }

  function markPreparing() {
    workflow.markKitchenPreparing(table.id);
    toast.success("Kitchen order moved to Preparing");
  }

  function markDone() {
    workflow.markKitchenDone(table.id);
    flow.markKitchenReady();
    flow.markBarReady();
    toast.success("Kitchen done. Waiter notified for pickup.");
  }

  function simulateCheckoutScan() {
    workflow.simulateCheckoutQrScan(table.id);
    flow.requestBill();
    toast.success("Checkout QR scanned. Cashier notified.");
  }

  function confirmPaid() {
    workflow.confirmPaid(table.id);
    flow.confirmPayment();
    toast.success("Payment confirmed. Inventory notified and table needs cleaning.");
  }

  function markAvailable() {
    workflow.markAvailable(table.id);
    flow.cleanTable();
    toast.success("Table is available for the next customer.");
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-sm">
      <section className="h-full w-full max-w-3xl overflow-y-auto border-l border-border bg-background p-5 shadow-soft">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-primary">Table Details</p>
            <h2 className="mt-1 text-2xl font-bold">{table.name}</h2>
            <p className="mt-1 text-sm text-foreground/60">{table.area} - {table.seats} seats</p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge tone={table.status === "Available" ? "good" : table.status === "Needs Cleaning" ? "warning" : table.status === "Reserved" ? "neutral" : "danger"} icon={table.status === "Available" ? <Circle size={12} /> : table.status === "Needs Cleaning" ? <AlertTriangle size={12} /> : table.status === "Reserved" ? <Calendar size={12} /> : <Utensils size={12} />}>
              {table.status}
            </StatusBadge>
            <Button size="icon" variant="secondary" onClick={onClose} aria-label="Close table details">
              <X size={18} />
            </Button>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs font-bold uppercase text-foreground/55">Assigned Waiter</p>
            <p className="mt-2 text-lg font-bold">{table.assignedWaiter ?? "Auto assign on QR order"}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs font-bold uppercase text-foreground/55">Customer</p>
            <p className="mt-2 text-lg font-bold">{table.customer ?? table.reservation?.guest ?? "No active customer"}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs font-bold uppercase text-foreground/55">Bill Total</p>
            <p className="mt-2 text-lg font-bold">${getTableTotal(table).toFixed(2)}</p>
          </div>
        </div>

        {table.reservation && (
          <article className="mt-5 rounded-xl border border-border bg-card p-4">
            <h3 className="font-bold">Reservation</h3>
            <p className="mt-2 text-sm text-foreground/60">
              {table.reservation.guest}, {table.reservation.partySize} guests at {table.reservation.time}. {table.reservation.notes}
            </p>
          </article>
        )}

        <section className="mt-5 grid gap-5 xl:grid-cols-[1fr_0.9fr]">
          <article className="rounded-xl border border-border bg-card p-4">
            <h3 className="font-bold">Edit Table</h3>
            <div className="mt-4 grid gap-3">
              <input className="h-10 rounded-lg border border-border bg-background px-3 text-sm" defaultValue={table.name} onBlur={(event) => workflow.updateSelectedTable({ name: event.currentTarget.value })} />
              <input className="h-10 rounded-lg border border-border bg-background px-3 text-sm" defaultValue={table.area} onBlur={(event) => workflow.updateSelectedTable({ area: event.currentTarget.value })} />
              <select className="h-10 rounded-lg border border-border bg-background px-3 text-sm" defaultValue={table.status} onChange={(event) => workflow.updateSelectedTable({ status: event.currentTarget.value as QrTable["status"] })}>
                <option>Available</option>
                <option>Reserved</option>
                <option>In Use</option>
                <option>Needs Cleaning</option>
              </select>
            </div>
          </article>

          <article className="rounded-xl border border-border bg-card p-4">
            <h3 className="font-bold">Workflow Actions</h3>
            <div className="mt-4 grid gap-2">
              <Button onClick={simulateOrderScan}>Simulate Customer Order QR Scan</Button>
              <Button variant="secondary" onClick={markPreparing}>Kitchen: Mark Preparing</Button>
              <Button variant="secondary" onClick={markDone}>Kitchen: Mark Done</Button>
              <Button variant="secondary" onClick={simulateCheckoutScan}>Simulate Checkout QR Scan</Button>
              <Button variant="secondary" onClick={confirmPaid}>Confirm Customer Paid</Button>
              <Button variant="secondary" onClick={markAvailable}>Mark Cleaned & Available</Button>
            </div>
          </article>
        </section>

        <section className="mt-5 grid gap-5 md:grid-cols-2">
          <QrCode label="Order QR" payload={table.orderQr} />
          <QrCode label="Checkout QR" payload={table.checkoutQr} />
        </section>

        <section className="mt-5 grid gap-5 xl:grid-cols-2">
          <article className="rounded-xl border border-border bg-card p-4">
            <h3 className="font-bold">Food to Kitchen</h3>
            <div className="mt-3 space-y-2">
              {food.length ? food.map((item) => (
                <div key={item.id} className="flex justify-between rounded-lg bg-background p-3 text-sm">
                  <span>{item.name} x{item.qty}</span>
                  <strong>${(item.price * item.qty).toFixed(2)}</strong>
                </div>
              )) : <p className="text-sm text-foreground/55">No food items yet.</p>}
            </div>
          </article>
          <article className="rounded-xl border border-border bg-card p-4">
            <h3 className="font-bold">Drinks to Bar</h3>
            <div className="mt-3 space-y-2">
              {drinks.length ? drinks.map((item) => (
                <div key={item.id} className="flex justify-between rounded-lg bg-background p-3 text-sm">
                  <span>{item.name} x{item.qty}</span>
                  <strong>${(item.price * item.qty).toFixed(2)}</strong>
                </div>
              )) : <p className="text-sm text-foreground/55">No drink items yet.</p>}
            </div>
          </article>
        </section>

        <article className="mt-5 rounded-xl border border-border bg-card p-4">
          <h3 className="font-bold">QR Workflow Events</h3>
          <div className="mt-3 max-h-72 space-y-2 overflow-auto">
            {workflow.events.slice(0, 10).map((event) => (
              <div key={event.id} className="flex items-center justify-between gap-3 rounded-lg bg-background p-3 text-sm">
                <span>{event.message}</span>
                <StatusBadge tone={event.priority === "Critical" ? "danger" : event.priority === "High" ? "warning" : "neutral"}>{event.target}</StatusBadge>
              </div>
            ))}
          </div>
        </article>
      </section>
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
  const flow = useRestaurantFlowStore();
  const liveOrder = {
    id: `#${flow.orderId}`,
    table: `Table No: ${flow.table.id}`,
    date: "2026-07-08",
    time: "Live",
    status: flow.currentStep,
    amount: `$${flow.total.toFixed(2)}`,
    tone: flow.currentStep === "Paid" || flow.currentStep === "Reports Updated" ? ("good" as Tone) : ("warning" as Tone)
  };
  const filtered = useMemo(() => {
    const orders = [liveOrder, ...orderCards];
    return tab === "All" ? orders : orders.filter((order) => order.status === tab);
  }, [tab, flow.currentStep, flow.total]);

  return (
    <div className="space-y-5">
      <PageTop title="Orders" subtitle="Manage all orders of the restaurant." />
      <JourneyPanel module="orders" />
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
      <AuditLogPanel />
    </div>
  );
}

function ReportsPage() {
  const flow = useRestaurantFlowStore();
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
            ["Revenue", `$${(532000 + flow.salesTotal).toLocaleString()}`, "18%"],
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
      <AuditLogPanel />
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

function WaiterPage() {
  const workflow = useTableWorkflowStore();
  const activeTable = workflow.tables.find((table) => table.status === "In Use") ?? workflow.tables[0];
  const menu = [
    { name: "Burger", type: "Food", price: 8 },
    { name: "Pizza", type: "Food", price: 12 },
    { name: "Fries", type: "Food", price: 4 },
    { name: "House Lemonade", type: "Drink", price: 3 }
  ];

  return (
    <div className="space-y-5">
      <PageTop title="Waiter Ordering" subtitle="Open tables, take orders, add notes, and send food to Kitchen and drinks to Bar." />
      <JourneyPanel module="waiter" />
      <section className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr_0.85fr]">
        <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <h2 className="text-lg font-bold">Tables</h2>
          <div className="mt-4 space-y-3">
            {workflow.tables.map((table) => (
              <button key={table.id} onClick={() => workflow.openTable(table.id)} className="flex w-full items-center justify-between rounded-lg border border-border bg-background p-3 text-left">
                <span>
                  <span className="block font-bold">{table.name}</span>
                  <span className="text-xs text-foreground/55">{table.seats} seats - {table.area}</span>
                </span>
                <StatusBadge tone={table.status === "Available" ? "good" : table.status === "Needs Cleaning" ? "warning" : "neutral"} icon={table.status === "Available" ? <Circle size={12} /> : table.status === "Needs Cleaning" ? <AlertTriangle size={12} /> : <Calendar size={12} />}>{table.status}</StatusBadge>
              </button>
            ))}
          </div>
        </article>
        <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Menu Search</h2>
            <div className="flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm text-foreground/55"><Search size={16} /> Search menu</div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {menu.map((item) => (
              <div key={item.name} className="rounded-lg border border-border bg-background p-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold">{item.name}</span>
                  <StatusBadge tone={item.type === "Food" ? "warning" : "neutral"}>{item.type}</StatusBadge>
                </div>
                <p className="mt-4 text-2xl font-bold">${item.price}</p>
                <Button className="mt-4 w-full" size="sm" variant="secondary" onClick={() => workflow.simulateOrderQrScan(activeTable.id)}>Add to {activeTable.id}</Button>
              </div>
            ))}
          </div>
        </article>
        <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <h2 className="text-lg font-bold">Running Order</h2>
          <p className="mt-1 text-sm text-foreground/55">{activeTable.name} - {activeTable.assignedWaiter ?? "No waiter assigned"}</p>
          <div className="mt-4 space-y-3">
            {activeTable.items.map((item) => (
              <div key={item.id} className="flex justify-between rounded-lg bg-background p-3 text-sm">
                <span>{item.name} x{item.qty}</span>
                <strong>${(item.qty * item.price).toFixed(2)}</strong>
              </div>
            ))}
          </div>
          <textarea className="mt-4 h-24 w-full rounded-lg border border-border bg-background p-3 text-sm" defaultValue="No onions. Serve drinks first." />
          <Button className="mt-4 w-full" onClick={() => workflow.simulateOrderQrScan(activeTable.id)}>Send to Kitchen / Bar</Button>
        </article>
      </section>
    </div>
  );
}

function KitchenOpsPage() {
  const workflow = useTableWorkflowStore();
  const tickets = workflow.tables.filter((table) => table.items.some((item) => item.type === "Food"));

  return (
    <div className="space-y-5">
      <PageTop title="Kitchen Display" subtitle="Food tickets from waiter and QR ordering, grouped by production status." />
      <JourneyPanel module="kitchen" />
      <section className="grid gap-4 xl:grid-cols-3">
        {["Pending", "Preparing", "Done"].map((lane) => (
          <article key={lane} className="rounded-xl border border-border bg-card p-4 shadow-soft">
            <h2 className="text-lg font-bold">{lane}</h2>
            <div className="mt-4 space-y-3">
              {tickets.filter((table) => lane === "Pending" ? table.orderStatus === "Pending" : table.orderStatus === lane).map((table) => (
                <div key={table.id} className="rounded-lg border border-border bg-background p-4">
                  <div className="flex justify-between gap-3">
                    <strong>{table.name}</strong>
                    <StatusBadge tone={table.orderStatus === "Done" ? "good" : table.orderStatus === "Preparing" ? "warning" : "neutral"} icon={table.orderStatus === "Done" ? <Check size={12} /> : table.orderStatus === "Preparing" ? <Timer size={12} /> : <Clock size={12} />}>{table.orderStatus}</StatusBadge>
                  </div>
                  <p className="mt-2 text-sm text-foreground/55">{table.items.filter((item) => item.type === "Food").map((item) => `${item.name} x${item.qty}`).join(", ")}</p>
                  <div className="mt-4 flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => workflow.markKitchenPreparing(table.id)}>Preparing</Button>
                    <Button size="sm" onClick={() => workflow.markKitchenDone(table.id)}>Done</Button>
                  </div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </section>
      <AuditLogPanel />
    </div>
  );
}

function BarOpsPage() {
  const workflow = useTableWorkflowStore();
  const drinkTables = workflow.tables.filter((table) => table.items.some((item) => item.type === "Drink"));

  return (
    <div className="space-y-5">
      <PageTop title="Bar Display" subtitle="Drink queue, preparation status, bartender handoff, and waiter pickup alerts." />
      <JourneyPanel module="bar" />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {drinkTables.map((table) => (
          <article key={table.id} className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{table.name}</h2>
              <StatusBadge tone={table.orderStatus === "Done" ? "good" : "warning"} icon={table.orderStatus === "Done" ? <Check size={12} /> : <Timer size={12} />}>{table.orderStatus}</StatusBadge>
            </div>
            <div className="mt-4 space-y-2">
              {table.items.filter((item) => item.type === "Drink").map((item) => (
                <div key={item.id} className="flex justify-between rounded-lg bg-background p-3 text-sm">
                  <span>{item.name} x{item.qty}</span>
                  <strong>${(item.price * item.qty).toFixed(2)}</strong>
                </div>
              ))}
            </div>
            <Button className="mt-4 w-full" onClick={() => workflow.markKitchenDone(table.id)}>Ready & Notify Waiter</Button>
          </article>
        ))}
      </section>
    </div>
  );
}

function PosPage() {
  const workflow = useTableWorkflowStore();
  const bills = workflow.tables.filter((table) => table.items.length > 0);
  const selected = bills[0];

  return (
    <div className="space-y-5">
      <PageTop title="POS Checkout" subtitle="Review active table bills, apply charges, confirm payment, and release tables for cleaning." />
      <JourneyPanel module="pos" />
      <section className="grid gap-5 xl:grid-cols-[1fr_0.85fr]">
        <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <h2 className="text-lg font-bold">Open Bills</h2>
          <div className="mt-4 space-y-3">
            {bills.map((table) => (
              <div key={table.id} className="flex items-center justify-between rounded-lg border border-border bg-background p-4">
                <span>
                  <strong className="block">{table.name}</strong>
                  <span className="text-xs text-foreground/55">{table.items.length} items - {table.orderStatus}</span>
                </span>
                <div className="flex items-center gap-3">
                  <strong>${getTableTotal(table).toFixed(2)}</strong>
                  <Button size="sm" onClick={() => workflow.simulateCheckoutQrScan(table.id)}>Bill</Button>
                </div>
              </div>
            ))}
          </div>
        </article>
        {selected && (
          <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <h2 className="text-lg font-bold">Receipt Preview</h2>
            <div className="mt-4 space-y-2">
              {selected.items.map((item) => <div key={item.id} className="flex justify-between text-sm"><span>{item.name} x{item.qty}</span><span>${(item.price * item.qty).toFixed(2)}</span></div>)}
            </div>
            <div className="mt-4 border-t border-border pt-4 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><strong>${getTableTotal(selected).toFixed(2)}</strong></div>
              <div className="mt-2 flex justify-between"><span>Tax</span><strong>${(getTableTotal(selected) * 0.08).toFixed(2)}</strong></div>
              <div className="mt-2 flex justify-between"><span>Service</span><strong>${(getTableTotal(selected) * 0.1).toFixed(2)}</strong></div>
            </div>
            <Button className="mt-5 w-full" onClick={() => workflow.confirmPaid(selected.id)}>Confirm Payment</Button>
          </article>
        )}
      </section>
    </div>
  );
}

function InventoryOpsPage() {
  const { items, addItem, updateItem, deleteItem } = useInventoryStore();
  const [category, setCategory] = useState("All");
  const [showAdd, setShowAdd] = useState(false);
  const [editItem, setEditItem] = useState<InvItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = category === "All" ? items : items.filter((i) => i.category === category);
  const totalValue = items.reduce((sum, i) => sum + i.stock * i.price, 0);
  const critical = items.filter((i) => i.status === "Critical").length;
  const low = items.filter((i) => i.status === "Low").length;

  const toneMap: Record<string, Tone> = { Healthy: "good", Low: "warning", Critical: "danger" };

  return (
    <div className="space-y-5">
      <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-soft md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Inventory</h1>
          <p className="mt-1 text-sm text-foreground/55">Manage stock levels, categories, suppliers, and par levels.</p>
        </div>
        <Button onClick={() => setShowAdd(true)}><Plus size={16} /> Add Item</Button>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        {[
          { label: "Total Items", value: items.length, tone: "primary" as const },
          { label: "Stock Value", value: `$${totalValue.toFixed(0)}`, tone: "neutral" as const },
          { label: "Low Stock", value: low, tone: "warning" as const },
          { label: "Critical", value: critical, tone: "danger" as const },
        ].map((stat) => (
          <article key={stat.label} className={cn("rounded-xl border border-border bg-card p-4 shadow-soft", stat.tone === "primary" && "bg-primary text-primary-foreground")}>
            <p className={cn("text-sm font-semibold", stat.tone === "primary" ? "text-primary-foreground/85" : "text-foreground/70")}>{stat.label}</p>
            <p className={cn("mt-3 text-3xl font-bold", stat.tone !== "primary" && toneText[stat.tone])}>{stat.value}</p>
          </article>
        ))}
      </section>

      <div className="flex flex-wrap gap-2">
        {["All", ...inventoryCategories].map((cat) => (
          <button key={cat} onClick={() => setCategory(cat)} className={cn("rounded-lg px-4 py-2 text-sm font-semibold transition", category === cat ? "bg-primary text-primary-foreground" : "bg-card text-foreground/70 hover:bg-muted border border-border")}>
            {cat}
          </button>
        ))}
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((item) => (
          <article key={item.id} className="rounded-xl border border-border bg-card p-4 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h3 className="font-bold truncate">{item.name}</h3>
                <p className="mt-1 text-xs text-foreground/55">{item.category} &middot; {item.supplier}</p>
              </div>
              <StatusBadge tone={toneMap[item.status] as Tone}>{item.status}</StatusBadge>
            </div>
            <div className="mt-4 flex items-end justify-between">
              <div>
                <p className="text-2xl font-bold">{item.stock} <span className="text-sm font-normal text-foreground/55">{item.unit}</span></p>
                <p className="mt-1 text-xs text-foreground/55">Par: {item.par} &middot; ${item.price.toFixed(2)}/{item.unit}</p>
              </div>
            </div>
            <div className="mt-4 h-2 rounded-full bg-muted">
              <div className="h-2 rounded-full" style={{ width: `${Math.min(100, (item.stock / item.par) * 100)}%`, background: item.status === "Critical" ? "hsl(var(--danger))" : item.status === "Low" ? "hsl(var(--warning))" : "hsl(var(--primary))" }} />
            </div>
            <div className="mt-4 flex gap-2">
              <Button size="sm" variant="secondary" className="flex-1" onClick={() => setEditItem(item)}>Edit</Button>
              <Button size="sm" variant="danger" className="flex-1" onClick={() => setDeleteId(item.id)}>Delete</Button>
            </div>
          </article>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full rounded-xl border border-border bg-card p-8 text-center text-sm text-foreground/55">
            No items in this category.
          </div>
        )}
      </section>

      {showAdd && (
        <InventoryFormModal
          title="Add Inventory Item"
          onSave={(data) => { addItem(data); setShowAdd(false); }}
          onClose={() => setShowAdd(false)}
        />
      )}
      {editItem && (
        <InventoryFormModal
          title="Edit Inventory Item"
          initial={editItem}
          onSave={(data) => { updateItem(editItem.id, data); setEditItem(null); }}
          onClose={() => setEditItem(null)}
        />
      )}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm">
          <section className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-soft">
            <h2 className="text-lg font-bold">Delete Item</h2>
            <p className="mt-3 text-sm text-foreground/60">Are you sure you want to delete this inventory item? This action cannot be undone.</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Button>
              <Button variant="danger" onClick={() => { deleteItem(deleteId); setDeleteId(null); }}>Delete</Button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function InventoryFormModal({ title, initial, onSave, onClose }: {
  title: string;
  initial?: InvItem;
  onSave: (data: Omit<InvItem, "id" | "status">) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState(initial?.category ?? inventoryCategories[0]);
  const [unit, setUnit] = useState(initial?.unit ?? "kg");
  const [stock, setStock] = useState(String(initial?.stock ?? ""));
  const [par, setPar] = useState(String(initial?.par ?? ""));
  const [price, setPrice] = useState(String(initial?.price ?? ""));
  const [supplier, setSupplier] = useState(initial?.supplier ?? "");

  function handleSubmit() {
    if (!name || !stock || !par || !price) return;
    onSave({
      name, category: category as typeof inventoryCategories[number],
      unit, stock: Number(stock), par: Number(par), price: Number(price), supplier,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm">
      <section className="w-full max-w-lg rounded-xl border border-border bg-card p-6 shadow-soft">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <h2 className="text-xl font-bold">{title}</h2>
          <button onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>
        <div className="mt-5 space-y-4">
          <label className="block text-sm font-semibold">
            Name <input className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30" value={name} onChange={(e) => setName(e.target.value)} placeholder="Item name" />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block text-sm font-semibold">
              Category
              <select className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30" value={category} onChange={(e) => setCategory(e.target.value)}>
                {inventoryCategories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="block text-sm font-semibold">
              Unit
              <select className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30" value={unit} onChange={(e) => setUnit(e.target.value)}>
                {["kg", "g", "litres", "pcs", "bottles", "bags", "boxes"].map((u) => <option key={u}>{u}</option>)}
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <label className="block text-sm font-semibold">
              Stock on Hand <input type="number" className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="0" min="0" />
            </label>
            <label className="block text-sm font-semibold">
              Par Level <input type="number" className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30" value={par} onChange={(e) => setPar(e.target.value)} placeholder="0" min="1" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <label className="block text-sm font-semibold">
              Price per Unit ($) <input type="number" step="0.01" className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" min="0" />
            </label>
            <label className="block text-sm font-semibold">
              Supplier <input className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30" value={supplier} onChange={(e) => setSupplier(e.target.value)} placeholder="Supplier name" />
            </label>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit}>{initial ? "Save Changes" : "Add Item"}</Button>
        </div>
      </section>
    </div>
  );
}

function NotificationsOpsPage() {
  const workflow = useTableWorkflowStore();
  const flow = useRestaurantFlowStore();
  const user = useAuthStore((state) => state.user);
  const targets = roleToTargets(user?.role);

  const notices = [
    ...workflow.events
      .filter((event) => targets.includes(event.target))
      .map((event) => ({ id: event.id, message: event.message, priority: event.priority, target: event.target })),
    ...flow.notifications
      .filter((note) => targets.includes(note.target))
      .map((note) => ({ id: note.id, message: note.message, priority: note.priority, target: note.target }))
  ];

  return (
    <div className="space-y-5">
      <PageTop title="Notification Center" subtitle="Unread operational alerts filtered by your role." />
      <section className="grid gap-4 md:grid-cols-4">
        {targets.slice(0, 4).map((target) => (
          <article key={target} className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <p className="text-sm text-foreground/55">{target}</p>
            <p className="mt-3 text-3xl font-bold">{notices.filter((notice) => notice.target === target).length}</p>
          </article>
        ))}
      </section>
      <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
        <h2 className="text-lg font-bold">Live Alerts</h2>
        <div className="mt-4 space-y-3">
          {notices.slice(0, 14).map((notice) => (
            <div key={notice.id} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background p-3 text-sm">
              <span className="flex-1">{notice.message}</span>
              <StatusBadge tone={notice.priority === "Critical" ? "danger" : notice.priority === "High" ? "warning" : "neutral"}>{notice.target}</StatusBadge>
            </div>
          ))}
        </div>
      </article>
    </div>
  );
}

function GenericModulePage({ module }: { module: string }) {
  const data =
    pageBlueprints[module] ??
    pageBlueprints.waiter;
  const flow = useRestaurantFlowStore();
  const tableWorkflow = useTableWorkflowStore();
  const activeQrTables = tableWorkflow.tables.filter((table) => table.orderStatus !== "None");
  const flowStats =
    module === "pos"
      ? [
          { label: "Bill Total", value: `$${flow.total.toFixed(2)}`, tone: "primary" },
          { label: "Tax", value: `$${flow.tax.toFixed(2)}`, tone: "neutral" },
          { label: "Service", value: `$${flow.serviceCharge.toFixed(2)}`, tone: "warning" },
          { label: "Table", value: flow.table.status, tone: flow.table.status === "Needs Cleaning" ? "warning" : "good" }
        ]
      : module === "inventory"
        ? [
            { label: "Updated Items", value: String(flow.inventoryUpdates.length), tone: "primary" },
            { label: "Burger Patties", value: `${flow.inventoryUpdates[0]?.after ?? 48}`, tone: "good" },
            { label: "Potatoes", value: `${flow.inventoryUpdates[1]?.after ?? 35}kg`, tone: "warning" },
            { label: "Auto Sync", value: flow.currentStep === "Reports Updated" ? "Done" : "Pending", tone: flow.currentStep === "Reports Updated" ? "good" : "warning" }
          ]
        : module === "customers"
          ? [
              { label: "Customer", value: flow.customerName.split(" ")[0], tone: "primary" },
              { label: "Loyalty", value: `${flow.loyaltyPoints} pts`, tone: "good" },
              { label: "Visits", value: "8", tone: "neutral" },
              { label: "Last Order", value: `$${flow.total.toFixed(0)}`, tone: "warning" }
            ]
        : module === "kitchen"
          ? [
              { label: "QR Pending", value: String(activeQrTables.filter((table) => table.orderStatus === "Pending").length), tone: "primary" },
              { label: "Preparing", value: String(activeQrTables.filter((table) => table.orderStatus === "Preparing").length), tone: "warning" },
              { label: "Done", value: String(activeQrTables.filter((table) => table.orderStatus === "Done").length), tone: "good" },
              { label: "Waiter Alerts", value: String(tableWorkflow.events.filter((event) => event.target === "Waiter").length), tone: "neutral" }
            ]
          : module === "notifications"
            ? [
                { label: "QR Events", value: String(tableWorkflow.events.length), tone: "primary" },
                { label: "Waiter", value: String(tableWorkflow.events.filter((event) => event.target === "Waiter").length), tone: "warning" },
                { label: "Cashier", value: String(tableWorkflow.events.filter((event) => event.target === "Cashier").length), tone: "good" },
                { label: "Inventory", value: String(tableWorkflow.events.filter((event) => event.target === "Inventory").length), tone: "neutral" }
              ]
            : data.stats;
  const flowRecords =
    module === "notifications"
      ? flow.notifications.slice(0, 3).map((note) => ({
          title: note.message,
          meta: `Priority: ${note.priority} | Read: ${note.read ? "Yes" : "No"}`,
          status: note.priority,
          value: "Live",
          tone: note.priority === "Critical" ? ("danger" as Tone) : note.priority === "High" ? ("warning" as Tone) : ("neutral" as Tone)
        }))
      : module === "inventory"
        ? flow.inventoryUpdates.map((item) => ({
            title: item.ingredient,
            meta: `Before ${item.before}${item.unit} | After ${item.after}${item.unit}`,
            status: item.before === item.after ? "Waiting" : "Reduced",
            value: `${item.after}${item.unit}`,
            tone: item.before === item.after ? ("warning" as Tone) : ("good" as Tone)
          }))
      : module === "pos"
          ? [
              { title: `Bill for Table ${flow.table.id}`, meta: `${flow.items.length} items | Cash, card, mobile, split supported`, status: flow.currentStep, value: `$${flow.total.toFixed(2)}`, tone: "warning" as Tone },
              { title: "Tax and Service Charge", meta: `Tax $${flow.tax.toFixed(2)} | Service $${flow.serviceCharge.toFixed(2)}`, status: "Calculated", value: `$${(flow.tax + flow.serviceCharge).toFixed(2)}`, tone: "neutral" as Tone }
            ]
          : module === "kitchen"
            ? activeQrTables.map((table) => ({
                title: `${table.name} QR Order`,
                meta: table.items.filter((item) => item.type === "Food").map((item) => `${item.name} x${item.qty}`).join(", ") || "Waiting for food items",
                status: table.orderStatus,
                value: table.assignedWaiter ?? "Unassigned",
                tone: table.orderStatus === "Done" ? ("good" as Tone) : table.orderStatus === "Preparing" ? ("warning" as Tone) : ("neutral" as Tone)
              }))
          : module === "bar"
            ? activeQrTables.map((table) => ({
                title: `${table.name} Drink Queue`,
                meta: table.items.filter((item) => item.type === "Drink").map((item) => `${item.name} x${item.qty}`).join(", ") || "Waiting for drinks",
                status: table.orderStatus,
                value: table.assignedWaiter ?? "Unassigned",
                tone: table.orderStatus === "Done" ? ("good" as Tone) : ("warning" as Tone)
              }))
          : module === "notifications"
            ? tableWorkflow.events.slice(0, 3).map((event) => ({
                title: event.message,
                meta: `Target: ${event.target} | Priority: ${event.priority}`,
                status: event.target,
                value: "QR",
                tone: event.priority === "Critical" ? ("danger" as Tone) : event.priority === "High" ? ("warning" as Tone) : ("neutral" as Tone)
              }))
          : data.records;

  return (
    <div className="space-y-5">
      <header className="rounded-xl border border-border bg-card p-5 shadow-soft">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">RMS / {data.title}</p>
            <h1 className="mt-2 text-2xl font-bold md:text-3xl">{data.title}</h1>
            <p className="mt-2 max-w-4xl text-sm text-foreground/60">{data.purpose}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {data.users.map((user) => (
                <StatusBadge key={user} tone="neutral">{user}</StatusBadge>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary"><Download size={16} /> Export</Button>
            <Button><Plus size={16} /> {data.primary}</Button>
          </div>
        </div>
      </header>

      <JourneyPanel module={module} />
      <StatStrip stats={flowStats} />
      <Toolbar tabs={["Live View", "Configuration", "Audit"]} active="Live View" onTab={() => undefined} action={<Button variant="secondary"><Grid2X2 size={16} /> Sort</Button>} />

      <section className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold">Operational Cards</h2>
              <p className="text-sm text-foreground/55">Realistic demo data for daily restaurant work.</p>
            </div>
            <div className="flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm text-foreground/55">
              <Search size={16} />
              Search, filter, sort
            </div>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {flowRecords.map((record) => (
              <div key={record.title} className="rounded-lg border border-border bg-background p-4">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Utensils size={18} /></span>
                  <StatusBadge tone={record.tone}>{record.status}</StatusBadge>
                </div>
                <h3 className="mt-5 font-bold">{record.title}</h3>
                <p className="mt-1 text-sm text-foreground/55">{record.meta}</p>
                <p className="mt-4 text-xl font-bold">{record.value}</p>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <h2 className="text-lg font-bold">Real-World Workflow</h2>
          <div className="mt-5 space-y-3">
            {data.workflow.map((step, index) => (
              <div key={step} className="flex items-center gap-3 rounded-lg border border-border bg-background p-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">{index + 1}</span>
                <span className="text-sm font-medium">{step}</span>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <article className="overflow-hidden rounded-xl border border-border bg-card shadow-soft">
          <div className="border-b border-border p-5">
            <h2 className="text-lg font-bold">Data Table</h2>
            <p className="text-sm text-foreground/55">Includes pagination-ready structure and keyboard-friendly rows.</p>
          </div>
          <div className="overflow-x-auto">
            <div className="grid min-w-[760px] grid-cols-5 gap-3 bg-muted px-5 py-3 text-xs font-bold uppercase text-foreground/55">
              {data.tableHeaders.map((header) => <span key={header}>{header}</span>)}
            </div>
            {flowRecords.map((record, index) => (
              <div key={`${record.title}-row`} className="grid min-w-[760px] grid-cols-5 gap-3 border-t border-border px-5 py-4 text-sm">
                <span className="font-semibold">{record.title}</span>
                <span className="text-foreground/60">{record.meta.split("|")[0]}</span>
                <StatusBadge tone={record.tone}>{record.status}</StatusBadge>
                <span>{index === 0 ? "Today" : `${index + 4} min ago`}</span>
                <span className="font-bold">{record.value}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-border p-4 text-sm text-foreground/60">
            <span>Page 1 of 4</span>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary">Previous</Button>
              <Button size="sm" variant="secondary">Next</Button>
            </div>
          </div>
        </article>

        <div className="space-y-5">
          <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <h2 className="text-lg font-bold">Business Rules & Validation</h2>
            <div className="mt-4 space-y-3">
              {data.rules.map((rule) => (
                <div key={rule} className="flex gap-3 rounded-lg bg-background p-3 text-sm">
                  <Check className="mt-0.5 shrink-0 text-success" size={16} />
                  <span>{rule}</span>
                </div>
              ))}
              <div className="rounded-lg border border-border bg-background p-3 text-sm">
                <strong>Validation:</strong> <span className="text-foreground/60">{data.validation}</span>
              </div>
            </div>
          </article>

          <article className="rounded-xl border border-border bg-card p-5 shadow-soft">
            <h2 className="text-lg font-bold">Live Event Routing</h2>
            <div className="mt-4 grid gap-3">
              {data.events.map((event) => (
                <div key={event} className="flex items-center justify-between rounded-lg border border-border bg-background p-3">
                  <span className="font-mono text-sm">{event}</span>
                  <StatusBadge tone="good">Active</StatusBadge>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>
      <AuditLogPanel />
    </div>
  );
}
