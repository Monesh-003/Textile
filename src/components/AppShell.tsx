"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  ShoppingBag,
  Scissors,
  Boxes,
  Users,
  Receipt,
  BarChart3,
  BookOpen,
  ChevronDown,
  Search,
  Bell,
  Menu,
  X,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { SpmgLogo } from "./SpmgLogo";
import { ThemeToggle } from "./ThemeToggle";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  prefix: string;
  children?: { label: string; href: string }[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Executive Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    prefix: "/dashboard",
  },
  {
    label: "Orders & Fulfillment",
    href: "/orders",
    icon: ShoppingBag,
    prefix: "/orders",
  },
  {
    label: "Production Floor",
    href: "/production",
    icon: Scissors,
    prefix: "/production",
    children: [
      { label: "All Stages Pipeline", href: "/production" },
      { label: "Cutting Section", href: "/production/cutting" },
    ],
  },
  {
    label: "Inventory & Ledger",
    href: "/inventory",
    icon: Boxes,
    prefix: "/inventory",
  },
  {
    label: "Catalog & Masters",
    href: "/masters",
    icon: BookOpen,
    prefix: "/masters",
  },
  {
    label: "Billing & Payments",
    href: "/billing",
    icon: Receipt,
    prefix: "/billing",
  },
  {
    label: "Employees & Payroll",
    href: "/employees",
    icon: Users,
    prefix: "/employees",
  },
  {
    label: "Analytics & Reports",
    href: "/reports",
    icon: BarChart3,
    prefix: "/reports",
  },
];

export interface AppShellUser {
  name?: string | null;
  email?: string | null;
  role?: string;
  roleLabel?: string;
  section?: string | null;
  permissions?: string[];
}

export function AppShell({
  user,
  notifications = [],
  children,
}: {
  user: AppShellUser;
  notifications?: { id: string; title: string; message: string; type: string }[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(
    pathname.startsWith("/production") ? "Production Floor" : null
  );
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [liveNotifications, setLiveNotifications] = useState(notifications);
  const [sseConnected, setSseConnected] = useState(false);

  useEffect(() => {
    const es = new EventSource("/api/events");
    let lastHash = "";

    es.onopen = () => setSseConnected(true);
    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (Array.isArray(data.notifications)) {
          setLiveNotifications(data.notifications);
          const nextHash = `${data.activeJobs}-${data.lowStockCount}-${data.notifications[0]?.id ?? ""}`;
          if (lastHash && lastHash !== nextHash) {
            router.refresh();
          }
          lastHash = nextHash;
        }
      } catch {
        // Ignore malformed event
      }
    };
    es.onerror = () => setSseConnected(false);

    return () => {
      es.close();
    };
  }, [router]);

  const isAdmin = user.role === "ADMIN";
  const allowedPrefixes = user.permissions ?? ["/dashboard"];

  const visibleNav = NAV_ITEMS.filter(
    (item) => isAdmin || allowedPrefixes.includes(item.prefix)
  );

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#16261E] text-[#FAF8F3]">
      {/* Brand Header */}
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <SpmgLogo size={38} light />
        <div className="min-w-0">
          <p className="truncate font-serif text-base font-semibold tracking-wide text-white">
            Palani Murugan
          </p>
          <p className="truncate font-mono text-[10px] tracking-[0.16em] text-[#C8963E]">
            PALLIPALAYAM • ERP
          </p>
        </div>
      </div>

      {/* Role Pill */}
      <div className="mx-4 mt-4 rounded-xl border border-white/10 bg-black/20 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#C8963E]" />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">
              {user.roleLabel ?? user.role ?? "Staff"}
            </p>
            <p className="truncate text-[11px] text-[#FAF8F3]/60">
              {user.section ? `Section: ${user.section}` : user.email}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.prefix));
          const hasChildren = item.children && item.children.length > 0;
          const isOpen = openDropdown === item.label;

          if (hasChildren) {
            return (
              <div key={item.label}>
                <button
                  type="button"
                  onClick={() =>
                    setOpenDropdown(isOpen ? null : item.label)
                  }
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#C2593F]/20 text-white border border-[#C2593F]/40"
                      : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0 text-amber-400/90" />
                    <span>{item.label}</span>
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 transition-transform",
                      isOpen && "rotate-180"
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="mt-1 space-y-1 pl-9 pr-2">
                    {item.children!.map((sub) => {
                      const subActive = pathname === sub.href;
                      return (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          onClick={() => setMobileOpen(false)}
                          className={cn(
                            "block rounded-lg px-3 py-2 text-xs font-medium transition-colors",
                            subActive
                              ? "bg-[#C2593F] text-white"
                              : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                          )}
                        >
                          {sub.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-[#C2593F] text-white shadow-sm"
                  : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  active ? "text-white" : "text-amber-400/80"
                )}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sign out */}
      <div className="border-t border-slate-800/80 p-3">
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-rose-500/15 hover:text-rose-300"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw]">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-300 hover:bg-slate-800"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[rgba(15,23,42,0.08)] bg-white/90 px-4 backdrop-blur-md dark:border-white/10 dark:bg-[#14211B]/90 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-[rgba(15,23,42,0.1)] p-2 text-slate-700 transition hover:bg-[#F3EFE8] dark:border-white/15 dark:text-[#FAF8F3] dark:hover:bg-[#1B2B23] lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="relative hidden sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search orders, SKUs, shops, jobs..."
                className="w-72 rounded-xl border border-transparent bg-[#F3EFE8] py-2 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-500 transition focus:border-[#C2593F]/50 focus:bg-white focus:outline-none dark:bg-[#1B2B23] dark:text-[#FAF8F3] dark:placeholder:text-slate-400 md:w-80"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Real-Time SSE Live Sync Pill */}
            <span
              title={
                sseConnected
                  ? "Real-time SSE stream connected"
                  : "Connecting to live stream..."
              }
              className="hidden items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300 sm:inline-flex"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  sseConnected ? "animate-pulse bg-emerald-500" : "bg-amber-500"
                }`}
              />
              {sseConnected ? "LIVE SYNC" : "SYNCING"}
            </span>

            {/* Night / Day Theme Toggle */}
            <ThemeToggle />

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative rounded-xl border border-[rgba(15,23,42,0.1)] bg-white p-2 text-slate-600 transition-colors hover:bg-[#FAF8F5] dark:border-white/15 dark:bg-[#1B2B23] dark:text-[#FAF8F3]"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {liveNotifications.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#C2593F] text-[10px] font-bold text-white">
                    {liveNotifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#E7E2DA] bg-white p-3 shadow-xl dark:border-white/15 dark:bg-[#14211B]">
                  <div className="mb-2 flex items-center justify-between px-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Live Alerts
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-[#C2593F] hover:underline"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-64 space-y-2 overflow-y-auto">
                    {liveNotifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-500">
                        No unread notifications
                      </p>
                    ) : (
                      liveNotifications.map((n) => (
                        <div
                          key={n.id}
                          className="rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] p-2.5 dark:border-white/10 dark:bg-[#1B2B23]"
                        >
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">
                            {n.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                            {n.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Badge */}
            <div className="flex items-center gap-2.5 rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 py-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F172A] text-xs font-bold text-amber-400">
                {(user.name ?? "U").charAt(0)}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold leading-tight text-slate-900">
                  {user.name ?? "User"}
                </p>
                <p className="text-[10px] font-medium text-slate-500">
                  {user.roleLabel ?? user.role}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 pb-24 sm:p-6 lg:p-8 lg:pb-8">{children}</main>

        {/* Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Mobile quick navigation"
          className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[rgba(15,23,42,0.1)] bg-white/95 px-2 py-2 backdrop-blur-md dark:border-white/10 dark:bg-[#14211B]/95 lg:hidden"
        >
          {visibleNav.slice(0, 4).map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.prefix));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-w-[60px] flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[10px] font-semibold transition",
                  active
                    ? "text-[#C2593F] dark:text-[#C8963E]"
                    : "text-slate-500 dark:text-slate-400"
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="truncate max-w-[64px]">
                  {item.label.split(" ")[0]}
                </span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex min-w-[60px] flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400"
          >
            <Menu className="h-4 w-4" />
            <span>More</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
