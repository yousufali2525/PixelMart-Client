"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity, BarChart3, CreditCard, Download, LayoutDashboard,
  Menu, MessageSquare, Package, PlusCircle, Receipt, Settings, ShoppingBag,
  Store, Users, X, LogOut
} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { Avatar } from "@/components/shared/Avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Role = "buyer" | "seller" | "admin";

const menus: Record<Role, { label: string; href: string; icon: React.ElementType }[]> = {
  buyer: [
    { label: "Overview", href: "/dashboard/buyer", icon: LayoutDashboard },
    { label: "My Purchases", href: "/dashboard/buyer/purchases", icon: ShoppingBag },
    { label: "My Downloads", href: "/dashboard/buyer/downloads", icon: Download },
    { label: "My Reviews", href: "/dashboard/buyer/reviews", icon: MessageSquare },
    { label: "My Profile", href: "/dashboard/profile", icon: Settings },
  ],
  seller: [
    { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
    { label: "My Products", href: "/dashboard/seller/products", icon: Package },
    { label: "Add Product", href: "/dashboard/seller/products/add", icon: PlusCircle },
    { label: "Sales", href: "/dashboard/seller/sales", icon: BarChart3 },
    { label: "Earnings", href: "/dashboard/seller/earnings", icon: CreditCard },
    { label: "Reviews", href: "/dashboard/seller/reviews", icon: MessageSquare },
    { label: "My Profile", href: "/dashboard/seller/profile", icon: Settings },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Manage Products", href: "/dashboard/admin/products", icon: Package },
    { label: "Seller Applications", href: "/dashboard/admin/applications", icon: Store },
    { label: "Manage Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
    { label: "Manage Payments", href: "/dashboard/admin/payments", icon: Receipt },
    { label: "Manage Reviews", href: "/dashboard/admin/reviews", icon: MessageSquare },
    { label: "My Profile", href: "/dashboard/profile", icon: Settings },
  ],
};

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, role, isLoading, isAuthenticated, isBlocked } = useAuthContext();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const currentRole = role as Role;
  const profilePage = pathname === "/dashboard/profile";
  const validRole = ["buyer", "seller", "admin"].includes(currentRole);
  const section = pathname.split("/")[2];
  const wrongSection = !profilePage && Boolean(section) && section !== currentRole;

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      router.replace("/login?redirect=/dashboard");
      return;
    }

    if (isBlocked) {
      router.replace("/unauthorized");
      return;
    }

    if (!validRole) {
      router.replace("/unauthorized");
      return;
    }

    if (wrongSection) {
      router.replace(`/dashboard/${currentRole}`);
    }
  }, [isLoading, isAuthenticated, isBlocked, validRole, wrongSection, currentRole, router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await signOut();
      router.replace("/login");
    } finally {
      setLoggingOut(false);
    }
  }

  if (isLoading || !isAuthenticated || isBlocked || !validRole || wrongSection) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center p-16 text-center text-sm text-muted-foreground">
        Loading dashboard...
      </div>
    );
  }

  const links = menus[currentRole];
  const roleRoot = `/dashboard/${currentRole}`;
  const activeBase = links
    .map((item) => item.href.split("#")[0])
    .filter(
      (href) =>
        pathname === href ||
        (href !== roleRoot && pathname.startsWith(`${href}/`))
    )
    .sort((a, b) => b.length - a.length)[0];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-muted/20">
      <div className="flex min-h-[calc(100vh-4rem)]">
        {mobileOpen && (
          <button
            type="button"
            aria-label="Close sidebar"
            tabIndex={-1}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}

        <aside
          id="dashboard-sidebar"
          className={cn(
            "fixed inset-y-16 left-0 z-50 flex w-64 max-w-[85vw] flex-col border-r border-border bg-background transition-transform duration-200 ease-out lg:sticky lg:top-16 lg:z-10 lg:h-[calc(100vh-4rem)] lg:w-64 lg:max-w-none lg:translate-x-0 lg:shadow-none",
            mobileOpen ? "translate-x-0 shadow-xl" : "-translate-x-full"
          )}
        >
          <div className="flex items-start justify-between gap-2 border-b border-border p-5">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Workspace</p>
              <h2 className="mt-1 truncate font-heading text-lg font-bold capitalize text-foreground">{currentRole} Dashboard</h2>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              className="-mt-1 -mr-1 lg:hidden"
              aria-label="Close dashboard menu"
              onClick={() => setMobileOpen(false)}
            >
              <X />
            </Button>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto p-3">
            {links.map((item) => {
              const Icon = item.icon;
              const baseHref = item.href.split("#")[0];
              const active = activeBase === baseHref;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-border p-4">
            <div className="mb-3 flex items-center gap-3">
              <Avatar src={user?.image} name={user?.name || user?.email} size="sm" />
              <div className="min-w-0 truncate text-sm font-medium">{user?.name || user?.email}</div>
            </div>
            <Button variant="outline" className="w-full justify-start" onClick={logout} disabled={loggingOut}>
              {loggingOut ? (
                <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
              ) : (
                <LogOut className="mr-2 size-4" />
              )}
              {loggingOut ? "Logging out..." : "Logout"}
            </Button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="sticky top-16 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-background/90 px-3 backdrop-blur sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0 lg:hidden"
                aria-label={mobileOpen ? "Close dashboard menu" : "Open dashboard menu"}
                aria-expanded={mobileOpen}
                aria-controls="dashboard-sidebar"
                onClick={() => setMobileOpen((prev) => !prev)}
              >
                <Menu />
              </Button>
              <div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
                <Activity className="hidden size-4 shrink-0 sm:block" aria-hidden="true" />
                <span className="capitalize">{currentRole}</span>
                <span aria-hidden="true">/</span>
                <span className="truncate font-medium text-foreground">
                  {profilePage ? "Profile" : pathname.split("/").filter(Boolean).slice(2).join(" / ") || "Overview"}
                </span>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Avatar src={user?.image} name={user?.name || user?.email} size="sm" />
              <span className="hidden max-w-40 truncate text-sm font-medium sm:inline">{user?.name || user?.email}</span>
            </div>
          </div>

          <main className="min-w-0 p-3 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
