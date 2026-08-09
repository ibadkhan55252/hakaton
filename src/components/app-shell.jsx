"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Dumbbell,
  LayoutDashboard,
  Sparkles,
  Activity,
  MessageSquareText,
  Camera,
  LogOut,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/plan", label: "Plans", icon: Sparkles },
  { href: "/tracker", label: "Tracker", icon: Activity },
  { href: "/chat", label: "Coach", icon: MessageSquareText },
  { href: "/progress", label: "Progress", icon: Camera },
];

/**
 * Authenticated app chrome — header nav + user menu.
 * @param {{ user: { name: string, email: string, currentStreak?: number }, children: import("react").ReactNode, bare?: boolean }} props
 */
export function AppShell({ user, children, bare = false }) {
  const pathname = usePathname();
  const router = useRouter();

  if (bare) {
    return <>{children}</>;
  }

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="flex items-center gap-2.5 transition-opacity hover:opacity-80">
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <Dumbbell className="size-4.5" aria-hidden="true" />
              </span>
              <span className="hidden font-heading text-lg font-semibold tracking-tight sm:inline">
                AI Fitness Coach
              </span>
            </Link>
            <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
              {NAV.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;
                if (item.soon) {
                  return (
                    <span
                      key={item.href}
                      className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-muted-foreground/60"
                      title="Coming in Phase 4"
                    >
                      <Icon className="size-4" aria-hidden="true" />
                      {item.label}
                      <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-[10px]">
                        Soon
                      </Badge>
                    </span>
                  );
                }
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
                      active
                        ? "bg-primary/10 text-primary font-semibold shadow-sm"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {(user.currentStreak ?? 0) > 0 && (
              <Badge variant="secondary" className="hidden gap-1 border-amber-200 bg-amber-50 text-amber-700 sm:flex">
                🔥 {user.currentStreak}-day streak
              </Badge>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full ring-offset-2 transition-all duration-200 hover:ring-2 hover:ring-primary/20">
                  <Avatar className="size-9 shadow-sm">
                    <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard">Dashboard</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/plan">My plans</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
                  <LogOut className="size-4" aria-hidden="true" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
