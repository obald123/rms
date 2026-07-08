import type { User } from "@/types/rms";

export const mockUsers: User[] = [
  {
    id: "u-001",
    name: "Ava Morgan",
    email: "manager@restaurant.com",
    role: "Restaurant Manager",
    avatarInitials: "AM"
  },
  {
    id: "u-002",
    name: "John Waiter",
    email: "waiter@restaurant.com",
    role: "Waiter",
    avatarInitials: "JW"
  },
  {
    id: "u-003",
    name: "Maya Kitchen",
    email: "kitchen@restaurant.com",
    role: "Kitchen Staff",
    avatarInitials: "MK"
  },
  {
    id: "u-004",
    name: "Leo Cashier",
    email: "cashier@restaurant.com",
    role: "Cashier",
    avatarInitials: "LC"
  },
  {
    id: "u-005",
    name: "Ivy Stock",
    email: "inventory@restaurant.com",
    role: "Inventory Officer",
    avatarInitials: "IS"
  },
  {
    id: "u-006",
    name: "dtec admin",
    email: "manager@dtec.com",
    role: "Restaurant Manager",
    avatarInitials: "DA"
  },
  {
    id: "u-007",
    name: "dtec cashier",
    email: "cashier@dtec.com",
    role: "Cashier",
    avatarInitials: "DC"
  }
];
