"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, Calendar, Check, CheckCircle, Circle, Clock, CreditCard, Timer, Utensils } from "lucide-react";
import { getTableTotal, useTableWorkflowStore } from "@/store/table-workflow.store";
import type { QrTable } from "@/store/table-workflow.store";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";

function orderStatusIcon(status: QrTable["orderStatus"]) {
  switch (status) {
    case "Pending": return <Clock size={12} />;
    case "Preparing": return <Timer size={12} />;
    case "Done": return <Check size={12} />;
    case "Bill Requested": return <Clock size={12} />;
    case "Paid": return <CheckCircle size={12} />;
    default: return <Circle size={12} />;
  }
}

function orderStatusTone(status: QrTable["orderStatus"]) {
  switch (status) {
    case "Done": return "good" as const;
    case "Preparing": return "warning" as const;
    case "Paid": return "good" as const;
    default: return "neutral" as const;
  }
}

function tableStatusIcon(status: QrTable["status"]) {
  switch (status) {
    case "Available": return <Circle size={12} />;
    case "Reserved": return <Calendar size={12} />;
    case "In Use": return <Utensils size={12} />;
    case "Needs Cleaning": return <AlertTriangle size={12} />;
  }
}

function tableStatusTone(status: QrTable["status"]) {
  switch (status) {
    case "Available": return "good" as const;
    case "Needs Cleaning": return "warning" as const;
    case "Reserved": return "neutral" as const;
    case "In Use": return "danger" as const;
  }
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const tableId = searchParams.get("table");
  const tables = useTableWorkflowStore((state) => state.tables);
  const customerPayBill = useTableWorkflowStore((state) => state.customerPayBill);
  const table = tables.find((t) => t.id === tableId);

  const [paid, setPaid] = useState(false);

  if (!tableId || !table) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background p-4">
        <div className="rounded-xl border border-border bg-card p-8 text-center shadow-soft">
          <Utensils className="mx-auto h-12 w-12 text-foreground/30" />
          <h1 className="mt-4 text-xl font-bold">Table not found</h1>
          <p className="mt-2 text-sm text-foreground/55">Please scan a valid checkout QR code.</p>
        </div>
      </main>
    );
  }

  if (paid) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background p-4">
        <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 text-center shadow-soft">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/10">
            <Check className="h-7 w-7 text-success" />
          </div>
          <h1 className="mt-4 text-2xl font-bold">Payment Successful!</h1>
          <p className="mt-2 text-foreground/55">
            Thank you for dining at <strong>{table.name}</strong>.
          </p>
          <p className="mt-4 text-sm text-foreground/55">We hope to see you again soon.</p>
        </div>
      </main>
    );
  }

  if (table.orderStatus === "Paid") {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background p-4">
        <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 text-center shadow-soft">
          <Check className="mx-auto h-12 w-12 text-success" />
          <h1 className="mt-4 text-xl font-bold">Already Paid</h1>
          <p className="mt-2 text-foreground/55">This bill has already been settled.</p>
        </div>
      </main>
    );
  }

  const total = getTableTotal(table);
  const foodItems = table.items.filter((i) => i.type === "Food");
  const drinkItems = table.items.filter((i) => i.type === "Drink");

  return (
    <main className="flex min-h-dvh items-start justify-center bg-background p-4 pt-8">
      <div className="w-full max-w-lg">
        <div className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-primary">Order Details</p>
              <h2 className="mt-1 text-2xl font-bold">{table.name}</h2>
              <p className="mt-1 text-sm text-foreground/60">{table.area} - {table.seats} seats</p>
            </div>
            <StatusBadge tone={tableStatusTone(table.status)} icon={tableStatusIcon(table.status)}>
              {table.status}
            </StatusBadge>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-background p-4">
              <p className="text-xs font-bold uppercase text-foreground/55">Order Status</p>
              <StatusBadge tone={orderStatusTone(table.orderStatus)} icon={orderStatusIcon(table.orderStatus)}>
                {table.orderStatus}
              </StatusBadge>
            </div>
            <div className="rounded-xl border border-border bg-background p-4">
              <p className="text-xs font-bold uppercase text-foreground/55">Assigned Waiter</p>
              <p className="mt-2 text-lg font-bold">{table.assignedWaiter ?? "—"}</p>
            </div>
            <div className="rounded-xl border border-border bg-background p-4">
              <p className="text-xs font-bold uppercase text-foreground/55">Customer</p>
              <p className="mt-2 text-lg font-bold">{table.customer ?? table.reservation?.guest ?? "—"}</p>
            </div>
          </div>

          {table.reservation && (
            <div className="mt-5 rounded-xl border border-border bg-background p-4">
              <h3 className="font-bold">Reservation</h3>
              <p className="mt-2 text-sm text-foreground/60">
                {table.reservation.guest}, {table.reservation.partySize} guests at {table.reservation.time}. {table.reservation.notes}
              </p>
            </div>
          )}

          {foodItems.length > 0 && (
            <div className="mt-5">
              <h3 className="text-sm font-bold uppercase text-foreground/55">Food</h3>
              <div className="mt-3 space-y-2">
                {foodItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-lg border border-border bg-background p-3 text-sm">
                    <span className="font-medium">{item.name} x{item.qty}</span>
                    <strong>${(item.price * item.qty).toFixed(2)}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {drinkItems.length > 0 && (
            <div className="mt-4">
              <h3 className="text-sm font-bold uppercase text-foreground/55">Drinks</h3>
              <div className="mt-3 space-y-2">
                {drinkItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-lg border border-border bg-background p-3 text-sm">
                    <span className="font-medium">{item.name} x{item.qty}</span>
                    <strong>${(item.price * item.qty).toFixed(2)}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {table.items.length === 0 && (
            <div className="mt-5 rounded-xl border border-border bg-background p-8 text-center">
              <p className="text-foreground/55">No items ordered yet.</p>
            </div>
          )}

          {table.items.length > 0 && (
            <>
              <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                <span className="text-lg font-bold">Total</span>
                <span className="text-2xl font-bold">${total.toFixed(2)}</span>
              </div>

              <div className="mt-6">
                <Button className="w-full" size="md" onClick={() => { customerPayBill(tableId); setPaid(true); }}>
                  <CreditCard size={16} />
                  Pay ${total.toFixed(2)}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="flex min-h-dvh items-center justify-center bg-background"><p className="text-foreground/55">Loading...</p></div>}>
      <CheckoutContent />
    </Suspense>
  );
}
