"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCw, ShoppingBag, Download } from "lucide-react";
import { api, endpoints } from "@/lib/api";
import { SafeImage } from "@/components/shared/SafeImage";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type OrderItem = {
  productId: string;
  name: string;
  thumbnail?: string;
  finalPrice?: number;
  price?: number;
  quantity?: number;
};

type Order = {
  id: string;
  orderId: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  currency: string;
  orderStatus: string;
  payment?: {
    status?: string;
    gateway?: string;
    transactionId?: string;
    validatedAt?: string | null;
  };
  createdAt?: string;
};

function money(value: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(Number(value) || 0);
}

function statusClass(status: string) {
  if (status === "completed" || status === "paid") {
    return "bg-green-500/10 text-green-600";
  }

  if (status === "failed" || status === "cancelled") {
    return "bg-red-500/10 text-red-600";
  }

  return "bg-amber-500/10 text-amber-600";
}

export default function PurchasesPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get<{ data?: { orders?: Order[] } | Order[] }>(endpoints.orders.mine);
      const payload = (response?.data ?? response) as {
        data?: Order[] | { orders?: Order[] };
        orders?: Order[];
      };
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload.data)
          ? payload.data
          : Array.isArray(payload.orders)
            ? payload.orders
            : [];

      setOrders(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load your purchases"
      );
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">My Purchases</h1>
          <p className="mt-2 text-muted-foreground">
            View your order history and payment information.
          </p>
        </div>

        <Button variant="outline" onClick={() => void load()} disabled={loading}>
          {loading ? (
            <span className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
          ) : (
            <RefreshCw className={`mr-2 h-4 w-4`} />
          )}
          {loading ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      {loading ? (
        <Card>
          <CardContent className="p-10 text-center text-muted-foreground">
            Loading your purchases...
          </CardContent>
        </Card>
      ) : error ? (
        <Card>
          <CardContent className="space-y-4 p-8 text-center">
            <p className="text-destructive">{error}</p>
            <Button onClick={() => void load()} disabled={loading}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      ) : orders.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center">
            <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground" />
            <h2 className="mt-4 text-xl font-semibold">No purchases yet</h2>
            <p className="mt-2 text-muted-foreground">
              Your completed purchases will appear here.
            </p>
            <Link href="/explore">
              <Button className="mt-6">Explore Products</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardContent className="space-y-5 p-5">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Order ID</p>
                    <h2 className="mt-1 font-semibold">
                      {order.orderId || order.id}
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleString()
                        : "Date unavailable"}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(order.orderStatus)}`}>
                      {order.orderStatus}
                    </span>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(order.payment?.status ?? "pending")}`}>
                      Payment: {order.payment?.status ?? "pending"}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  {(order.items ?? []).map((item) => (
                    <div
                      key={item.productId}
                      className="flex items-center gap-4"
                    >
                      <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                        <SafeImage
                          src={item.thumbnail}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Quantity: {item.quantity ?? 1}
                        </p>
                      </div>

                      <p className="font-semibold">
                        {money(item.finalPrice ?? item.price ?? 0, order.currency)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-4">
                  <div className="space-y-1 text-sm">
                    <p className="text-muted-foreground">
                      Subtotal: {money(order.subtotal, order.currency)}
                    </p>
                    <p className="text-muted-foreground">
                      Discount: -{money(order.discount, order.currency)}
                    </p>
                    <p className="text-base font-bold">
                      Total: {money(order.total, order.currency)}
                    </p>
                  </div>

                  {order.payment?.status === "paid" && (
                    <Link href="/dashboard/buyer/downloads">
                      <Button>
                        <Download className="mr-2 h-4 w-4" />
                        My Downloads
                      </Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
