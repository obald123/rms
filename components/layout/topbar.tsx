"use client";

import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth.store";
import { useUiStore } from "@/store/ui.store";
import { Bell, LogOut, Menu, Moon, Search, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function Topbar() {
  const { setSidebarOpen } = useUiStore();
  const { user, logout } = useAuthStore();
  const { theme, setTheme } = useTheme();
  const router = useRouter();

  function handleSignOut() {
    logout();
    toast.success("Signed out");
    router.push("/auth/login");
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-xl lg:px-6">
      <Button className="lg:hidden" size="icon" variant="secondary" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
        <Menu size={18} />
      </Button>
      <div className="hidden h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm text-foreground/55 md:flex">
        <Search size={17} />
        Search orders, tables, menu items, guests...
      </div>
      <div className="ml-auto flex items-center gap-2">
        <Button size="icon" variant="secondary" aria-label="Notifications">
          <Bell size={18} />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          aria-label="Toggle theme"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          <Sun className="dark:hidden" size={18} />
          <Moon className="hidden dark:block" size={18} />
        </Button>
        <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
            {user?.avatarInitials ?? "AM"}
          </span>
          <span className="hidden text-left sm:block">
            <span className="block text-sm font-semibold">{user?.name ?? "Ava Morgan"}</span>
            <span className="block text-xs text-foreground/55">{user?.role ?? "Restaurant Manager"}</span>
          </span>
        </div>
        <Button size="icon" variant="secondary" aria-label="Sign out" onClick={handleSignOut}>
          <LogOut size={18} />
        </Button>
      </div>
    </header>
  );
}
