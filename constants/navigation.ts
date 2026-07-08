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
  Utensils
} from "lucide-react";

export const navigationItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "POS", href: "/pos", icon: CreditCard },
  { label: "Tables", href: "/tables", icon: Table2 },
  { label: "Orders", href: "/orders", icon: ClipboardList },
  { label: "Kitchen", href: "/kitchen", icon: ChefHat },
  { label: "Bar", href: "/bar", icon: BadgeDollarSign },
  { label: "Reservations", href: "/reservations", icon: CalendarDays },
  { label: "Menu", href: "/menu", icon: Utensils },
  { label: "Inventory", href: "/inventory", icon: Package },
  { label: "Purchases", href: "/purchases", icon: ShoppingCart },
  { label: "Stores", href: "/stores", icon: StoreIcon },
  { label: "Customers", href: "/customers", icon: Users },
  { label: "Employees", href: "/employees", icon: Store },
  { label: "Accounting", href: "/accounting", icon: ReceiptText },
  { label: "Reports", href: "/reports", icon: BarChart3 },
  { label: "Notifications", href: "/notifications", icon: Bell },
  { label: "Settings", href: "/settings", icon: Settings }
];
