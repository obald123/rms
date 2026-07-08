import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[18rem_1fr]">
      <Sidebar />
      <div className="min-w-0">
        <Topbar />
        <main className="mx-auto w-full max-w-[1500px] px-4 py-5 lg:px-6 lg:py-7">{children}</main>
      </div>
    </div>
  );
}
