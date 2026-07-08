import type { User } from "@/types/rms";

export const mockUsers: User[] = [
  {
    id: "u-001",
    name: "dtec admin",
    email: "manager@dtec.com",
    role: "Restaurant Manager",
    avatarInitials: "AM"
  },
  {
    id: "u-002",
    name: "dtec cashier",
    email: "cashier@dtec.com",
    role: "Cashier",
    avatarInitials: "LC"
  }
];
