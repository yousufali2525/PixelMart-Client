"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  BarChart3,
  CreditCard,
  Download,
  MessageSquare,
  Package,
  PlusCircle,
  Receipt,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { DashboardChart } from "@/components/dashboard/DashboardChart";
import { api, endpoints } from "@/lib/api";
import type { ApiResponse } from "@/types";

type DashboardRole = "buyer" | "seller" | "admin";

type DashboardLink = {
  label: string;
  description: string;
  href: string;
  icon: React.ElementType;
};

const configurations: Record<DashboardRole, {
  title: string;
  description: string;
  endpoint: string;
  links: DashboardLink[];
}> = {
  buyer: {
    title: "Buyer Dashboard",
    description: "Manage your purchases and digital products.",
    endpoint: endpoints.buyerStats,
    links: [
      { label: "Explore Products", description: "Discover digital products.", href: "/explore", icon: ShoppingBag },
      { label: "My Purchases", description: "View your purchased products.", href: "/dashboard/buyer/purchases", icon: Package },
      { label: "Downloads", description: "Access your purchased files.", href: "/dashboard/buyer/downloads", icon: Download },
      { label: "My Reviews", description: "Manage reviews you have written.", href: "/dashboard/buyer/reviews", icon: Star },
      { label: "Shopping Cart", description: "Continue your shopping.", href: "/cart", icon: ShoppingCart },
    ],
  },
  seller: {
    title: "Seller Dashboard",
    description: "Manage your digital store and sales.",
    endpoint: endpoints.seller.stats,
    links: [
      { label: "My Products", description: "Manage your product listings.", href: "/dashboard/seller/products", icon: Package },
      { label: "Add Product", description: "Publish a new digital product.", href: "/dashboard/seller/products#upload", icon: PlusCircle },
      { label: "Sales", description: "Review your product sales.", href: "/dashboard/seller/sales", icon: BarChart3 },
      { label: "Earnings", description: "Track your seller earnings.", href: "/dashboard/seller/earnings", icon: CreditCard },
      { label: "Reviews", description: "See feedback on your products.", href: "/dashboard/seller/reviews", icon: Star },
      { label: "Store Profile", description: "Manage your account profile.", href: "/dashboard/seller/profile", icon: Settings },
    ],
  },
  admin: {
    title: "Admin Dashboard",
    description: "Manage the marketplace and platform activity.",
    endpoint: endpoints.admin.stats,
    links: [
      { label: "Manage Products", description: "Review and moderate products.", href: "/dashboard/admin/products", icon: Package },
      { label: "Manage Users", description: "View and manage platform users.", href: "/dashboard/admin/users", icon: Users },
      { label: "Seller Applications", description: "Review seller applications.", href: "/dashboard/admin/applications", icon: Store },
      { label: "Orders", description: "Review marketplace orders.", href: "/dashboard/admin/orders", icon: ShoppingBag },
      { label: "Payments", description: "Review marketplace payments.", href: "/dashboard/admin/payments", icon: Receipt },
      { label: "Reviews", description: "Moderate marketplace reviews.", href: "/dashboard/admin/reviews", icon: MessageSquare },
    ],
  },
};

function formatLabel(value: string) {
  return value
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatValue(value: unknown): string {
  if (typeof value === "number") return value.toLocaleString();
  if (typeof value === "string") return value;
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (value === null || value === undefined) return "—";
  return "Available";
}

export default function DashboardHome({ role }: { role: DashboardRole }) {
  const router = useRouter();
  const { user, role: currentRole, isAuthenticated, isLoading, isBlocked } = useAuthContext();
  const config = configurations[role];

  const [stats, setStats] = useState<Record<string, unknown> | null>(null);
  const [chartData, setChartData] = useState<unknown>(null);
  const [loadingStats, setLoadingStats] = useState(true);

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

    if (currentRole !== role) {
      if (currentRole) router.replace(`/dashboard/${currentRole}`);
      return;
    }

    let active = true;

    async function loadStats() {
      try {
        const response = await api.get<ApiResponse<Record<string, unknown>>>(config.endpoint);
        if (active) {
          const payload = response.data ?? {};
          const statsPayload = (payload.stats ?? payload) as Record<string, unknown>;
          setStats(statsPayload);
          setChartData(payload.charts ?? payload.chartData ?? payload.series ?? payload);
        }
      } catch (error) {
        if (active) {
          setStats(null);
          setChartData(null);
          toast.error((error as Error).message || "Could not load dashboard statistics");
        }
      } finally {
        if (active) setLoadingStats(false);
      }
    }

    loadStats();

    return () => {
      active = false;
    };
  }, [isLoading, isAuthenticated, isBlocked, currentRole, role, router, config.endpoint]);

  if (isLoading || !isAuthenticated || currentRole !== role || isBlocked) {
    return <div className="mx-auto max-w-7xl px-4 py-20 text-center">Loading dashboard...</div>;
  }

  const entries = stats
    ? Object.entries(stats).filter(([, value]) =>
        value === null ||
        ["string", "number", "boolean"].includes(typeof value)
      )
    : [];

  const icons = [Activity, ShoppingBag, CreditCard, BarChart3];

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-10">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Badge variant="secondary" className="mb-3 capitalize">{role} account</Badge>
          <h1 className="text-3xl font-bold tracking-tight">{config.title}</h1>
          <p className="mt-2 text-muted-foreground">{config.description}</p>
          <p className="mt-2 text-sm">Welcome, {user?.name || user?.email}</p>
        </div>

        <Button variant="outline" onClick={() => router.push("/")}>
          Visit Marketplace <ArrowRight className="ml-2 size-4" />
        </Button>
      </div>

      <section className="mb-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Overview</h2>
          {loadingStats && <span className="text-sm text-muted-foreground">Loading statistics...</span>}
        </div>

        {loadingStats ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-28 animate-pulse rounded-xl border bg-muted/40" />
            ))}
          </div>
        ) : entries.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {entries.slice(0, 8).map(([key, value], index) => {
              const Icon = icons[index % icons.length];
              return (
                <Card key={key}>
                  <CardContent className="flex items-center justify-between p-5">
                    <div className="min-w-0">
                      <p className="text-sm text-muted-foreground">{formatLabel(key)}</p>
                      <p className="mt-2 truncate text-2xl font-bold">{formatValue(value)}</p>
                    </div>
                    <div className="rounded-xl bg-primary/10 p-3 text-primary">
                      <Icon className="size-5" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              Statistics are not available yet. You can still use your dashboard features below.
            </CardContent>
          </Card>
        )}
      </section>

      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold">Activity Overview</h2>
        {loadingStats ? (
          <div className="h-80 animate-pulse rounded-xl border bg-muted/40" />
        ) : (
          <DashboardChart data={chartData} />
        )}
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold">Quick Actions</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {config.links.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="group">
                <Card className="h-full transition-colors group-hover:border-primary">
                  <CardHeader>
                    <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </div>
                    <CardTitle className="flex items-center justify-between text-base">
                      {item.label}
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mt-10 rounded-xl border p-5">
        <div className="flex items-center gap-3">
          <Settings className="size-5 text-muted-foreground" />
          <div>
            <h2 className="font-semibold">Account Settings</h2>
            <p className="text-sm text-muted-foreground">Manage your account and profile information.</p>
          </div>
        </div>
        <Button variant="outline" className="mt-4" onClick={() => router.push("/dashboard/profile")}>
          Manage Profile
        </Button>
      </section>
    </main>
  );
}
