"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Minus, Plus, ShoppingCart, Utensils } from "lucide-react";
import { publicMenuItems, useTableWorkflowStore } from "@/store/table-workflow.store";
import { Button } from "@/components/ui/button";

function MenuContent() {
  const searchParams = useSearchParams();
  const tableId = searchParams.get("table");
  const tables = useTableWorkflowStore((state) => state.tables);
  const customerPlaceOrder = useTableWorkflowStore((state) => state.customerPlaceOrder);
  const table = tables.find((t) => t.id === tableId);

  const [quantities, setQuantities] = useState<Record<string, number>>(
    Object.fromEntries(publicMenuItems.map((item) => [item.name, 0]))
  );
  const [ordered, setOrdered] = useState(false);
  const [assignedWaiter, setAssignedWaiter] = useState("");

  if (!tableId || !table) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background p-4">
        <div className="rounded-xl border border-border bg-card p-8 text-center shadow-soft">
          <Utensils className="mx-auto h-12 w-12 text-foreground/30" />
          <h1 className="mt-4 text-xl font-bold">Table not found</h1>
          <p className="mt-2 text-sm text-foreground/55">Please scan a valid table QR code.</p>
        </div>
      </main>
    );
  }

  if (ordered) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background p-4">
        <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 text-center shadow-soft">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/10">
            <Check className="h-7 w-7 text-success" />
          </div>
          <h1 className="mt-4 text-2xl font-bold">Order Placed!</h1>
          <p className="mt-2 text-foreground/55">
            Your order at <strong>{table.name}</strong> has been sent to the kitchen and bar.
          </p>
          <p className="mt-4 rounded-lg bg-muted p-3 text-sm">
            Waiter: <strong>{assignedWaiter}</strong> will serve you shortly.
          </p>
        </div>
      </main>
    );
  }

  if (table.status === "In Use" || table.status === "Needs Cleaning") {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background p-4">
        <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 text-center shadow-soft">
          <Utensils className="mx-auto h-12 w-12 text-primary/40" />
          <h1 className="mt-4 text-xl font-bold">{table.name}</h1>
          <p className="mt-2 text-foreground/55">
            This table is currently {table.status.toLowerCase()}. Your order is being prepared.
          </p>
          {table.assignedWaiter && (
            <p className="mt-4 rounded-lg bg-muted p-3 text-sm">
              Your waiter: <strong>{table.assignedWaiter}</strong>
            </p>
          )}
        </div>
      </main>
    );
  }

  const totalItems = Object.values(quantities).reduce((a, b) => a + b, 0);

  function handlePlaceOrder() {
    const selected = publicMenuItems
      .filter((item) => quantities[item.name] > 0)
      .map((item) => ({ name: item.name, type: item.type, price: item.price, qty: quantities[item.name] }));

    if (selected.length === 0) return;

    const waiters = ["John Waiter", "Mia Roberts", "Noah Kim"];
    setAssignedWaiter(waiters[Math.floor(Math.random() * waiters.length)]);
    customerPlaceOrder(table!.id, selected);
    setOrdered(true);
  }

  function adjustQty(name: string, delta: number) {
    setQuantities((prev) => ({ ...prev, [name]: Math.max(0, prev[name] + delta) }));
  }

  return (
    <main className="bg-background">
      <div className="mx-auto max-w-4xl px-4 pb-32 pt-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold">{table.name}</h1>
          <p className="mt-1 text-sm text-foreground/55">Tap items to add to your order</p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {publicMenuItems.map((item) => (
            <article key={item.name} className="rounded-xl border border-border bg-card p-3 shadow-soft">
              <div className="relative">
                <img alt="" className="h-36 w-full rounded-lg object-cover" src={item.image} />
              </div>
              <h2 className="mt-3 font-bold">{item.name}</h2>
              <div className="mt-6 flex items-center justify-between">
                <span className="text-lg font-bold">${item.price}</span>
                {quantities[item.name] > 0 ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => adjustQty(item.name, -1)}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-border"
                    >
                      <Minus size={15} />
                    </button>
                    <span className="w-6 text-center text-sm font-bold">{quantities[item.name]}</span>
                    <button
                      onClick={() => adjustQty(item.name, 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground"
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => adjustQty(item.name, 1)}
                    className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground"
                  >
                    <Plus size={15} />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>

      {totalItems > 0 && (
        <div className="fixed bottom-0 left-0 right-0 border-t border-border bg-card p-4 shadow-soft">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-4">
            <span className="text-sm text-foreground/55">{totalItems} item{totalItems !== 1 ? "s" : ""} selected</span>
            <Button onClick={handlePlaceOrder}>
              <ShoppingCart size={16} />
              Place Order
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}

export default function MenuPage() {
  return (
    <Suspense fallback={<div className="flex min-h-dvh items-center justify-center bg-background"><p className="text-foreground/55">Loading...</p></div>}>
      <MenuContent />
    </Suspense>
  );
}
