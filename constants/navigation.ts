import type { Role } from "@/types/rms";
import {
  BadgeDollarSign,
  BarChart3,
  Bell,
  CalendarDays,
  ChefHat,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Package,
  ReceiptText,
  Settings,
  ShoppingCart,
  Store,
  StoreIcon,
  Table2,
  Users,
  Utensils,
  ClipboardPenLine
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  roles: Role[];
}

const all: Role[] = ["Super Admin", "Restaurant Manager"];
const allStaff: Role[] = ["Super Admin", "Restaurant Manager", "Waiter", "Cashier", "Kitchen Staff", "Bar Staff", "Inventory Officer", "Accountant", "Store Keeper"];

export const navigationItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: allStaff },
  { label: "POS", href: "/pos", icon: CreditCard, roles: ["Super Admin", "Restaurant Manager", "Cashier"] },
  { label: "Tables", href: "/tables", icon: Table2, roles: [...all, "Waiter", "Cashier"] },
  { label: "Waiter", href: "/waiter", icon: ClipboardPenLine, roles: [...all, "Waiter"] },
  { label: "Orders", href: "/orders", icon: ClipboardList, roles: [...all, "Waiter", "Cashier"] },
  { label: "Kitchen", href: "/kitchen", icon: ChefHat, roles: [...all, "Kitchen Staff"] },
  { label: "Bar", href: "/bar", icon: BadgeDollarSign, roles: [...all, "Bar Staff"] },
  { label: "Reservations", href: "/reservations", icon: CalendarDays, roles: [...all, "Waiter"] },
  { label: "Menu", href: "/menu", icon: Utensils, roles: [...all, "Waiter", "Kitchen Staff"] },
  { label: "Inventory", href: "/inventory", icon: Package, roles: [...all, "Kitchen Staff", "Inventory Officer", "Store Keeper"] },
  { label: "Purchases", href: "/purchases", icon: ShoppingCart, roles: [...all, "Inventory Officer", "Accountant"] },
  { label: "Stores", href: "/stores", icon: StoreIcon, roles: [...all, "Store Keeper"] },
  { label: "Customers", href: "/customers", icon: Users, roles: [...all, "Waiter", "Cashier"] },
  { label: "Employees", href: "/employees", icon: Store, roles: [...all, "Accountant"] },
  { label: "Accounting", href: "/accounting", icon: ReceiptText, roles: [...all, "Accountant"] },
  { label: "Reports", href: "/reports", icon: BarChart3, roles: [...all, "Accountant"] },
  { label: "Notifications", href: "/notifications", icon: Bell, roles: allStaff },
  { label: "Settings", href: "/settings", icon: Settings, roles: all }
];
