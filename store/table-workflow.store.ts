"use client";

import { create } from "zustand";

export type QrTableStatus = "Available" | "Reserved" | "In Use" | "Needs Cleaning";
export type QrOrderStatus = "None" | "Pending" | "Preparing" | "Done" | "Bill Requested" | "Paid";

export interface QrMenuItem {
  id: string;
  name: string;
  type: "Food" | "Drink";
  qty: number;
  price: number;
}

export interface QrTable {
  id: string;
  name: string;
  seats: number;
  area: string;
  status: QrTableStatus;
  assignedWaiter?: string;
  customer?: string;
  reservation?: {
    guest: string;
    time: string;
    partySize: number;
    notes: string;
  };
  orderStatus: QrOrderStatus;
  items: QrMenuItem[];
  orderQr: string;
  checkoutQr: string;
}

export interface TableWorkflowEvent {
  id: string;
  message: string;
  target: "Waiter" | "Kitchen" | "Bar" | "Cashier" | "Inventory" | "Table";
  priority: "Normal" | "High" | "Critical";
}

export const publicMenuItems = [
  { name: "Burger", type: "Food" as const, price: 8, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80" },
  { name: "Pizza", type: "Food" as const, price: 12, image: "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=500&q=80" },
  { name: "Fries", type: "Food" as const, price: 4, image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=500&q=80" },
  { name: "House Lemonade", type: "Drink" as const, price: 3, image: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?auto=format&fit=crop&w=500&q=80" }
];

interface TableWorkflowState {
  tables: QrTable[];
  selectedTableId: string | null;
  events: TableWorkflowEvent[];
  openTable: (id: string) => void;
  closeTable: () => void;
  updateSelectedTable: (patch: Partial<QrTable>) => void;
  simulateOrderQrScan: (id: string, items?: { name: string; type: "Food" | "Drink"; price: number; qty: number }[]) => void;
  markKitchenPreparing: (id: string) => void;
  markKitchenDone: (id: string) => void;
  simulateCheckoutQrScan: (id: string) => void;
  confirmPaid: (id: string) => void;
  markAvailable: (id: string) => void;
  customerPlaceOrder: (id: string, items: { name: string; type: "Food" | "Drink"; price: number; qty: number }[]) => void;
  customerPayBill: (id: string) => void;
}

const availableWaiters = ["John Waiter", "Mia Roberts", "Noah Kim"];

const baseTables: QrTable[] = [
  {
    id: "A1",
    name: "Table A1",
    seats: 4,
    area: "Main Dining",
    status: "Available",
    orderStatus: "None",
    items: [],
    orderQr: "/menu?table=A1",
    checkoutQr: "/checkout?table=A1"
  },
  {
    id: "VIP-2",
    name: "VIP 2",
    seats: 6,
    area: "Private Room",
    status: "Reserved",
    assignedWaiter: "Mia Roberts",
    reservation: { guest: "Morgan Party", time: "19:00", partySize: 6, notes: "Anniversary, quiet room" },
    orderStatus: "None",
    items: [],
    orderQr: "/menu?table=VIP-2",
    checkoutQr: "/checkout?table=VIP-2"
  },
  {
    id: "B4",
    name: "Table B4",
    seats: 2,
    area: "Patio",
    status: "In Use",
    assignedWaiter: "Noah Kim",
    customer: "Grace Lopez",
    orderStatus: "Preparing",
    items: [
      { id: "m-1", name: "Margherita Pizza", type: "Food", qty: 1, price: 12 },
      { id: "m-2", name: "Negroni", type: "Drink", qty: 2, price: 8 }
    ],
    orderQr: "/menu?table=B4",
    checkoutQr: "/checkout?table=B4"
  },
  {
    id: "C7",
    name: "Table C7",
    seats: 4,
    area: "Window",
    status: "Needs Cleaning",
    assignedWaiter: "John Waiter",
    customer: "Closed Check",
    orderStatus: "Paid",
    items: [{ id: "m-3", name: "Burger", type: "Food", qty: 2, price: 8 }],
    orderQr: "/menu?table=C7",
    checkoutQr: "/checkout?table=C7"
  }
];

function event(message: string, target: TableWorkflowEvent["target"], priority: TableWorkflowEvent["priority"] = "Normal") {
  return { id: `evt-${Date.now()}-${Math.random().toString(16).slice(2)}`, message, target, priority };
}

function updateTable(tables: QrTable[], id: string, updater: (table: QrTable) => QrTable) {
  return tables.map((table) => (table.id === id ? updater(table) : table));
}

function total(table: QrTable) {
  return table.items.reduce((sum, item) => sum + item.qty * item.price, 0);
}

export const useTableWorkflowStore = create<TableWorkflowState>((set, get) => ({
  tables: baseTables,
  selectedTableId: null,
  events: [event("QR workflow ready. Select a table to inspect order and checkout QR codes.", "Table")],
  openTable: (id) => set({ selectedTableId: id }),
  closeTable: () => set({ selectedTableId: null }),
  updateSelectedTable: (patch) =>
    set((state) => ({
      tables: state.selectedTableId
        ? updateTable(state.tables, state.selectedTableId, (table) => ({ ...table, ...patch }))
        : state.tables,
      events: [event("Table details edited in frontend demo workflow.", "Table"), ...state.events]
    })),
  simulateOrderQrScan: (id, items) =>
    set((state) => {
      const waiter = availableWaiters[Math.floor(Math.random() * availableWaiters.length)];
      const newItems = items
        ? items.map((item, i) => ({
            id: `item-${Date.now()}-${i}`,
            name: item.name,
            type: item.type,
            qty: item.qty,
            price: item.price
          }))
        : [
            { id: `food-${Date.now()}`, name: "Burger", type: "Food" as const, qty: 2, price: 8 },
            { id: `drink-${Date.now()}`, name: "House Lemonade", type: "Drink" as const, qty: 2, price: 3 }
          ];
      return {
        tables: updateTable(state.tables, id, (table) => ({
          ...table,
          status: "In Use",
          assignedWaiter: waiter,
          customer: table.customer ?? "QR Guest",
          orderStatus: "Pending",
          items: [...table.items, ...newItems]
        })),
        events: [
          event(`Customer scanned Order QR at ${id}. ${waiter} auto-assigned.`, "Waiter", "High"),
          event(`Kitchen received food items for ${id} as Pending.`, "Kitchen", "High"),
          event(`Bar received drink items for ${id} as Pending.`, "Bar", "High"),
          event(`Inventory notified of pending recipe consumption for ${id}.`, "Inventory", "Normal"),
          ...state.events
        ]
      };
    }),
  markKitchenPreparing: (id) =>
    set((state) => ({
      tables: updateTable(state.tables, id, (table) => ({ ...table, orderStatus: "Preparing" })),
      events: [event(`Kitchen changed ${id} order to Preparing.`, "Kitchen"), ...state.events]
    })),
  markKitchenDone: (id) =>
    set((state) => ({
      tables: updateTable(state.tables, id, (table) => ({ ...table, orderStatus: "Done" })),
      events: [
        event(`Kitchen marked ${id} order Done.`, "Kitchen", "High"),
        event(`Waiter notified to pick up ${id} order.`, "Waiter", "High"),
        ...state.events
      ]
    })),
  simulateCheckoutQrScan: (id) =>
    set((state) => {
      const table = state.tables.find((item) => item.id === id);
      return {
        tables: updateTable(state.tables, id, (item) => ({ ...item, orderStatus: "Bill Requested" })),
        events: [
          event(`Customer scanned Checkout QR at ${id}. Bill total $${table ? total(table).toFixed(2) : "0.00"} generated.`, "Cashier", "High"),
          event(`Cashier notified to review bill for ${id}.`, "Cashier", "High"),
          event(`Waiter notified that ${id} requested checkout.`, "Waiter", "Normal"),
          ...state.events
        ]
      };
    }),
  confirmPaid: (id) =>
    set((state) => ({
      tables: updateTable(state.tables, id, (table) => ({ ...table, status: "Needs Cleaning", orderStatus: "Paid" })),
      events: [
        event(`Payment confirmed for ${id}.`, "Cashier", "High"),
        event(`Inventory finalized and reduced for ${id}.`, "Inventory", "High"),
        event(`${id} changed to Needs Cleaning.`, "Table", "Normal"),
        ...state.events
      ]
    })),
  markAvailable: (id) =>
    set((state) => ({
      tables: updateTable(state.tables, id, (table) => ({
        ...table,
        status: "Available",
        assignedWaiter: undefined,
        customer: undefined,
        reservation: undefined,
        orderStatus: "None",
        items: []
      })),
      events: [event(`${id} cleaned and available for next customer.`, "Table", "Normal"), ...state.events]
    })),
  customerPlaceOrder: (id, items) =>
    set((state) => {
      const waiter = availableWaiters[Math.floor(Math.random() * availableWaiters.length)];
      const newItems = items.map((item, i) => ({
        id: `item-${Date.now()}-${i}`,
        name: item.name,
        type: item.type,
        qty: item.qty,
        price: item.price
      }));
      return {
        tables: updateTable(state.tables, id, (table) => ({
          ...table,
          status: "In Use",
          assignedWaiter: waiter,
          customer: "QR Guest",
          orderStatus: "Pending",
          items: [...table.items, ...newItems]
        })),
        events: [
          event(`QR customer placed order at ${id}. ${waiter} auto-assigned.`, "Waiter", "High"),
          event(`Kitchen received food items for ${id} as Pending.`, "Kitchen", "High"),
          event(`Bar received drink items for ${id} as Pending.`, "Bar", "High"),
          event(`Inventory notified of pending recipe consumption for ${id}.`, "Inventory", "Normal"),
          ...state.events
        ]
      };
    }),
  customerPayBill: (id) =>
    set((state) => {
      const table = state.tables.find((t) => t.id === id);
      return {
        tables: updateTable(state.tables, id, (item) => ({
          ...item,
          status: "Needs Cleaning",
          assignedWaiter: undefined,
          customer: undefined,
          orderStatus: "Paid"
        })),
        events: [
          event(`QR customer paid bill at ${id}. Total $${table ? total(table).toFixed(2) : "0.00"}.`, "Cashier", "High"),
          event(`Inventory finalized and reduced for ${id}.`, "Inventory", "High"),
          event(`${id} changed to Needs Cleaning.`, "Table", "Normal"),
          ...state.events
        ]
      };
    })
}));

export function getTableTotal(table: QrTable) {
  return total(table);
}
