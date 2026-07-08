"use client";

import { create } from "zustand";

export type JourneyStep =
  | "Customer Arrived"
  | "Greeted"
  | "Table Assigned"
  | "Seated"
  | "Table Opened"
  | "Order Taken"
  | "Sent To Kitchen/Bar"
  | "Accepted"
  | "Preparing"
  | "Ready"
  | "Notified"
  | "Served"
  | "Additional Items"
  | "Bill Requested"
  | "Payment Review"
  | "Paid"
  | "Receipt Sent"
  | "Closed"
  | "Inventory Updated"
  | "Reports Updated"
  | "Loyalty Updated"
  | "Needs Cleaning"
  | "Available"
  | "Customer Left";

export type TicketStatus = "Pending" | "Accepted" | "Preparing" | "Ready" | "Served";
export type TableFlowStatus = "Available" | "Reserved" | "Occupied" | "Needs Cleaning";

export interface FlowItem {
  id: string;
  name: string;
  type: "Food" | "Drink";
  qty: number;
  price: number;
  status: TicketStatus;
  station: "Kitchen" | "Bar";
  isNew?: boolean;
}

export interface FlowTable {
  id: string;
  seats: number;
  status: TableFlowStatus;
  waiter?: string;
}

export type NotificationTarget = "Waiter" | "Kitchen" | "Bar" | "Cashier" | "Inventory" | "Table" | "Manager" | "System";

export interface FlowNotification {
  id: string;
  message: string;
  priority: "Normal" | "High" | "Critical";
  target: NotificationTarget;
  read: boolean;
}

export interface FlowAuditEntry {
  id: string;
  time: string;
  message: string;
}

interface RestaurantFlowState {
  currentStep: JourneyStep;
  customerName: string;
  table: FlowTable;
  orderId: string;
  items: FlowItem[];
  subtotal: number;
  tax: number;
  serviceCharge: number;
  total: number;
  inventoryUpdates: Array<{ ingredient: string; before: number; after: number; unit: string }>;
  notifications: FlowNotification[];
  auditLog: FlowAuditEntry[];
  loyaltyPoints: number;
  salesTotal: number;
  advance: (source?: string) => void;
  assignTable: () => void;
  sendOrder: () => void;
  markKitchenReady: () => void;
  markBarReady: () => void;
  serveItems: () => void;
  addAdditionalItems: () => void;
  requestBill: () => void;
  confirmPayment: () => void;
  cleanTable: () => void;
  resetFlow: () => void;
}

const journey: JourneyStep[] = [
  "Customer Arrived",
  "Greeted",
  "Table Assigned",
  "Seated",
  "Table Opened",
  "Order Taken",
  "Sent To Kitchen/Bar",
  "Accepted",
  "Preparing",
  "Ready",
  "Notified",
  "Served",
  "Additional Items",
  "Bill Requested",
  "Payment Review",
  "Paid",
  "Receipt Sent",
  "Closed",
  "Inventory Updated",
  "Reports Updated",
  "Loyalty Updated",
  "Needs Cleaning",
  "Available",
  "Customer Left"
];

const initialItems: FlowItem[] = [
  { id: "item-1", name: "Burger", type: "Food", qty: 2, price: 8, status: "Pending", station: "Kitchen" },
  { id: "item-2", name: "Fries", type: "Food", qty: 1, price: 4, status: "Pending", station: "Kitchen" },
  { id: "item-3", name: "House Lemonade", type: "Drink", qty: 2, price: 3, status: "Pending", station: "Bar" }
];

function totals(items: FlowItem[]) {
  const subtotal = items.reduce((sum, item) => sum + item.qty * item.price, 0);
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const serviceCharge = Math.round(subtotal * 0.1 * 100) / 100;
  return { subtotal, tax, serviceCharge, total: subtotal + tax + serviceCharge };
}

function audit(message: string): FlowAuditEntry {
  return {
    id: `audit-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    message
  };
}

function notify(message: string, priority: FlowNotification["priority"] = "Normal", target: NotificationTarget = "System"): FlowNotification {
  return {
    id: `note-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    message,
    priority,
    target,
    read: false
  };
}

const baseTotals = totals(initialItems);

const initialState = {
  currentStep: "Customer Arrived" as JourneyStep,
  customerName: "Thabo Mokoena",
  table: { id: "A1", seats: 4, status: "Available" as TableFlowStatus },
  orderId: "ORD-251",
  items: initialItems,
  ...baseTotals,
  inventoryUpdates: [
    { ingredient: "Burger patties", before: 48, after: 48, unit: "pcs" },
    { ingredient: "Potatoes", before: 35, after: 35, unit: "kg" },
    { ingredient: "Lemonade syrup", before: 12, after: 12, unit: "litres" }
  ],
  notifications: [notify("Customer arrived at host stand", "Normal", "Waiter")],
  auditLog: [audit("Customer arrived and is waiting to be seated")],
  loyaltyPoints: 0,
  salesTotal: 2450
};

export const useRestaurantFlowStore = create<RestaurantFlowState>((set, get) => ({
  ...initialState,
  advance: (source = "System") => {
    const current = get().currentStep;
    const next = journey[Math.min(journey.indexOf(current) + 1, journey.length - 1)];
    set((state) => ({
      currentStep: next,
      auditLog: [audit(`${source} advanced journey to ${next}`), ...state.auditLog]
    }));
  },
  assignTable: () =>
    set((state) => ({
      currentStep: "Seated",
      table: { ...state.table, status: "Occupied", waiter: "John Waiter" },
      notifications: [notify(`Table ${state.table.id} assigned to ${state.customerName}`, "Normal", "Waiter"), ...state.notifications],
      auditLog: [audit(`Host assigned ${state.customerName} to Table ${state.table.id}`), ...state.auditLog]
    })),
  sendOrder: () =>
    set((state) => ({
      currentStep: "Sent To Kitchen/Bar",
      items: state.items.map((item) => ({ ...item, status: "Pending", isNew: false })),
      notifications: [
        notify("Kitchen received food items for ORD-251", "High", "Kitchen"),
        notify("Bar received drink items for ORD-251", "High", "Bar"),
        ...state.notifications
      ],
      auditLog: [
        audit("Waiter sent food items to Kitchen and drink items to Bar"),
        audit("Table A1 order opened in waiter workspace"),
        ...state.auditLog
      ]
    })),
  markKitchenReady: () =>
    set((state) => ({
      currentStep: "Ready",
      items: state.items.map((item) => (item.station === "Kitchen" ? { ...item, status: "Ready" } : item)),
      notifications: [notify("Kitchen marked Burger x2 and Fries x1 ready", "High", "Waiter"), ...state.notifications],
      auditLog: [audit("Kitchen marked food items as Ready"), ...state.auditLog]
    })),
  markBarReady: () =>
    set((state) => ({
      currentStep: "Notified",
      items: state.items.map((item) => (item.station === "Bar" ? { ...item, status: "Ready" } : item)),
      notifications: [notify("Bar marked drinks ready. Waiter notified.", "High", "Waiter"), ...state.notifications],
      auditLog: [audit("Bar marked drink items as Ready and notified waiter"), ...state.auditLog]
    })),
  serveItems: () =>
    set((state) => ({
      currentStep: "Served",
      items: state.items.map((item) => ({ ...item, status: "Served" })),
      auditLog: [audit("Waiter served food and drinks to customer"), ...state.auditLog]
    })),
  addAdditionalItems: () =>
    set((state) => {
      const nextItems = [
        ...state.items,
        { id: "item-4", name: "Margherita Pizza", type: "Food" as const, qty: 1, price: 12, status: "Pending" as const, station: "Kitchen" as const, isNew: true },
        { id: "item-5", name: "Sparkling Water", type: "Drink" as const, qty: 1, price: 3, status: "Pending" as const, station: "Bar" as const, isNew: true }
      ];
      return {
        currentStep: "Additional Items",
        items: nextItems,
        ...totals(nextItems),
        notifications: [notify("Only new additional items were sent to Kitchen and Bar", "High", "Waiter"), ...state.notifications],
        auditLog: [audit("Waiter added pizza and sparkling water to existing order"), ...state.auditLog]
      };
    }),
  requestBill: () =>
    set((state) => ({
      currentStep: "Bill Requested",
      notifications: [notify("Bill request sent to cashier for Table A1", "Normal", "Cashier"), ...state.notifications],
      auditLog: [audit("Waiter requested bill from cashier"), ...state.auditLog]
    })),
  confirmPayment: () =>
    set((state) => ({
      currentStep: "Reports Updated",
      salesTotal: state.salesTotal + state.total,
      loyaltyPoints: Math.round(state.total),
      table: { ...state.table, status: "Needs Cleaning" },
      inventoryUpdates: [
        { ingredient: "Burger patties", before: 48, after: 46, unit: "pcs" },
        { ingredient: "Potatoes", before: 35, after: 34, unit: "kg" },
        { ingredient: "Lemonade syrup", before: 12, after: 10, unit: "litres" }
      ],
      notifications: [
        notify("Payment confirmed. Receipt sent digitally.", "Normal", "Cashier"),
        notify("Inventory reduced and dashboard reports updated.", "High", "Inventory"),
        ...state.notifications
      ],
      auditLog: [
        audit("Cashier confirmed payment and sent receipt"),
        audit("Inventory, reports, employee metrics, and loyalty updated"),
        audit("Table A1 changed to Needs Cleaning"),
        ...state.auditLog
      ]
    })),
  cleanTable: () =>
    set((state) => ({
      currentStep: "Customer Left",
      table: { ...state.table, status: "Available", waiter: undefined },
      notifications: [notify("Table A1 cleaned and available", "Normal", "Table"), ...state.notifications],
      auditLog: [audit("Staff cleaned Table A1 and marked it Available"), audit("Customer left restaurant"), ...state.auditLog]
    })),
  resetFlow: () => set({ ...initialState, notifications: [notify("Customer arrived at host stand", "Normal", "Waiter")], auditLog: [audit("Customer arrived and is waiting to be seated")] })
}));

export const customerJourneySteps = journey;
