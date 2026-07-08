export type Role =
  | "Super Admin"
  | "Restaurant Manager"
  | "Cashier"
  | "Waiter"
  | "Kitchen Staff"
  | "Bar Staff"
  | "Inventory Officer"
  | "Accountant"
  | "Store Keeper";

export type OrderStatus = "New" | "Preparing" | "Ready" | "Served" | "Paid";
export type TableStatus = "Available" | "Occupied" | "Reserved" | "Cleaning";
export type StockStatus = "Healthy" | "Low" | "Critical";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarInitials: string;
}

export interface Order {
  id: string;
  table: string;
  server: string;
  status: OrderStatus;
  items: string[];
  total: number;
  createdAt: string;
}

export interface RestaurantTable {
  id: string;
  label: string;
  seats: number;
  status: TableStatus;
  server?: string;
  bill?: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  unit: string;
  stock: number;
  par: number;
  status: StockStatus;
}

export interface DashboardMetric {
  label: string;
  value: string;
  change: string;
  tone: "good" | "warning" | "danger" | "neutral";
}

export interface ModuleSummary {
  title: string;
  description: string;
  href: string;
  stat: string;
  status: string;
}
