"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { Toaster } from "sonner";
import { useRestaurantFlowStore } from "@/store/restaurant-flow.store";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <QueryClientProvider client={queryClient}>
        <MockRealtimeEngine />
        {children}
        <Toaster richColors position="top-right" />
      </QueryClientProvider>
    </ThemeProvider>
  );
}

function MockRealtimeEngine() {
  const tick = useRef(0);
  const flow = useRestaurantFlowStore();

  useEffect(() => {
    const timer = window.setInterval(() => {
      tick.current += 1;
      const step = tick.current % 8;

      if (step === 1 && flow.currentStep === "Customer Arrived") flow.assignTable();
      if (step === 2 && ["Seated", "Table Assigned", "Table Opened", "Order Taken"].includes(flow.currentStep)) flow.sendOrder();
      if (step === 3 && flow.currentStep === "Sent To Kitchen/Bar") flow.markKitchenReady();
      if (step === 4 && ["Ready", "Sent To Kitchen/Bar"].includes(flow.currentStep)) flow.markBarReady();
      if (step === 5 && ["Ready", "Notified"].includes(flow.currentStep)) flow.serveItems();
      if (step === 6 && flow.currentStep === "Served") flow.requestBill();
      if (step === 7 && flow.currentStep === "Bill Requested") flow.confirmPayment();
      if (step === 0 && flow.currentStep === "Reports Updated") flow.cleanTable();
    }, 45000);

    return () => window.clearInterval(timer);
  }, [flow]);

  return null;
}
