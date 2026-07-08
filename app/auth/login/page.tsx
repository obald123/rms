"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { ChefHat, Eye, Lock, Mail, QrCode, ReceiptText, ShieldCheck, Sparkles, Utensils } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

const roleCards = [
  { label: "Manager", email: "manager@restaurant.com" },
  { label: "Waiter", email: "waiter@restaurant.com" },
  { label: "Kitchen", email: "kitchen@restaurant.com" },
  { label: "Cashier", email: "cashier@restaurant.com" }
];

const serviceFlow = [
  "Guest scanned Table A1 QR",
  "John Waiter auto-assigned",
  "Kitchen received Burger x2",
  "Bar received Lemonade x2",
  "Cashier bill ready"
];

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("manager@restaurant.com");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");

    setLoading(true);
    try {
      const session = await authService.login({ email, password });
      setSession(session.user, session.token);
      toast.success("Signed in with demo session");
      router.push("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-background p-3">
      <div className="grid min-h-[calc(100vh-1.5rem)] overflow-hidden rounded-2xl border border-border bg-card shadow-soft lg:grid-cols-[0.92fr_1.08fr]">
        <section className="flex items-center justify-center px-5 py-10 lg:px-10">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
                  <ChefHat />
                </span>
                <div>
                  <h1 className="text-2xl font-bold">RMS Enterprise</h1>
                  <p className="text-sm text-foreground/60">Restaurant operations command center</p>
                </div>
              </div>
              <span className="hidden rounded-full bg-success/10 px-3 py-1 text-xs font-bold text-success sm:inline-flex">Demo Live</span>
            </div>

            <div className="rounded-2xl border border-border bg-background p-6 shadow-soft">
              <div className="mb-6">
                <p className="text-sm font-semibold text-primary">Secure staff access</p>
                <h2 className="mt-2 text-3xl font-bold">Welcome back</h2>
                <p className="mt-2 text-sm text-foreground/60">
                  Sign in as a restaurant role and continue the live table, QR, kitchen, POS, and inventory workflow.
                </p>
              </div>

              <div className="mb-5 grid grid-cols-2 gap-2">
                {roleCards.map((role) => (
                  <button
                    key={role.email}
                    type="button"
                    onClick={() => setEmail(role.email)}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-left text-sm transition",
                      email === role.email ? "border-primary bg-primary/10 text-primary" : "border-border bg-card hover:bg-muted"
                    )}
                  >
                    <span className="block font-bold">{role.label}</span>
                    <span className="block truncate text-xs opacity-70">{role.email}</span>
                  </button>
                ))}
              </div>

              <form className="space-y-4" onSubmit={onSubmit}>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium">Email</span>
                  <span className="flex h-12 items-center gap-2 rounded-lg border border-border bg-card px-3">
                    <Mail size={17} className="text-foreground/45" />
                    <input
                      className="w-full bg-transparent text-sm outline-none"
                      name="email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      required
                    />
                  </span>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium">Password</span>
                  <span className="flex h-12 items-center gap-2 rounded-lg border border-border bg-card px-3">
                    <Lock size={17} className="text-foreground/45" />
                    <input className="w-full bg-transparent text-sm outline-none" name="password" type="password" defaultValue="password123" required />
                    <Eye size={17} className="text-foreground/45" />
                  </span>
                </label>
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 text-foreground/70">
                    <input type="checkbox" className="h-4 w-4 accent-primary" defaultChecked />
                    Remember device
                  </label>
                  <a className="font-medium text-primary" href="/auth/forgot-password">
                    Forgot password?
                  </a>
                </div>
                <Button className="h-12 w-full" disabled={loading}>
                  {loading ? "Checking role..." : "Open operations"}
                </Button>
              </form>

              <div className="mt-5 rounded-lg border border-border bg-card p-3 text-xs text-foreground/65">
                Password for every demo role is <strong>password123</strong>. Use <strong>locked@restaurant.com</strong> to test locked-account handling.
              </div>
            </div>
          </div>
        </section>

        <section className="relative hidden min-h-full overflow-hidden bg-foreground text-background lg:block">
          <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_30%_20%,hsl(var(--primary))_0,transparent_30%),radial-gradient(circle_at_80%_10%,white_0,transparent_20%)]" />
          <div className="relative flex h-full flex-col justify-between p-10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white/60">Tonight's service simulation</p>
                <h2 className="mt-2 text-4xl font-bold">Live dining flow</h2>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
                <QrCode />
              </div>
            </div>

            <div className="grid gap-4">
              <div className="relative mx-auto h-[330px] w-full max-w-2xl rounded-2xl border border-white/10 bg-white/10 p-5 shadow-2xl">
                <div className="absolute right-6 top-6 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">Table A1</div>
                <div className="grid h-full grid-cols-[1fr_1fr] gap-4">
                  <div className="rounded-xl bg-black/20 p-4">
                    <div className="flex items-center gap-2 text-sm text-white/65">
                      <Utensils size={16} />
                      Kitchen Display
                    </div>
                    <div className="mt-5 space-y-3">
                      {["Burger x2", "Fries x1", "Pizza x1"].map((item, index) => (
                        <div key={item} className="animate-pulse rounded-lg bg-white/10 p-3" style={{ animationDelay: `${index * 220}ms` }}>
                          <div className="flex items-center justify-between">
                            <span className="font-semibold">{item}</span>
                            <span className="rounded-full bg-primary/90 px-2 py-1 text-xs">Pending</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="grid gap-4">
                    <div className="rounded-xl bg-black/20 p-4">
                      <div className="flex items-center gap-2 text-sm text-white/65">
                        <ReceiptText size={16} />
                        POS Bill
                      </div>
                      <p className="mt-5 text-4xl font-bold">$52.00</p>
                      <p className="mt-2 text-sm text-white/55">Tax, service charge, receipt ready</p>
                    </div>
                    <div className="rounded-xl bg-black/20 p-4">
                      <div className="flex items-center gap-2 text-sm text-white/65">
                        <ShieldCheck size={16} />
                        Inventory sync
                      </div>
                      <div className="mt-4 h-2 rounded-full bg-white/10">
                        <div className="h-2 w-3/4 animate-pulse rounded-full bg-primary" />
                      </div>
                      <p className="mt-3 text-sm text-white/55">Recipe stock reserved after QR order</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-3">
                {serviceFlow.map((event, index) => (
                  <div key={event} className="rounded-xl border border-white/10 bg-white/10 p-3">
                    <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                      {index + 1}
                    </div>
                    <p className="text-sm font-semibold text-white/85">{event}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-end justify-between">
              <div>
                <p className="flex items-center gap-2 text-sm text-white/60">
                  <Sparkles size={16} />
                  Frontend demo mode
                </p>
                <p className="mt-2 max-w-xl text-white/65">
                  QR ordering, waiter assignment, kitchen tickets, cashier checkout, inventory updates, and reports are simulated before backend integration.
                </p>
              </div>
              <div className="rounded-xl bg-white/10 px-4 py-3 text-right">
                <p className="text-3xl font-bold">32</p>
                <p className="text-xs text-white/55">active tables</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
