import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5">
      <section className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-soft">
        <h1 className="text-xl font-bold">Reset access</h1>
        <p className="mt-2 text-sm text-foreground/60">This mock screen is ready for a future password reset endpoint.</p>
        <label className="mt-6 block">
          <span className="mb-2 block text-sm font-medium">Work email</span>
          <input className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/35" />
        </label>
        <Button className="mt-5 w-full">Send reset link</Button>
        <Link className="mt-4 block text-center text-sm font-medium text-primary" href="/auth/login">
          Back to login
        </Link>
      </section>
    </main>
  );
}
