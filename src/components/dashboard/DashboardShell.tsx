"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity, BarChart3, CreditCard, Download, LayoutDashboard,
  Menu, MessageSquare, Package, Receipt, Settings, ShoppingBag,
  Store, Users, X, LogOut
} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { Avatar } from "@/components/shared/Avatar";
import { Logo } from "@/components/shared/Logo";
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
    { label: "Add Product", href: "/dashboard/seller/products#upload", icon: Store },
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

    const section = pathname.split("/")[2];
    if (!profilePage && section && section !== currentRole) {
      router.replace(`/dashboard/${currentRole}`);
    }
  }, [isLoading, isAuthenticated, isBlocked, validRole, profilePage, pathname, currentRole, router]);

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

  if (isLoading || !isAuthenticated || isBlocked || !validRole) {
    return <div className="p-16 text-center text-muted-foreground">Loading dashboard...</div>;
  }

  const links = menus[currentRole];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-muted/20">
      <div className="flex min-h-[calc(100vh-4rem)]">
        {mobileOpen && (
          <button
            aria-label="Close sidebar"
            className="fixed inset-0 z-40 bg-black/40 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}

        <aside className={cn(
          "fixed inset-y-16 left-0 z-50 flex w-64 flex-col border-r bg-background transition-transform md:sticky md:top-16 md:z-10 md:h-[calc(100vh-4rem)] md:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}>
          <div className="border-b p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Workspace</p>
            <h2 className="mt-1 text-lg font-bold capitalize">{currentRole} Dashboard</h2>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto p-3">
            {links.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href ||
                (item.href !== `/dashboard/${currentRole}` && pathname.startsWith(item.href + "/"));

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="size-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t p-4">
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
          <div className="sticky top-16 z-30 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                aria-label="Open dashboard menu"
                onClick={() => setMobileOpen(true)}
              >
                <Menu />
              </Button>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Activity className="size-4" />
                <span className="capitalize">{currentRole}</span>
                <span>/</span>
                <span className="font-medium text-foreground">
                  {profilePage ? "Profile" : pathname.split("/").filter(Boolean).slice(2).join(" / ") || "Overview"}
                </span>
              </div>
            </div>
            <div className="hidden items-center gap-2 sm:flex">
              <Avatar src={user?.image} name={user?.name || user?.email} size="sm" />
              <span className="text-sm font-medium">{user?.name || user?.email}</span>
            </div>
          </div>

          <main className="min-w-0 p-3 sm:p-5 lg:p-7">{children}</main>
        </div>
      </div>
    </div>
  );
}
