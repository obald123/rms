"use client";

import { Button } from "@/components/ui/button";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { ChefHat, Eye, Lock, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");

    setLoading(true);
    try {
      const session = await authService.login({ email, password });
      setSession(session.user, session.token);
      toast.success("Signed in with mock session");
      router.push("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[1.05fr_0.95fr]">
      <section className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
              <ChefHat />
            </span>
            <div>
              <h1 className="text-2xl font-bold">RMS Enterprise</h1>
              <p className="text-sm text-foreground/60">Restaurant operations command center</p>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
            <div className="mb-6">
              <h2 className="text-xl font-bold">Sign in</h2>
              <p className="mt-1 text-sm text-foreground/60">Use mock credentials to enter the frontend workspace.</p>
            </div>
            <form className="space-y-4" onSubmit={onSubmit}>
              <label className="block">
                <span className="mb-2 block text-sm font-medium">Email</span>
                <span className="flex h-11 items-center gap-2 rounded-lg border border-border bg-background px-3">
                  <Mail size={17} className="text-foreground/45" />
                  <input
                    className="w-full bg-transparent text-sm outline-none"
                    name="email"
                    type="email"
                    defaultValue="manager@rms.local"
                    required
                  />
                </span>
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium">Password</span>
                <span className="flex h-11 items-center gap-2 rounded-lg border border-border bg-background px-3">
                  <Lock size={17} className="text-foreground/45" />
                  <input className="w-full bg-transparent text-sm outline-none" name="password" type="password" defaultValue="password" required />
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
              <Button className="w-full" disabled={loading}>
                {loading ? "Signing in..." : "Open dashboard"}
              </Button>
            </form>
          </div>
        </div>
      </section>
      <section className="hidden min-h-screen bg-foreground text-background lg:block">
        <div className="flex h-full flex-col justify-between p-10">
          <div className="rounded-xl border border-white/10 bg-white/8 p-5">
            <p className="text-sm text-white/60">Live service snapshot</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {["Kitchen queue 18", "Tables occupied 31", "POS tabs 47", "Low stock 3"].map((item) => (
                <div key={item} className="rounded-lg bg-white/10 p-4">
                  <div className="text-2xl font-bold">{item.split(" ").at(-1)}</div>
                  <div className="text-sm text-white/60">{item.replace(String(item.split(" ").at(-1)), "")}</div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="max-w-xl text-5xl font-bold leading-tight">One workspace for floor, kitchen, stock, finance, and service.</h2>
            <p className="mt-4 max-w-lg text-white/60">
              Frontend mock mode lets every department workflow be designed before the backend comes online.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
