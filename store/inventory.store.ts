"use client";

import { create } from "zustand";

export type StockStatus = "Healthy" | "Low" | "Critical";

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  unit: string;
  stock: number;
  par: number;
  price: number;
  supplier: string;
  status: StockStatus;
}

function calcStatus(stock: number, par: number): StockStatus {
  if (stock === 0) return "Critical";
  if (stock <= par * 0.3) return "Critical";
  if (stock <= par * 0.6) return "Low";
  return "Healthy";
}

export const inventoryCategories = [
  "Meat & Poultry",
  "Seafood",
  "Produce",
  "Dairy",
  "Bakery",
  "Beverages",
  "Dry Goods",
  "Cleaning",
  "Bar Supplies"
] as const;

const defaultItems: InventoryItem[] = [
  { id: "inv-01", name: "Ribeye Steak", category: "Meat & Poultry", unit: "pcs", stock: 18, par: 40, price: 12.5, supplier: "Prime Foods", status: "Low" },
  { id: "inv-02", name: "Chicken Breast", category: "Meat & Poultry", unit: "kg", stock: 25, par: 30, price: 8.2, supplier: "Prime Foods", status: "Healthy" },
  { id: "inv-03", name: "Salmon Fillet", category: "Seafood", unit: "kg", stock: 8, par: 20, price: 15.0, supplier: "Ocean Catch", status: "Low" },
  { id: "inv-04", name: "Limes", category: "Produce", unit: "kg", stock: 4, par: 15, price: 3.5, supplier: "Fresh Market", status: "Critical" },
  { id: "inv-05", name: "Lettuce", category: "Produce", unit: "head", stock: 22, par: 30, price: 1.8, supplier: "Fresh Market", status: "Healthy" },
  { id: "inv-06", name: "Tomatoes", category: "Produce", unit: "kg", stock: 12, par: 25, price: 4.0, supplier: "Fresh Market", status: "Low" },
  { id: "inv-07", name: "Mozzarella", category: "Dairy", unit: "kg", stock: 8, par: 12, price: 9.5, supplier: "Dairy Fresh", status: "Healthy" },
  { id: "inv-08", name: "Heavy Cream", category: "Dairy", unit: "litres", stock: 3, par: 10, price: 6.0, supplier: "Dairy Fresh", status: "Critical" },
  { id: "inv-09", name: "Burger Buns", category: "Bakery", unit: "pcs", stock: 54, par: 80, price: 1.2, supplier: "Bakery Co.", status: "Low" },
  { id: "inv-10", name: "House Red Wine", category: "Beverages", unit: "bottles", stock: 11, par: 24, price: 14.0, supplier: "Wine Cellar Co.", status: "Low" },
  { id: "inv-11", name: "House White Wine", category: "Beverages", unit: "bottles", stock: 18, par: 24, price: 13.0, supplier: "Wine Cellar Co.", status: "Healthy" },
  { id: "inv-12", name: "Olive Oil", category: "Dry Goods", unit: "litres", stock: 6, par: 10, price: 11.0, supplier: "Sysco", status: "Healthy" },
  { id: "inv-13", name: "Pasta", category: "Dry Goods", unit: "kg", stock: 14, par: 20, price: 3.0, supplier: "Sysco", status: "Healthy" },
  { id: "inv-14", name: "All-Purpose Cleaner", category: "Cleaning", unit: "litres", stock: 7, par: 10, price: 5.5, supplier: "CleanCo", status: "Healthy" },
  { id: "inv-15", name: "Vodka", category: "Bar Supplies", unit: "bottles", stock: 9, par: 15, price: 22.0, supplier: "Wine Cellar Co.", status: "Healthy" },
];

interface InventoryState {
  items: InventoryItem[];
  addItem: (item: Omit<InventoryItem, "id" | "status">) => void;
  updateItem: (id: string, patch: Partial<Omit<InventoryItem, "id">>) => void;
  deleteItem: (id: string) => void;
}

export const useInventoryStore = create<InventoryState>((set) => ({
  items: defaultItems,
  addItem: (item) =>
    set((state) => {
      const newItem: InventoryItem = {
        ...item,
        id: `inv-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        status: calcStatus(item.stock, item.par),
      };
      return { items: [newItem, ...state.items] };
    }),
  updateItem: (id, patch) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id
          ? {
              ...item,
              ...patch,
              status: patch.stock !== undefined && patch.par !== undefined
                ? calcStatus(patch.stock, patch.par)
                : patch.stock !== undefined
                  ? calcStatus(patch.stock, item.par)
                  : item.status,
            }
          : item
      ),
    })),
  deleteItem: (id) =>
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    })),
}));
