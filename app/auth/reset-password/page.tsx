import { Button } from "@/components/ui/button";

export default function ResetPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5">
      <section className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-soft">
        <h1 className="text-xl font-bold">Create new password</h1>
        <p className="mt-2 text-sm text-foreground/60">Prepared for backend token validation later.</p>
        <div className="mt-6 space-y-4">
          <input className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none" placeholder="New password" type="password" />
          <input className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none" placeholder="Confirm password" type="password" />
        </div>
        <Button className="mt-5 w-full">Update password</Button>
      </section>
    </main>
  );
}
