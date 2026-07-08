import type { Role } from "@/types/rms";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function money(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}

type Target = "Waiter" | "Kitchen" | "Bar" | "Cashier" | "Inventory" | "Table" | "Manager" | "System";

export function roleToTargets(role?: Role | null): Target[] {
  switch (role) {
    case "Super Admin":
    case "Restaurant Manager":
      return ["Waiter", "Kitchen", "Bar", "Cashier", "Inventory", "Table", "Manager", "System"];
    case "Waiter":
      return ["Waiter", "Table", "System"];
    case "Kitchen Staff":
      return ["Kitchen", "System"];
    case "Bar Staff":
      return ["Bar", "System"];
    case "Cashier":
      return ["Cashier", "System"];
    case "Inventory Officer":
    case "Store Keeper":
      return ["Inventory", "System"];
    case "Accountant":
      return ["Manager", "System"];
    default:
      return ["System"];
  }
}
